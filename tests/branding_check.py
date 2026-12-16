"""Branding/feedback-link smoke test for the standalone release."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((ROOT / "DoodleNest-Whiteboard.html").as_uri())
    page.wait_for_function("document.title === 'My Notebook — DoodleNest Whiteboard'")
    assert page.title() == "My Notebook — DoodleNest Whiteboard"
    assert page.get_by_text("DoodleNest", exact=True).count() == 1
    page.keyboard.press("?")
    page.get_by_role("dialog").wait_for()
    issue = page.get_by_role("link", name="Report an issue on GitHub")
    assert issue.get_attribute("href") == "https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new"
    assert issue.get_attribute("target") == "_blank"
    assert page.get_by_role("heading", name="Help & shortcuts").count() == 1
    assert not errors, errors
    browser.close()

html = (ROOT / "website/index.html").read_text()
assert "DoodleNest Whiteboard — Draw, plan & take notes" in html
assert "github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new" in html
assert "possible directions" in (ROOT / "README.md").read_text()
print("DoodleNest brand and GitHub issue reporting link passed.")
