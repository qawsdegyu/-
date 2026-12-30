# يقص خطوط الموقع إلى الحروف العربية والأرقام وعلامات الترقيم التي تستخدمها الصفحات.
# يُشغَّل يدوياً عند تغيير الخط فقط: pip install fonttools brotli ثم python scripts/core-fonts.py
# المدى هنا يطابق unicode-range في src/styles/fonts.css
import os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'src/styles/fonts/core')
plex = os.path.join(root, 'node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-%s-normal.woff2')
cairo = os.path.join(root, 'node_modules/@fontsource-variable/cairo/files/cairo-%s-wght-normal.woff2')

LETTERS = 'U+060C,U+061B,U+061F,U+0621-063A,U+0640-0652,U+0660-066C,U+0670'
MARKS = 'U+0020-0022,U+0025-0040,U+005B-005D,U+005F,U+007C,U+00A0,U+00A9,U+00AB,U+00B1,U+00B7,U+00BB,U+00D7,U+00F7,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+2039-203A,U+2212'

JOBS = [
    ('body-400-letters', plex % 'arabic-400', LETTERS, None),
    ('body-400-marks', plex % 'latin-400', MARKS, None),
    ('body-700-letters', plex % 'arabic-700', LETTERS, None),
    ('body-700-marks', plex % 'latin-700', MARKS, None),
    ('head-letters', cairo % 'arabic', LETTERS, (700, 900)),
    ('head-marks', cairo % 'latin', MARKS, (700, 900)),
]


def codes(ranges):
    for part in ranges.split(','):
        first, _, last = part[2:].partition('-')
        yield from range(int(first, 16), int(last or first, 16) + 1)


for name, source, ranges, weights in JOBS:
    font = TTFont(source)
    missing = [f'{c:04X}' for c in codes(ranges) if c not in font.getBestCmap()]
    if weights:
        font = instancer.instantiateVariableFont(font, {'wght': weights})
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features += ['tnum']
    options.name_IDs = [0, 13, 14]  # حقوق الخط ورخصته تبقى داخل الملف
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=list(codes(ranges)))
    subsetter.subset(font)
    font.flavor = 'woff2'
    path = os.path.join(out, f'{name}.woff2')
    font.save(path)
    print(f'{name:18}{os.path.getsize(source):7} -> {os.path.getsize(path):6}  missing: {" ".join(missing) or "-"}')
