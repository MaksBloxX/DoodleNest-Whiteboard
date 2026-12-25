"""Touch pinch regression: canvas zooms, page never zooms, no black/filter artefacts."""
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={"width": 412, "height": 800}, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((root / "DoodleNest-Whiteboard.html").as_uri())
    page.wait_for_selector(".surface")
    page.get_by_role("button", name="Sticky note", exact=True).first.tap()
    page.touchscreen.tap(200, 400)
    page.keyboard.press("Escape")

    assert page.evaluate("getComputedStyle(document.documentElement).colorScheme") == "light"
    assert page.evaluate("getComputedStyle(document.documentElement).touchAction") == "pan-x pan-y"
    assert page.evaluate("document.querySelector('meta[name=color-scheme]').content") == "light"
    # Sticky notes must not use a CSS filter (it painted black boxes on some phones).
    assert page.evaluate(
        "[...document.querySelectorAll('.canvas-scene [style*=filter]')].length"
    ) == 0

    cdp = ctx.new_cdp_session(page)

    def touch(kind, pts):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})

    def zoom():
        return page.evaluate("document.querySelector('.canvas-scene g').getAttribute('transform')")

    before = zoom()
    cx, cy = 206, 450
    touch("touchStart", [(cx - 150, cy), (cx + 150, cy)])
    for s in range(150, 30, -10):
        touch("touchMove", [(cx - s, cy), (cx + s, cy)])
        page.wait_for_timeout(30)
    touch("touchEnd", [])
    page.wait_for_timeout(300)
    assert zoom() != before, "pinch did not change the canvas zoom"
    # The page itself must not have been zoomed or scrolled.
    assert page.evaluate("window.visualViewport.scale") == 1
    assert page.evaluate("[window.scrollX, window.scrollY]") == [0, 0]
    assert not errors, errors
    browser.close()
print("Touch pinch zooms the canvas only, page stays light, and no CSS filter artefacts passed.")
