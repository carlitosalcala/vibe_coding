# Detailed Implementation Plan for the SAPUI5 TypeScript Fiori Webapp

## 1. Prerequisites
- **Node.js**: LTS (v20.x). Install from https://nodejs.org.
- **npm**: Comes with Node.js. Verify with `npm -v`.
- **UI5 CLI**: Global install for project scaffolding and local dev server.
  ```bash
  npm i -g @ui5/cli
  ```
- **UI5 Linter** (for code quality):  
  ```bash
  npm i -D @ui5/linter
  ```

## 2. Project Setup
1. **Create project folder**  
   ```bash
   mkdir my-fiori-app && cd my-fiori-app
   ```
2. **Initialize npm**  
   ```bash
   npm init -y
   ```
3. **Generate UI5 project skeleton**  
   ```bash
   ui5 init
   ```
4. **Add required UI5 libraries**  
   ```bash
   npm i @sapui5/sap.ui.comp @sapui5/sap.ui.mdc @sapui5/sap.ui.core
   ```

## 3. TypeScript Configuration
- Add a `tsconfig.json` at project root:
  ```json
  {
    "compilerOptions": {
      "target": "ES6",
      "module": "esnext",
      "moduleResolution": "node",
      "lib": ["ES6", "DOM"],
      "strict": true,
      "esModuleInterop": true,
      "skipLibCheck": true,
      "outDir": "webapp/resources",
      "rootDir": ".",
      "types": ["sap/ui"]
    },
    "include": ["src/**/*"]
  }
  ```

## 4. SAPUI5 Manifest & OData Model
- Edit `webapp/manifest.json`:
  ```json
  {
    "sap.ui5": {
      "models": {
        "": {
          "dataSource": "mainService",
          "settings": {
            "metadataMode": "annotation"
          },
          "type": "sap.ui.model.odata.v2.ODataModel",
          "uri": "/OData/OData.svc/"
        }
      },
      "dataSources": {
        "mainService": {
          "uri": "https://services.odata.org/V3/(S(a2pvtwm1045y3w3a23sqlakp))/OData/OData.svc/",
          "type": "OData",
          "settings": {
            "annotations": [
              "/Annotations"
            ],
            "metadataUrlParameters": {
              "$format": "application/json"
            }
          }
        }
      }
    }
  }
  ```

## 5. Dynamic Table Selection
1. **Create a view for selection** – `SelectionView.view.xml`.  
   Provide a `sap.m.Select` populated with collection names (`Products`, `Categories`, `Suppliers`, `Persons`).
2. **ViewModel** – `SelectionView.controller.ts` holds a `JSONModel` with `selectedEntitySet`.
3. **Navigation** – On selection change, navigate to a generic table view passing the selected entity set as a navigation parameter.

## 6. Generic Table View (TableView)
1. **View XML** – `TableView.view.xml`:
   ```xml
   <mvc:View xmlns:mvc="sap.ui.core.mvc"
             xmlns:smart="sap.ui.comp.smarttable"
             xmlns:mdc="sap.ui.mdc">
     <smart:SmartTable id="smartTable"
                       tableType="Table"
                       entitySet="{path: '/{entitySet}', type: 'sap.ui.model.odata.type.String'}"
                       useVariantManagement="true"
                       useTablePersonalisation="true"
                       showToolbar="true"
                       showTitle="true"
                       enableAutoBinding="true">
       <smart:Table>
         <!-- Columns defined via annotations or explicitly -->
       </smart:Table>
     </smart:SmartTable>
   </mvc:View>
   ```
2. **Controller** – `TableView.controller.ts`:
   - Retrieve navigation parameter `entitySet`.
   - Bind the `SmartTable` to the entity set.
   - Configure CRUD: call `oModel.create`, `oModel.update`, `oModel.remove` on user actions.

## 7. CRUD Operations
- **Create**: Triggered by SmartTable’s “Create” button; open a dialog with a form bound to the new entity’s metadata.
- **Read**: Handled automatically by SmartTable’s binding.
- **Update**: Inline editing; SmartTable calls `oModel.update` on cell change.
- **Delete**: SmartTable’s delete button triggers `oModel.remove` on the selected row.

## 8. Variant Management & Personalisation
- Enabled via `useVariantManagement="true"` and `useTablePersonalisation="true"`.  
- Variants are stored per user (default SAP Fiori behaviour).

## 9. Testing
- **QUnit**: Add QUnit tests for controllers and models.  
  ```bash
  npm i -D qunit
  ```
- **Test configuration**: Include a `tests/` folder with `index.html` that loads QUnit and the application modules.

## 10. Linting & Formatting
- Add linter config `.ui5-lintrc`:
  ```json
  {
    "parserOptions": {
      "project": "./tsconfig.json"
    },
    "rules": {
      "@typescript-eslint/strict-boolean-expressions": "error"
    }
  }
  ```
- **npm scripts**:
  ```json
  "scripts": {
    "lint": "ui5-lint",
    "lint:fix": "ui5-lint --fix",
    "serve": "ui5 serve",
    "build": "ui5 build",
    "test": "qunit"
  }
  ```

## 11. Development Workflow
1. **Local Development** – `npm run serve`.  
   Opens `http://localhost:8080/` with live reload.
2. **Linting** – `npm run lint` (auto‑fix with `npm run lint:fix`).
3. **Build** – `npm run build` → outputs `dist/` for deployment.
4. **Testing** – Run QUnit tests with `npm run test`.

## 12. Deployment to SAP BTP
- **Prepare**: `npm run build` to generate `dist/`.  
- **Deploy**: Use SAP BTP cockpit or `cf push` (if Cloud Foundry) with the `dist/` folder as the application package.  
- **Configuration**: Ensure the destination service (if needed) is bound to the app and the `manifest.json` references the correct service URL.

## 13. File Structure Overview
```
my-fiori-app/
├─ src/
│  ├─ controller/
│  ├─ view/
│  └─ model/
├─ webapp/
│  ├─ view/
│  │  ├─ SelectionView.view.xml
│  │  └─ TableView.view.xml
│  └─ controller/
│      ├─ SelectionView.controller.ts
│      └─ TableView.controller.ts
├─ tests/
│  └─ index.html
├─ manifest.json
├─ tsconfig.json
├─ .ui5-lintrc
├─ package.json
└─ README.md
```

## 14. Notes on SAPUI5 SDK Version
- **SDK**: 1.144.x (latest stable at the time of implementation).  
- Configure UI5 tooling to use this version by adding the following to `.ui5.yaml`:
  ```yaml
  ui5:
    specification: "1.144"
  ```

## 15. Final Remarks
- The application follows Fiori design guidelines, uses the latest SAPUI5 SDK, and is built with TypeScript and the UI5 CLI.  
- Variant management is per user, CRUD operations are handled via the SmartTable, and QUnit tests ensure controller logic correctness.  
- After local validation, the app can be deployed to SAP BTP with minimal adjustments.

---
