"""Check English/Bangla UI switching, reload persistence and editable content isolation."""
from pathlib import Path
from playwright.sync_api import sync_playwright

APP = (Path(__file__).resolve().parents[1] / "DoodleNest-Whiteboard.html").as_uri()
LANG_KEY = "doodlenest.language.v1"

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 820})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(APP)
    page.get_by_role("button", name="Settings", exact=True).click()
    page.get_by_role("button", name="বাংলা", exact=True).click()
    page.get_by_role("heading", name="সেটিংস", exact=True).wait_for()
    assert page.locator("html").get_attribute("lang") == "bn"
    assert page.evaluate("(key) => localStorage.getItem(key)", LANG_KEY) == "bn"

    # The notes editor remains an editable text field, with a localized prompt.
    page.get_by_role("button", name="বন্ধ", exact=True).first.click()
    page.get_by_role("button", name="নোট", exact=True).click()
    page.get_by_placeholder("শিরোনামহীন নোট").fill("বাংলা লেখা অক্ষত")
    assert page.get_by_placeholder("শিরোনামহীন নোট").input_value() == "বাংলা লেখা অক্ষত"

    page.reload()
    assert page.locator("html").get_attribute("lang") == "bn"
    page.get_by_role("button", name="সেটিংস", exact=True).click()
    page.get_by_role("button", name="English", exact=True).click()
    page.get_by_role("button", name="Settings", exact=True).wait_for()
    assert page.locator("html").get_attribute("lang") == "en"
    assert page.evaluate("(key) => localStorage.getItem(key)", LANG_KEY) == "en"
    assert not errors, errors
    print("English/Bangla selector, UI translation, editable notes, reload persistence and restore passed.")
    browser.close()
