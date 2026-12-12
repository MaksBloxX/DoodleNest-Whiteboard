"""Icon collection, selection, export and board-integration regressions."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((ROOT / "DoodleNest-Whiteboard.html").as_uri())

    def click(label):
        page.get_by_role("button", name=label, exact=True).first.click()

    def icons():
        return page.locator(".icon-pick span").all_text_contents()

    def open_icons():
        page.keyboard.press("Shift+i")
        page.locator(".icon-browser").wait_for()

    def download_to(label, name):
        with page.expect_download() as event:
            click(label)
        dest = Path(tmp) / name
        event.value.save_as(dest)
        return dest

    # Nine complete, independently selectable packs, with 180 unique assets.
    click("New page")
    open_icons()
    assert page.locator(".pack-box").count() == 9
    expected = [18, 24, 24, 24, 18, 18, 18, 18, 18]
    for i, count in enumerate(expected):
        page.locator(".pack-open").nth(i).click()
        assert len(icons()) == count
        page.locator(".icon-browser .lib-back").click()
    click("All icons")
    assert len(icons()) == 180 and len(set(icons())) == 180
    page.get_by_role("checkbox", name="Select all", exact=True).click()
    archive = download_to("Download selected icons", "all-icons.zip")
    with ZipFile(archive) as zf:
        assert not zf.testzip()
        paths = zf.namelist()
        assert len(paths) == 180
        assert {p.split("/")[0] for p in paths} == {
            "Desktop & devices", "Feelings", "CCNA networking", "Programming",
            "Human poses", "Cars & transport", "People & roles", "Apps & files", "Effects",
        }
        for path in paths:
            root = ET.fromstring(zf.read(path))
            assert root.tag.endswith("svg") and root.attrib["viewBox"] == "0 0 64 64"
            assert root.find("{*}title") is not None
    click("Clear selection")

    # Search in Bangla, pack-level selection, individual removal and favorites.
    page.locator('.icon-browser input[aria-label="Search icons"]').fill("রাউটার")
    page.get_by_text("Wi-Fi router", exact=True).wait_for()
    assert "Router" in icons() and "Wi-Fi router" in icons()
    page.get_by_role("checkbox", name="Router", exact=True).click()
    svg = download_to("Download selected icons", "router.svg")
    assert ET.parse(svg).getroot().tag.endswith("svg")
    click("Clear selection")
    click("Clear search")
    click("Packs")
    page.get_by_role("checkbox", name="Select pack: People & roles").click()
    page.get_by_role("button", name="Open People & roles").click()
    page.get_by_role("checkbox", name="Doctor").click()
    assert page.locator(".icons-status b").inner_text() == "17 selected"
    click("All packs")
    assert page.locator(".pack-box.checked .pack-check").get_attribute("aria-checked") == "mixed"
    click("Clear selection")

    # Order-aware canvas placement; Labels and native Connect survive edits.
    page.get_by_role("button", name="Open CCNA networking").click()
    for label in ("Internet", "Router", "Switch", "PC host"):
        page.get_by_role("checkbox", name=label, exact=True).click()
    page.get_by_role("checkbox", name="Labels", exact=True).click()
    page.get_by_role("checkbox", name="Connect", exact=True).click()
    page.get_by_role("button", name="Add to favorites: Switch").click()
    click("Review selection")
    assert icons() == ["Internet", "Router", "Switch", "PC host"]
    assert page.get_by_role("button", name="Add to canvas").is_enabled()
    page.get_by_role("button", name="Add to canvas").click()
    page.locator(".canvas-scene [data-icon]").first.wait_for()
    page.keyboard.press("Control+s")
    book = page.evaluate('JSON.parse(localStorage.getItem("inkflow.notebook.v1"))')
    saved = next(p for p in book["pages"] if p["id"] == book["active"])
    placed = [item for item in saved["items"] if item.get("icon")]
    edges = [item for item in saved["items"] if item.get("from") or item.get("to")]
    assert [item["icon"] for item in placed] == ["internet", "router", "switch", "pc-host"]
    assert all(item.get("text") for item in placed)
    assert len(edges) == 3
    assert edges[0]["from"]["id"] == placed[0]["id"] and edges[0]["to"]["id"] == placed[1]["id"]
    assert book["library"]["iconFavorites"] == ["switch"]
    assert book["library"]["recentIcons"][:4] == ["internet", "router", "switch", "pc-host"]

    # Ordinary undo, fill/label editing and persistence on reload.
    page.keyboard.press("Control+z")
    assert page.locator(".canvas-scene [data-icon]").count() == 0
    page.keyboard.press("Control+Shift+z")
    assert page.locator(".canvas-scene [data-icon]").count() == 4
    icon = page.locator('.canvas-scene [data-icon="switch"]').first
    icon.dblclick()
    editor = page.get_by_label("Edit canvas text")
    editor.wait_for()
    editor.fill("সুইচ ১")
    page.keyboard.press("Escape")
    page.keyboard.press("Control+s")
    page.reload()
    page.wait_for_selector(".stage")
    book = page.evaluate('JSON.parse(localStorage.getItem("inkflow.notebook.v1"))')
    saved = next(p for p in book["pages"] if p["id"] == book["active"])
    assert any(item.get("icon") == "switch" and item.get("text") == "সুইচ ১" for item in saved["items"])
    assert not errors, errors
    browser.close()
    print("180 SVG icons, nine packs, Bangla search, selection order, connected canvas labels, undo and reload passed.")
