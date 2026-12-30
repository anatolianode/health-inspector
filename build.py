from pathlib import Path
p=Path(__file__).resolve().parent
template=(p/'index.template.html').read_text()
for tag,name in [('CORE','core.js'),('APP','app.js')]:
    source=(p/name).read_text()
    if '</script' in source.lower():
        raise ValueError('Unsafe inline script terminator')
    template=template.replace('/* '+tag+'_PLACEHOLDER */',source)
(p/'index.html').write_text(template)
