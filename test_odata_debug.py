from playwright.sync_api import sync_playwright
import time


def test_odata_proxy():
    """Test OData proxy configuration"""
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Track network requests
        requests = []
        responses = []

        def handle_request(request):
            if "OData" in request.url or "$metadata" in request.url:
                requests.append(
                    {
                        "url": request.url,
                        "method": request.method,
                        "headers": dict(request.headers),
                    }
                )

        def handle_response(response):
            if "OData" in response.url or "$metadata" in response.url:
                responses.append(
                    {
                        "url": response.url,
                        "status": response.status,
                        "status_text": response.status_text,
                    }
                )

        page.on("request", handle_request)
        page.on("response", handle_response)

        # Capture console errors
        console_errors = []

        def handle_console(msg):
            if msg.type == "error":
                console_errors.append(msg.text)

        page.on("console", handle_console)

        print("=" * 70)
        print("ODATA PROXY DEBUG TEST")
        print("=" * 70)

        # Test 1: Navigate to app
        print("\n1. Loading app...")
        page.goto("http://localhost:8080/index.html")
        page.wait_for_load_state("networkidle")
        time.sleep(10)

        page.screenshot(path="/tmp/debug_01_loaded.png", full_page=True)
        print("   Screenshot: /tmp/debug_01_loaded.png")

        # Test 2: Select Products
        print("\n2. Selecting Products...")
        entity_select = page.locator('[id$="entitySetSelect"]')
        if entity_select.count() > 0:
            entity_select.click()
            time.sleep(1)
            products = page.locator('.sapMSelectListItem:has-text("Products")')
            if products.count() > 0:
                products.first.click()
                time.sleep(5)  # Wait longer for OData calls

        page.screenshot(path="/tmp/debug_02_products.png", full_page=True)
        print("   Screenshot: /tmp/debug_02_products.png")

        # Analyze network requests
        print("\n3. Network Analysis:")
        print("-" * 70)

        print(f"   OData Requests Made: {len(requests)}")
        for req in requests:
            print(f"   → {req['method']} {req['url']}")

        print(f"\n   OData Responses Received: {len(responses)}")
        for resp in responses:
            status_icon = "✓" if resp["status"] == 200 else "✗"
            print(
                f"   {status_icon} {resp['status']} {resp['status_text']} - {resp['url']}"
            )

        # Check for 404s
        not_found = [r for r in responses if r["status"] == 404]
        if not_found:
            print(f"\n   ✗ 404 ERRORS FOUND: {len(not_found)}")
            for r in not_found:
                print(f"     - {r['url']}")

        # Console errors
        print("\n4. Console Errors:")
        print("-" * 70)
        odata_errors = [
            e
            for e in console_errors
            if "OData" in e or "metadata" in e.lower() or "404" in e
        ]
        if odata_errors:
            for err in odata_errors[:5]:
                print(f"   ✗ {err}")
        else:
            print("   No OData-related console errors")

        # Try direct proxy test
        print("\n5. Testing Proxy Directly:")
        print("-" * 70)
        try:
            # Try to access the proxied URL directly
            test_response = page.goto(
                "http://localhost:8080/OData/$metadata", wait_until="networkidle"
            )
            if test_response:
                print(
                    f"   Direct proxy test: {test_response.status} {test_response.status_text}"
                )
                if test_response.status == 200:
                    print("   ✓ Proxy is working!")
                else:
                    print(f"   ✗ Proxy returned {test_response.status}")
            else:
                print("   ✗ No response from proxy")
        except Exception as e:
            print(f"   ✗ Error testing proxy: {e}")

        print("\n" + "=" * 70)
        browser.close()


if __name__ == "__main__":
    test_odata_proxy()
