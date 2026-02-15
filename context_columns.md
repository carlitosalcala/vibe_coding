# Context: SmartTable Column Configuration

## Current State (2026-02-15)

### Application Overview
- **Project**: SAPUI5 Mass Input Application (odataV2)
- **Framework**: SAPUI5 1.144.1 with TypeScript
- **OData Service**: Northwind (proxied via `/OData/`)

### Current Functionality
- **Entity Sets**: Products, Categories, Suppliers, Customers
- **Controls**: SmartFilterBar + SmartTable with CRUD operations
- **Default Entity**: Products (loads automatically on startup)

### Recent Changes

#### 1. ValueList Annotations (plan_searchhelp.md)
- Created `webapp/localService/metadata.xml` with `Common.ValueList` annotations
- Target fields:
  - Product/CategoryID → Categories
  - Product/SupplierID → Suppliers
  - Customer/Country, City → Customers
  - Supplier/Country, City → Suppliers
- **Status**: Implemented but may not work due to metadata issues

#### 2. Auto-trigger Search (plan_autocolumns_go.md)
- Added `fireSearch()` call in controller to auto-load data
- Added `UI.LineItem` annotations in metadata for default columns
- **Status**: Partially working - data loads but columns not showing correctly

#### 3. Latest Fixes (current session)
- Changed default entity from empty to "Products"
- Added auto-load on init
- Removed `enableAutoBinding` to prevent early initialization
- SmartTable now starts with valid entity from the beginning

### Known Issues

1. **"No columns selected" popup**: SmartTable doesn't auto-detect columns from metadata
2. **Column keys mismatch**: Error "The provided 'columnKeys' and columns are inconsistent"
3. **Entity change error**: "Property entitySet cannot be changed after SmartTable is initialized"
4. **OData proxy**: HEAD requests return 501 Not Implemented
5. **Metadata warnings**: "Illegal maxLength: Max" for String types

### Files Modified

| File | Purpose |
|------|---------|
| `webapp/localService/metadata.xml` | Local metadata with ValueList and UI.LineItem annotations |
| `webapp/manifest.json` | Updated dataSource to use local metadata |
| `webapp/Component.ts` | ODataModel with local metadata configuration |
| `webapp/view/Main.view.xml` | SmartTable/SmartFilterBar with entitySet binding |
| `webapp/controller/Main.controller.ts` | Auto-load data, beforeRebindTable handler |

### Next Steps to Resolve

1. **Fix column configuration**:
   - The `onBeforeRebindTable` handler sets `mColumnKeys` but columns may not render
   - Need to verify the inner table gets proper column definitions
   - Alternative: Define columns programmatically after entity selection

2. **Test ValueList dropdowns**:
   - Verify filter fields show dropdowns for CategoryID, SupplierID, etc.
   - May need to adjust metadata annotations format

3. **Handle entity switching**:
   - Currently works only for first load
   - Need to handle re-initialization when switching entities

### Configuration Reference

#### service.config.json
```json
{
  "entitySets": [
    { "name": "Products", "columns": [...] },
    { "name": "Categories", "columns": [...] },
    { "name": "Suppliers", "columns": [...] },
    { "name": "Customers", "columns": [...] }
  ]
}
```

#### Key Controller Methods
- `_onEntitySetSelected()` - Handles entity selection
- `_rebindTable()` - Triggers data load
- `onBeforeRebindTable()` - Sets column keys before binding

### Testing Notes
- Server runs on `http://localhost:8080`
- Use browser console for debugging
- Check Network tab for OData requests
