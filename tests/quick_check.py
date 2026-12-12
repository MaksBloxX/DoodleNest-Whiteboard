"""Offline whiteboard smoke test. Requires Python Playwright with Chromium."""
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto((Path(__file__).resolve().parents[1] / 'DoodleNest-Whiteboard.html').as_uri())

    def click(name):
        page.get_by_role('button', name=name, exact=True).first.click()

    def n_items():
        return page.locator('.canvas-scene [data-item]').count()

    click('New page')
    assert n_items() == 0
    click('Rectangle')
    page.mouse.move(480, 310)
    page.mouse.down()
    page.mouse.move(720, 460, steps=8)
    page.mouse.up()
    assert n_items() == 1
    page.keyboard.press('Control+z')
    assert n_items() == 0
    page.keyboard.press('Control+Shift+z')
    assert n_items() == 1
    click('Sticky note')
    page.mouse.click(840, 530)
    page.get_by_label('Edit canvas text').fill('আমাদের পরিকল্পনা')
    page.keyboard.press('Escape')
    click('Notes')
    page.get_by_label('Note title').fill('Meeting notes')
    page.get_by_label('Note content').fill('প্রথম পৃষ্ঠা')
    click('Save note')
    page.get_by_text('Note saved to', exact=False).wait_for()
    page.reload()
    page.wait_for_selector('.stage')
    assert n_items() == 2
    click('Notes')
    assert page.get_by_label('Note content').input_value() == 'প্রথম পৃষ্ঠা'
    click('Close notes')
    click('Export')
    with page.expect_download() as event:
        click('Download PNG')
    destination = Path(tmp) / 'test.png'
    event.value.save_as(destination)
    assert destination.read_bytes().startswith(b'\x89PNG')
    assert not errors, errors
    browser.close()
    print('Drawing, undo, Bengali text, notes, reload and PNG export passed.')
