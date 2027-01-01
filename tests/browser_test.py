from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json, tempfile, os

ROOT=Path(__file__).resolve().parents[1]
SAMPLE='heartwood doctor: TEST_HOST synthetic fixture\nPASS clock.sync TEST_SENSITIVE <img src=x onerror=alert(1)> [host, system]\nWARN net.firewall example only\nUNKNOWN custom.privateid TEST_ADDRESS\nSummary: 0 fail, 1 warn, 1 pass, 1 unknown, 0 skipped.'
PREVIOUS='heartwood doctor: synthetic fixture\nFAIL clock.sync example only\nPASS keys.dir example only\nSummary: 1 fail, 0 warn, 1 pass, 0 unknown, 0 skipped.'
with sync_playwright() as p:
    engine=os.environ.get('BROWSER_ENGINE','chromium')
    if engine not in ('chromium','webkit','firefox'):
        raise ValueError('Unsupported BROWSER_ENGINE')
    options={}
    executable=os.environ.get('BROWSER_EXECUTABLE_PATH') or (os.environ.get('CHROMIUM_PATH') if engine=='chromium' else None)
    if executable:
        options['executable_path']=executable
    print(f'Browser engine: {engine}')
    browser=getattr(p,engine).launch(**options)
    context=browser.new_context(viewport={'width':1280,'height':900},offline=(engine!='webkit'),accept_downloads=True)
    # WebKit offline emulation can interfere with local file navigation and import.
    # Instead block all external HTTP(S) requests; the suite also asserts zero requests.
    context.route('http://**/*',lambda route: route.abort())
    context.route('https://**/*',lambda route: route.abort())
    page=context.new_page()
    requests=[]; errors=[]; dialogs=[]
    page.on('request',lambda r: requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('dialog',lambda d: (dialogs.append(d.message),d.dismiss()))
    page.goto((ROOT/'index.html').as_uri())
    if engine!='webkit':
        context.set_offline(True)
    expect(page.locator('#empty')).to_be_visible()
    print('PASS 1: offline empty state')
    page.locator('#demo').click()
    expect(page.locator('#demoBanner')).to_be_visible()
    expect(page.locator('#status')).to_have_text('Attention needed')
    expect(page.locator('#rows .rowcheck')).to_have_count(8)
    print('PASS 2: labeled demonstration, counts and state')
    page.screenshot(path=str(ROOT/'tests'/'desktop.png'),full_page=True)
    page.locator('#filter').select_option('UNKNOWN')
    expect(page.locator('#rows .rowcheck')).to_have_count(1)
    expect(page.locator('#rows')).to_contain_text('Peer disclosure')
    page.locator('#filter').select_option('all')
    page.locator('#group').select_option('host')
    expect(page.locator('#rows .rowcheck')).to_have_count(2)
    page.locator('#group').select_option('all')
    page.locator('#search').fill('clock.sync')
    expect(page.locator('#rows .rowcheck')).to_have_count(1)
    page.locator('#search').fill('')
    print('PASS 3: status, area and search filters')
    page.locator('#lang').click()
    expect(page.locator('#status')).to_have_text('İnceleme gerekiyor')
    expect(page.locator('#demoBanner')).to_contain_text('SENTETİK')
    page.locator('#lang').click()
    print('PASS 4: Turkish/English toggle')
    page.locator('#previous').fill(PREVIOUS)
    page.locator('#compare').click()
    expect(page.locator('#compareErr')).to_have_text('Do not compare a synthetic sample with another report.')
    print('PASS 5: mixed demo comparison rejected')
    page.locator('#input').fill(SAMPLE)
    expect(page.locator('#overview')).to_be_hidden()
    page.locator('#analyze').click()
    expect(page.locator('#demoBanner')).to_be_hidden()
    expect(page.locator('#rows')).to_contain_text('<img src=x onerror=alert(1)>')
    assert page.locator('#rows img').count()==0 and not dialogs
    print('PASS 6: untrusted evidence rendered as literal text')
    page.locator('#compare').click()
    expect(page.locator('#diffpanel')).to_be_visible()
    expect(page.locator('#diffs')).to_contain_text('Changed: 1')
    expect(page.locator('#diffs')).to_contain_text('Removed: 1')
    expect(page.locator('#diffs')).to_contain_text('Added: 2')
    print('PASS 7: snapshot comparison')
    with page.expect_download() as d:
        page.locator('#save').click()
    data=json.loads(Path(d.value.path()).read_text())
    assert data['omittedUnknownIdentifiers']==1 and data['checks']['clock.sync']['PASS']==1
    for s in ['TEST_HOST','TEST_SENSITIVE','TEST_ADDRESS','custom.privateid']:
        assert s not in json.dumps(data)
    print('PASS 8: downloaded summary excludes sensitive test strings')
    page.locator('#input').fill(SAMPLE.replace('1 pass','2 pass'))
    page.locator('#analyze').click()
    expect(page.locator('#err')).to_contain_text('Summary counts do not match')
    expect(page.locator('#overview')).to_be_hidden()
    expect(page.locator('#diffpanel')).to_be_hidden()
    print('PASS 9: invalid report clears prior result')
    with tempfile.TemporaryDirectory() as td:
        path=Path(td)/'sample.txt';path.write_text(SAMPLE)
        page.locator('#file').set_input_files(str(path))
        try:
            expect(page.locator('#overview')).to_be_visible()
        except AssertionError:
            print('File import diagnostic (synthetic fixture only):',page.locator('#err').inner_text())
            raise
    print('PASS 10: file import')
    page.locator('#demo').click()
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(ROOT/'tests'/'mobile.png'),full_page=True)
    print('PASS 11: mobile width without horizontal overflow')
    page.locator('#input').fill(SAMPLE)
    page.locator('#analyze').click()
    page.locator('#previous').fill(PREVIOUS)
    page.locator('#compare').click()
    expect(page.locator('#diffpanel')).to_be_visible()
    page.locator('#search').fill('TEST_SENSITIVE')
    page.locator('#clear').click()
    expect(page.locator('#empty')).to_be_visible()
    expect(page.locator('#overview')).to_be_hidden()
    expect(page.locator('#diffpanel')).to_be_hidden()
    for selector in ('#input','#previous','#search','#file'):
        expect(page.locator(selector)).to_have_value('')
    for selector in ('#header','#status','#number','#counts','#track','#rows','#diffs','#visible'):
        expect(page.locator(selector)).to_have_text('')
    expect(page.locator('#track')).to_have_attribute('aria-label','')
    assert not requests and not errors and not dialogs, (requests,errors,dialogs)
    print('PASS 12: clear both raw reports and derived data; no external requests or page errors')
    browser.close()
