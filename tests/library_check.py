"""Check DoodleNest's offline library, editable copies, imports and phone layout.

Run `npm run build` then `python tests/library_check.py` with Playwright Chromium.
This test uses a new profile. It does not access any user's stored notebooks.
"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

APP = (Path(__file__).resolve().parents[1] / 'DoodleNest-Whiteboard.html').as_uri()
KEY = 'inkflow.notebook.v1'


def check(browser, folder, mobile=False):
    prefs = {'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 768}
    page = browser.new_page(viewport=prefs, has_touch=mobile, is_mobile=mobile)
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.context.set_offline(True)
    page.goto(APP)
    locate = page.locator
    key = page.keyboard.press
    gallery = locate('.library')
    cards = locate('.lib-card')
    canvas_items = locate('.canvas-scene [data-item]')

    def press(name, scope=None, role='button'):
        button = (scope or page).get_by_role(role, name=name, exact=True).first
        if mobile:
            button.tap()
        else:
            button.click()

    def lib(name):
        press(name, gallery)

    def saved():
        key('Control+s')
        page.get_by_text('Notebook saved on this device').wait_for()
        return page.evaluate('(k) => JSON.parse(localStorage.getItem(k))', KEY)

    def current():
        book = saved()
        return next(p for p in book['pages'] if p['id'] == book['active'])

    def library_file(path):
        with page.expect_file_chooser() as chooser:
            lib('Import library')
        chooser.value.set_files(path)
        gallery.get_by_text('Add to library', exact=True).wait_for()
        lib('Add to library')

    if mobile:
        press('Show pages')
    press('Templates')
    assert cards.count() == 42
    if not mobile:
        # Every design in the built-in set should produce a real SVG scene.
        for tab, size in [('Templates', 6), ('Blocks', 8)]:
            lib(tab)
            all_names = locate('.lib-card-title b').all_text_contents()
            assert len(set(all_names)) == (42 if tab == 'Templates' else 48)
            found = []
            for category in locate('.lib-filters button').all()[1:]:
                category.click()
                page.wait_for_function(
                    'n => document.querySelectorAll(".lib-card-paper svg > g").length >= n && '
                    'document.querySelectorAll(".lib-card-paper svg").length === n', arg=size)
                found.extend(locate('.lib-card-title b').all_text_contents())
            assert sorted(found) == sorted(all_names)
        lib('Templates')
        locate('.lib-search input').fill('টাইমলাইন')
        assert 'Milestones' in locate('.lib-card-title b').all_text_contents()
        assert 'Project timeline' in locate('.lib-card-title b').all_text_contents()
        locate('.lib-search input').fill('porikkhar routine')
        assert locate('.lib-card-title b').all_text_contents() == ['পরীক্ষার রুটিন']
        lib('Clear search')

    lib('বাংলা')
    assert cards.count() == 6
    lib('Preview সাপ্তাহিক ক্লাস রুটিন')
    lib('Sunset palette')
    lib('Add to favorites: সাপ্তাহিক ক্লাস রুটিন')
    lib('Use template')
    original = current()
    assert original['name'] == 'সাপ্তাহিক ক্লাস রুটিন'
    assert any(e.get('text') == 'দিন' and e['fill'] == '#f7ccb9' for e in original['items'])
    if mobile:
        press('More tools')
        page.get_by_role('menuitem', name='Blocks').tap()
    else:
        key('b')
    lib('Add to canvas: Decision branch')
    stage = current()
    assert stage['id'] == original['id']
    assert len(stage['items']) == len(original['items']) + 5
    added = stage['items'][-5:]
    ids = {obj['id'] for obj in added}
    assert len(ids) == 5 and len({obj['group'] for obj in added}) == 1
    for arrow in (obj for obj in added if obj['type'] == 'arrow'):
        assert arrow['from']['id'] in ids and arrow['to']['id'] in ids
    press('Undo')
    assert canvas_items.count() == len(original['items'])
    press('Redo')
    press('More actions')
    press('Save as block', role='menuitem')
    locate('#entry-name').fill('আমার ব্লক')
    lib('Save block')
    lib('Add to favorites: আমার ব্লক')
    lib('Close')
    assert len(saved()['library']['personal']) == 1
    page.reload()
    locate('.surface').wait_for()
    key('Shift+t')
    lib('Favorites')
    assert cards.count() == 2
    lib('My library')
    lib('Add to canvas: আমার ব্লক')
    second = current()['items'][-5:]
    second_ids = {it['id'] for it in second}
    assert not ids.intersection(second_ids)
    assert second[0]['group'] != added[0]['group']
    assert all(it['to']['id'] in second_ids for it in second if 'to' in it)

    # Start from a real Bengali note; the generated checklist is interactive.
    press('Notes')
    locate('.note-edit input').fill('অনুশীলন')
    text = '১. পড়ি\n- [x] ছবি আঁকি\n☐ প্রশ্ন করি'
    locate('.note-edit textarea').fill(text)
    press('Note to board')
    for layout in ('Timeline', 'Sticky notes', 'Mind map', 'Checklist'):
        lib(layout)
        assert 'পড়ি' in locate('.lib-live-preview .lib-paper > svg').first.text_content()
    lib('Create page')
    checks = locate('.canvas-scene [data-check]')
    assert checks.count() == 3 and current()['items'][-1]['checked'] == [1]
    checks.first.click()
    assert set(current()['items'][-1]['checked']) == {0, 1}
    prev = next(p for p in saved()['pages'] if p['id'] == original['id'])
    assert prev['notes'][0]['text'] == text

    if not mobile:
        press('Page options: ' + original['name'])
        press('Save as template', role='menuitem')
        lib('Save template')
        assert cards.count() == 2
        with page.expect_download() as export:
            lib('Export library')
        dest = folder / 'export.inklib'
        export.value.save_as(dest)
        package = json.loads(dest.read_text(encoding='utf-8'))
        assert len(package['personal']) == 2
        assert all(not entry['page']['notes'] for entry in package['personal'])
        lib('Preview আমার ব্লক')
        lib('Delete')
        lib('Delete item')
        assert cards.count() == 1
        library_file(dest)
        assert cards.count() == 3
        # A synthetic file made here, with no external drawing assets.
        collection = {
            'type': 'excalidrawlib', 'version': 2,
            'libraryItems': [{'name': 'Test card', 'elements': [
                {'id': 'r', 'type': 'rectangle', 'width': 135, 'height': 77},
                {'id': 't', 'type': 'text', 'containerId': 'r', 'text': 'হ্যালো'},
            ]}],
        }
        library_file({'name': 'sample.excalidrawlib', 'mimeType': 'application/json',
                      'buffer': json.dumps(collection).encode()})
        lib('Add to canvas: Test card')
        assert current()['items'][-1]['text'] == 'হ্যালো'
    assert not errors, errors
    page.context.close()


def check_preview(browser):
    """Local editing must also work in a scripts-only preview without forms or storage."""
    page = browser.new_page(viewport={'width': 1160, 'height': 780})
    page.set_default_timeout(8000)
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.set_content('<iframe width="1120" height="745" sandbox="allow-scripts"></iframe>')
    html = (Path(__file__).resolve().parents[1] / 'DoodleNest-Whiteboard.html').read_text(encoding='utf-8')
    page.evaluate('text => document.querySelector("iframe").srcdoc = text', html)
    frame = page.frame_locator('iframe')
    lib = frame.locator('.library')

    def hit(label, scope=frame, role='button'):
        scope.get_by_role(role, name=label, exact=True).first.click()

    frame.locator('.stage').wait_for()
    hit('Templates')
    hit('Blocks', lib)
    hit('Add to canvas: Database', lib)
    hit('More actions')
    hit('Save as block', role='menuitem')
    lib.locator('#entry-name').fill('ডেটাবেস')
    hit('Save block', lib)
    lib.locator('.lib-alert').wait_for()
    assert 'Session only' in lib.locator('.lib-alert').text_content()
    hit('Preview ডেটাবেস', lib)
    hit('Rename', lib)
    field = lib.get_by_label('Library name')
    field.fill('ডেটাবেস ২')
    field.press('Enter')
    hit('Back to library', lib)
    lib.get_by_role('button', name='Preview ডেটাবেস ২', exact=True).wait_for()
    hit('Note to board', lib)
    hit('বাংলা উদাহরণ', lib)
    hit('Create page', lib)
    assert 'পড়ার পরিকল্পনা' in frame.locator('.canvas-scene').text_content()
    assert not errors, errors
    page.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw, TemporaryDirectory() as tmp:
        chromium = pw.chromium.launch()
        check(chromium, Path(tmp))
        check(chromium, Path(tmp), mobile=True)
        check_preview(chromium)
        chromium.close()
        print('Offline library, categories, reuse, Bangla notes, transfers, mobile and sandboxed preview passed.')
