"""Image pipeline: converts source images (downloaded from the original site)
into responsive WebP variants and writes a dimensions manifest used by the
page generator.

Usage:  python3 _src/images.py <raw_dir>
Output: docs/assets/img/<id>-<w>.webp  +  _src/data/images.json
"""
import json
import os
import sys

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'assets', 'img')
MANIFEST = os.path.join(ROOT, '_src', 'data', 'images.json')
EXTRACTED = os.path.join(ROOT, '_src', 'data', 'extracted.json')

PLANS = {'881', '882', '2192', '401', '187', '186', '2007', '2008', '883', '2193', '188', '2009', '1013', '1014'}
LARGE = {'1211', '1214', '1216', '1217', '1077', '1071', '1072', '1081', '1213', '1215',
         '1195', '1196', '1197', '1198', '1199', '1200', '1201', '1202',
         '823', '824', '825', '826', '827', '1555', '1556', '1557', '1558', '1559', '828', '2414'}
NEWS = {'2415', '2381', '2379', '2402', '2375', '2358', '2337', '2335', '2314', '2312', '2244',
        '2288', '2286', '2290', '2284', '2282', '2264', '2240', '1212'}

PROFILES = {
    'plan': dict(widths=[640, 1200], q=84),
    'large': dict(widths=[640, 1280, 1920], q=74),
    'photo': dict(widths=[480, 1080], q=62),
    'news': dict(widths=[480, 900], q=74),
    'default': dict(widths=[480, 960, 1600], q=74),
}


def profile_for(i, construction):
    if i in PLANS:
        return 'plan'
    if i in LARGE:
        return 'large'
    if i in NEWS:
        return 'news'
    if i in construction:
        return 'photo'
    return 'default'


def main(raw):
    os.makedirs(OUT, exist_ok=True)
    extracted = json.load(open(EXTRACTED, encoding='utf-8'))
    construction = set()
    for m in extracted['construction']:
        construction.update(m['photos'])
    manifest = json.load(open(MANIFEST, encoding='utf-8')) if os.path.exists(MANIFEST) else {}
    files = sorted(os.listdir(raw))
    for f in files:
        i, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        prof = profile_for(i, construction)
        p = PROFILES[prof]
        try:
            im = Image.open(os.path.join(raw, f))
            im = ImageOps.exif_transpose(im)
        except Exception as e:  # noqa
            print('skip', f, e)
            continue
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            bg = Image.new('RGB', im.size, (255, 255, 255))
            bg.paste(im, mask=im.split()[-1])
            im = bg
        else:
            im = im.convert('RGB')
        W, H = im.size
        widths = [w for w in p['widths'] if w < W] + [min(W, p['widths'][-1])]
        widths = sorted(set(widths))
        done = []
        for w in widths:
            out = os.path.join(OUT, f'{i}-{w}.webp')
            if not os.path.exists(out):
                h = round(H * w / W)
                im.resize((w, h), Image.LANCZOS).save(out, 'WEBP', quality=p['q'], method=6)
            done.append(w)
        manifest[i] = {'w': W, 'h': H, 'widths': done, 'profile': prof}
    json.dump(manifest, open(MANIFEST, 'w'), indent=0, sort_keys=True)
    print('images:', len(manifest))


if __name__ == '__main__':
    main(sys.argv[1])
