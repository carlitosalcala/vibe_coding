import BaseController from "./BaseController";
import MessageBox from "sap/m/MessageBox";
import MessageToast from "sap/m/MessageToast";
import JSONModel from "sap/ui/model/json/JSONModel";
import ODataModel from "sap/ui/model/odata/v2/ODataModel";
import Select from "sap/m/Select";
import { Select$ChangeEvent } from "sap/m/Select";
import SmartTable from "sap/ui/comp/smarttable/SmartTable";
import SmartFilterBar from "sap/ui/comp/smartfilterbar/SmartFilterBar";
import Table from "sap/ui/table/Table";
import Event from "sap/ui/base/Event";

interface EntitySetConfig {
	name: string;
	label: string;
	columns: ColumnConfig[];
}

interface ColumnConfig {
	name: string;
	label: string;
	type: string;
	editable: boolean;
	width: string;
}

interface RebindTableEventParams {
	mColumnKeys: string[];
	oSorter?: object;
	oFilterParams?: object;
}

/**
 * @namespace mycompany.massinput.controller
 */
export default class Main extends BaseController {
	private _selectedEntitySet: string = "";
	private _pendingChanges: boolean = false;

	public onInit(): void {
		// Create view model for local state
		const viewModel = new JSONModel({
			selectedEntitySet: "Products",
			selectedEntityConfig: null,
			isEditMode: false
		});
		this.setModel(viewModel, "view");

		// Wait for component initialization to complete
		this.getOwnerComponent().attachEventOnce("modelContextChange", () => {
			this._initializeEntitySetSelector();
			// Auto-load data for default entity
			this._onEntitySetSelected("Products");
		});
	}

	/**
	 * Handle before rebind table event to set columns
	 * @param event Rebind table event
	 * @public
	 */
	public onBeforeRebindTable(event: Event): void {
		const params = (event.getParameter as (name: string) => {
			mColumnKeys: string[];
			oSorter?: object;
			oFilterParams?: object;
		})("mParameters");
		const configModel = this.getModel("config") as JSONModel;
		const entitySets = configModel.getProperty("/entitySets") as EntitySetConfig[];
		const entityConfig = entitySets.find((e) => e.name === this._selectedEntitySet);

		if (entityConfig && entityConfig.columns && params) {
			// Set column keys from configuration
			params.mColumnKeys = entityConfig.columns.map((col) => col.name);
		}
	}

	/**
	 * Initialize the entity set selector - starts with default selection
	 * @private
	 */
	private _initializeEntitySetSelector(): void {
		// Start with Products as default selection
		const select = this.byId("entitySetSelect") as Select;
		if (select) {
			select.setSelectedKey("Products");
		}
	}

	/**
	 * Handle entity set selection change
	 * @param event Select change event
	 * @public
	 */
	public onEntitySetChange(event: Select$ChangeEvent): void {
		const selectedKey = (event.getSource() as Select).getSelectedKey();
		
		// Check for pending changes
		if (this._pendingChanges) {
			MessageBox.confirm("You have unsaved changes. Do you want to discard them?", {
				actions: [MessageBox.Action.YES, MessageBox.Action.NO],
				emphasizedAction: MessageBox.Action.NO,
				onClose: (action: string) => {
					if (action === MessageBox.Action.YES) {
						this._resetChanges();
						this._onEntitySetSelected(selectedKey);
					}
				}
			});
		} else {
			this._onEntitySetSelected(selectedKey);
		}
	}

	/**
	 * Handle entity set selection
	 * @param entitySetName Selected entity set name
	 * @private
	 */
	private _onEntitySetSelected(entitySetName: string): void {
		this._selectedEntitySet = entitySetName;
		
		const viewModel = this.getModel("view") as JSONModel;
		viewModel.setProperty("/selectedEntitySet", entitySetName);

		// Get entity configuration
		const configModel = this.getModel("config") as JSONModel;
		const entitySets = configModel.getProperty("/entitySets") as EntitySetConfig[];
		const entityConfig = entitySets.find((e) => e.name === entitySetName);
		viewModel.setProperty("/selectedEntityConfig", entityConfig || null);

		// Rebind the SmartTable and SmartFilterBar
		this._rebindTable();
	}

	/**
	 * Rebind the SmartTable with the selected entity set
	 * @private
	 */
	private _rebindTable(): void {
		const smartTable = this.byId("smartTable") as SmartTable;
		const smartFilterBar = this.byId("smartFilterBar") as SmartFilterBar;
		const table = this.byId("table") as Table;

		if (smartFilterBar) {
			smartFilterBar.fireClear();
		}

		if (table) {
			table.clearSelection();
		}

		if (smartTable) {
			if ((smartTable as any)._bFullyInitialized) {
				this._triggerSearchAndBind(smartTable, smartFilterBar);
			} else {
				smartTable.attachEventOnce("initialised", () => {
					setTimeout(() => {
						this._triggerSearchAndBind(smartTable, smartFilterBar);
					}, 200);
				});
			}
		}
	}

