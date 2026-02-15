from playwright.sync_api import sync_playwright
import time


def test_app():
    """Comprehensive UI5 Application Test"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Capture console and network errors
        console_errors = []

        def handle_console(msg):
            if msg.type == "error":
                console_errors.append(msg.text)

        page.on("console", handle_console)

        results = {
            "entity_selector": False,
            "products_selected": False,
            "crud_buttons": False,
            "settings_working": False,
            "odata_working": False,
        }

        print("=" * 70)
        print("UI5 APPLICATION AUTOMATED TEST SUITE")
        print("=" * 70)

        # Test 1: App Loading
        print("\n[Test 1] Application Loading")
        print("-" * 70)
        page.goto("http://localhost:8080/index.html")
        page.wait_for_load_state("networkidle")
        time.sleep(10)

        page.screenshot(path="/tmp/test_01_app_loaded.png", full_page=True)
        print("✓ App loaded successfully")
        print("  Screenshot: /tmp/test_01_app_loaded.png")

        # Test 2: Entity Selector
        print("\n[Test 2] Entity Selector Component")
        print("-" * 70)
        entity_select = page.locator('[id$="entitySetSelect"]')
        if entity_select.count() > 0:
            print("✓ Entity selector found")
            results["entity_selector"] = True

            # Open and select Products
            entity_select.click()
            time.sleep(1)
            products_option = page.locator('.sapMSelectListItem:has-text("Products")')
            if products_option.count() > 0:
                products_option.first.click()
                time.sleep(3)
                print("✓ Products entity selected")
                results["products_selected"] = True
                page.screenshot(
                    path="/tmp/test_02_products_selected.png", full_page=True
                )
                print("  Screenshot: /tmp/test_02_products_selected.png")
            else:
                print("✗ Products option not found")
        else:
            print("✗ Entity selector not found")

        # Test 3: CRUD Buttons Visibility
        print("\n[Test 3] CRUD Operations - Button Visibility")
        print("-" * 70)
        create_btn = page.locator('button:has-text("Create")')
        delete_btn = page.locator('button:has-text("Delete")')
        save_btn = page.locator('button:has-text("Save")')

        crud_status = []
        for name, btn in [
            ("Create", create_btn),
            ("Delete", delete_btn),
            ("Save", save_btn),
        ]:
            visible = btn.count() > 0 and btn.is_visible()
            crud_status.append(visible)
            status = "✓" if visible else "✗"
            print(f"{status} {name} button: {'Visible' if visible else 'Not found'}")

        if all(crud_status):
            results["crud_buttons"] = True
            print("✓ All CRUD buttons are present and visible")

        # Test 4: Table Component
        print("\n[Test 4] SmartTable Component")
        print("-" * 70)
        smart_table = page.locator('[id*="smartTable"]').first
        if smart_table.count() > 0:
            print("✓ SmartTable component found")
            page.screenshot(path="/tmp/test_03_smarttable.png", full_page=True)
            print("  Screenshot: /tmp/test_03_smarttable.png")

            # Check for table message (no columns configured)
            msg = page.locator(".sapUiTableEmpty").first
            if msg.count() > 0:
                text = msg.text_content()
                print(f"ℹ Table message: '{text}'")
        else:
            print("✗ SmartTable component not found")

        # Test 5: Create Operation
        print("\n[Test 5] Create Operation")
        print("-" * 70)
        if create_btn.count() > 0 and create_btn.is_visible():
            create_btn.click()
            time.sleep(2)
            page.screenshot(path="/tmp/test_04_create_clicked.png", full_page=True)
            print("✓ Create button clicked")
            print("  Screenshot: /tmp/test_04_create_clicked.png")

            # Check for any messages
            toast = page.locator(".sapMMessageToast").first
            if toast.count() > 0:
                print(f"✓ Message displayed: '{toast.text_content()}'")
        else:
            print("✗ Create button not available")

        # Test 6: OData Connectivity
        print("\n[Test 6] OData Service Connectivity")
        print("-" * 70)
        # Check console for OData errors
        odata_errors = [
            e for e in console_errors if "OData" in e or "metadata" in e.lower()
        ]
        if odata_errors:
            print("✗ OData connectivity issues detected:")
            for err in odata_errors[:3]:
                print(f"  - {err}")
        else:
            print("✓ No OData errors in console")
            results["odata_working"] = True

        # Summary
        print("\n" + "=" * 70)
        print("TEST RESULTS SUMMARY")
        print("=" * 70)

        total_tests = len(results)
        passed_tests = sum(1 for v in results.values() if v)

        for test_name, passed in results.items():
            status = "✓ PASS" if passed else "✗ FAIL"
            print(f"{status}: {test_name.replace('_', ' ').title()}")

        print("-" * 70)
        print(f"Total: {passed_tests}/{total_tests} tests passed")

        if console_errors:
            print(f"\n⚠ Console Errors: {len(console_errors)} (showing first 3)")
            for err in console_errors[:3]:
                print(f"  - {err[:100]}")

        print("=" * 70)
        print("Test execution completed!")
        print("=" * 70)

        browser.close()
        return results


if __name__ == "__main__":
    test_app()
