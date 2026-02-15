import UIComponent from "sap/ui/core/UIComponent";
import models from "./model/models";
import Device from "sap/ui/Device";
import ODataModel from "sap/ui/model/odata/v2/ODataModel";
import JSONModel from "sap/ui/model/json/JSONModel";

/**
 * @namespace mycompany.massinput
 */
export default class Component extends UIComponent {
	public static metadata = {
		manifest: "json",
		interfaces: ["sap.ui.core.IAsyncContentCreation"]
	};

	private contentDensityClass: string;

	public init(): void {
		// call the base component's init function
		super.init();

		// create the device model
		this.setModel(models.createDeviceModel(), "device");

		// load configuration and initialize OData model
		this._loadConfiguration();

		// create the views based on the url/hash
		this.getRouter().initialize();
	}

	/**
	 * Load service configuration from JSON file
	 * @private
	 */
	private _loadConfiguration(): void {
		// Load config synchronously using jQuery/SAPUI5 require
		sap.ui.require(["jquery.sap.global"], (jQuery: { ajax: (settings: object) => { done: (callback: (data: unknown) => void) => { fail: (callback: (err: unknown) => void) => void } } }) => {
			jQuery.ajax({
				url: sap.ui.require.toUrl("mycompany/massinput/config/service.config.json"),
				dataType: "json",
				async: false
			}).done((data: unknown) => {
				// Create JSON model for configuration
				const config = data as object;
				const configModel = new JSONModel(config);
				this.setModel(configModel, "config");

				// Create OData V2 model with local metadata
				const oDataModel = new ODataModel({
					serviceUrl: "/OData/",
					metadataUrl: sap.ui.require.toUrl("mycompany/massinput/localService/metadata.xml"),
					defaultBindingMode: "TwoWay",
					useBatch: false,
					loadMetadataAsync: false,
					skipMetadataValidation: true
				});
				this.setModel(oDataModel);
			}).fail((error: unknown) => {
				console.error("Failed to load configuration:", error);
			});
		});
	}

	/**
	 * This method can be called to determine whether the sapUiSizeCompact or sapUiSizeCozy
	 * design mode class should be set, which influences the size appearance of some controls.
	 * @public
	 * @returns css class, either 'sapUiSizeCompact' or 'sapUiSizeCozy' - or an empty string if no css class should be set
	 */
	public getContentDensityClass(): string {
		if (this.contentDensityClass === undefined) {
			// check whether FLP has already set the content density class; do nothing in this case
			if (document.body.classList.contains("sapUiSizeCozy") || document.body.classList.contains("sapUiSizeCompact")) {
				this.contentDensityClass = "";
			} else if (!Device.support.touch) {
				// apply "compact" mode if touch is not supported
				this.contentDensityClass = "sapUiSizeCompact";
			} else {
				// "cozy" in case of touch support; default for most sap.m controls, but needed for desktop-first controls like sap.ui.table.Table
				this.contentDensityClass = "sapUiSizeCozy";
			}
		}
		return this.contentDensityClass;
	}
}