	/**
	 * Trigger search and bind table data
	 * @param smartTable SmartTable instance
	 * @param smartFilterBar SmartFilterBar instance
	 * @private
	 */
	private _triggerSearchAndBind(smartTable: SmartTable, smartFilterBar: SmartFilterBar | null): void {
		if (smartFilterBar) {
			smartFilterBar.fireSearch();
		}
		smartTable.rebindTable(true);
	}

	/**
	 * Create a new entry
	 * @public
	 */
	public onCreate(): void {
		if (!this._selectedEntitySet) {
			MessageBox.warning("Please select an entity set first");
			return;
		}

		const oDataModel = this.getModel() as ODataModel;
		const entitySetPath = `/${this._selectedEntitySet}`;

		// Create new entry with default values
		const newEntry: Record<string, unknown> = {};
		
		// Get configuration for default values
		const configModel = this.getModel("config") as JSONModel;
		const entitySets = configModel.getProperty("/entitySets") as EntitySetConfig[];
		const entityConfig = entitySets.find((e) => e.name === this._selectedEntitySet);
		
		if (entityConfig?.columns) {
			entityConfig.columns.forEach((column) => {
				switch (column.type) {
				case "Integer":
				case "Decimal":
					newEntry[column.name] = 0;
					break;
				case "DateTime":
					newEntry[column.name] = new Date();
					break;
				default:
					newEntry[column.name] = "";
				}
			});
		}

		// Create entry in model
		const context = oDataModel.createEntry(entitySetPath, {
			properties: newEntry
		});

		if (context) {
			this._pendingChanges = true;
			MessageToast.show("New entry created. Fill in the data and click Save.");
		}
	}

	/**
	 * Delete selected entries
	 * @public
	 */
	public onDelete(): void {
		const table = this.byId("table") as Table;
		if (!table) {
			return;
		}

		const selectedIndices = table.getSelectedIndices();
		if (selectedIndices.length === 0) {
			MessageBox.warning("Please select at least one row to delete");
			return;
		}

		MessageBox.confirm(`Are you sure you want to delete ${selectedIndices.length} record(s)?`, {
			onClose: (action: string) => {
				if (action === MessageBox.Action.OK) {
					this._performDelete(selectedIndices);
				}
			}
		});
	}

	/**
	 * Perform the actual delete operation
	 * @param indices Selected row indices
	 * @private
	 */
	private _performDelete(indices: number[]): void {
		const oDataModel = this.getModel() as ODataModel;
		const table = this.byId("table") as Table;
		let successCount = 0;
		let errorCount = 0;

		indices.forEach((index) => {
			const context = table.getContextByIndex(index);
			if (context) {
				oDataModel.remove(context.getPath(), {
					success: () => {
						successCount++;
						if (successCount + errorCount === indices.length) {
							this._showDeleteResult(successCount, errorCount);
						}
					},
					error: () => {
						errorCount++;
						if (successCount + errorCount === indices.length) {
							this._showDeleteResult(successCount, errorCount);
						}
					}
				});
			}
		});
	}

	/**
	 * Show delete operation result
	 * @param success Number of successful deletions
	 * @param errors Number of errors
	 * @private
	 */
	private _showDeleteResult(success: number, errors: number): void {
		if (errors === 0) {
			MessageToast.show(`${success} record(s) deleted successfully`);
		} else {
			MessageBox.warning(`${success} record(s) deleted, ${errors} failed`);
		}
		
		// Refresh the table
		this._rebindTable();
	}

	/**
	 * Save pending changes
	 * @public
	 */
	public onSave(): void {
		if (!this._pendingChanges) {
			MessageToast.show("No changes to save");
			return;
		}

		const oDataModel = this.getModel() as ODataModel;
		
		oDataModel.submitChanges({
			success: () => {
				this._pendingChanges = false;
				MessageToast.show("Changes saved successfully");
				this._rebindTable();
			},
			error: (error: Error) => {
				MessageBox.error(`Failed to save changes: ${error.message}`);
			}
		});
	}

	/**
	 * Reset pending changes
	 * @private
	 */
	private _resetChanges(): void {
		if (this._pendingChanges) {
			const oDataModel = this.getModel() as ODataModel;
			oDataModel.resetChanges();
			this._pendingChanges = false;
		}
	}
}
