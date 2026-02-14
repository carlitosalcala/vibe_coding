Create a new Fiori webapp using TypeScript SAPUI5 SDK latest version following the best practices and ES6 in the latest version to perform CRUD operations in the oData V2 https://services.odata.org/V3/(S(a2pvtwm1045y3w3a23sqlakp))/OData/OData.svc/
The purpose of the webapp is give the user the ability to check the data and modify as necessary.
For the frontend use sap.ui.comp.smarttable.SmartTable with filters to display the data and p13n for variants management. The table should allow modify data directly, create new entries and delete. Use the namespace mycompany.massinput
As the oData contains several collections: Products, Categories, Suppliers and Persons, the user should be able to select which want to work with. Use npm for package management and the current directory to create the app.
This type of application is used with several oData and tables for different applications, make the table generation dynamic so I can reuse the same app changing the oData.

- Minimax 2.5
Final Implementation Plan
1. Project Initialization
- Run ui5 init to scaffold the UI5 project with TypeScript support
- Install required dependencies:
  - sap.ui.comp (Smart controls)
  - sap.m, sap.ui.core, sap.ui.layout (UI5 libraries)
2. Configuration Files
- ui5.yaml: 
  - Configure OData model with URL: https://services.odata.org/V3/(S(a2pvtwm1045y3w3a23sqlakp))/OData/OData.svc/
  - Add ui5-middleware-simpleproxy to proxy requests to the OData service (avoids CORS issues)
- package.json: Standard UI5 project with npm scripts
- manifest.json:
  - Configure OData model named "mainModel" 
  - Define 4 data sources for each entity set
3. Application Structure
webapp/
├── index.html              # Bootstrap with ComponentSupport
├── manifest.json           # App configuration, models, routing
├── Component.ts            # UI5 Component with metadata
├── controller/
│   └── App.controller.ts   # Main controller with SmartFilterBar + SmartTable
├── i18n/
│   └── i18n.properties    # Translatable labels
└── index.ts               # App entry point
4. Controller Logic (App.controller.ts)
- Collection Selector: sap.m.Select with options: Products, Categories, Suppliers, Persons
- SmartFilterBar: Auto-generates filters based on entity type properties
- SmartTable: 
  - Bound to selected entity set
  - editable="true" for inline editing
  - editTogglable="true" to toggle edit mode
  - useExportToExcel="true" for export
  - rowAction="Delete" for delete functionality
  - smartToggle for column customization
5. CRUD Implementation
- Create: SmartTable's built-in "Create" button + createWithParameter
- Read: SmartTable with OData binding (automatic via model)
- Update: Inline editing with editTogglable + persistAfterSelect="true"
- Delete: Row action button + confirmation dialog
6. Build & Run
- npm run build - Build the project
- npm start - Start local server with proxy
- Access at http://localhost:8080/index.html
---
