"""Real photos from Wikimedia Commons, only with a free licence. Needs Python and, for the picture sheets, ffmpeg.

python3 tools/photos.py find "Frank Sinatra 1947"   lists usable photos (title, size, licence, author, what it shows) and
                                                    puts small previews side by side in results/find.jpg, in the same order
python3 tools/photos.py fetch                       (GitHub runs this) downloads the photos named in $WORKDIR/episode.json,
                                                    writes their credits, and drops a photo that is missing or not free
"""
import html, json, os, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

API = 'https://commons.wikimedia.org/w/api.php?'
FREE = re.compile(r'^(public domain|no restrictions|cc0( 1\.0)?|cc by \d\.\d( [a-z]{2,3})?)$', re.I)
PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '3d', 'public')


def get(url):
    for wait in (5, 20, 45, 0):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'daily-short-photos/1.0'}), timeout=60) as r:
                return r.read(30_000_000)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or not wait: raise
        except (urllib.error.URLError, TimeoutError):
            if not wait: raise
        time.sleep(wait)


def ask(width, **query):
    q = dict(action='query', format='json', prop='imageinfo', iiprop='url|size|mime|extmetadata', iiurlwidth=width,
             iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Restrictions|ImageDescription', **query)
    for wait in (10, 30, 0):
        d = json.loads(get(API + urllib.parse.urlencode(q)))
        if 'error' not in d: break
        time.sleep(wait)
    if 'error' in d: raise ValueError(d['error'].get('info', 'Commons is busy'))
    out = []
    for p in sorted(d.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0)):
        if 'imageinfo' not in p: continue
        i = p['imageinfo'][0]
        def m(k): return re.sub(r'\s+', ' ', re.sub(r'[<>]', '', html.unescape(re.sub(r'<[^>]+>', ' ', i.get('extmetadata', {}).get(k, {}).get('value', ''))))).strip()
        x = {'title': p['title'], 'w': i['width'], 'h': i['height'], 'mime': i['mime'], 'thumb': i.get('thumburl', i['url']), 'page': i['descriptionurl'], 'license': m('LicenseShortName'),
             'license_url': m('LicenseUrl'), 'author': m('Artist')[:60] or 'Unknown', 'what': m('ImageDescription')[:160]}
        x['problem'] = 'licence ' + (x['license'] or 'unknown') if not FREE.match(x['license']) else 'personality rights' if 'personality' in m('Restrictions').lower() \
            else 'not a photo file' if x['mime'] not in ('image/jpeg', 'image/png') else 'too small' if min(x['w'], x['h']) < 500 else ''
        out.append(x)
    return out


def sheet(files, name):
    if not files: return
    os.makedirs(os.path.dirname(name) or '.', exist_ok=True); n = len(files)
    f = ''.join(f'[{k}]scale=300:300:force_original_aspect_ratio=decrease,pad=300:300:-1:-1,setsar=1[v{k}];' for k in range(n)) + ''.join(f'[v{k}]' for k in range(n)) + (f'hstack={n}' if n > 1 else 'null')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *sum((['-i', x] for x in files), []), '-filter_complex', f, '-frames:v', '1', '-update', '1', name])


def find(text):
    good = [x for x in ask(320, generator='search', gsrnamespace=6, gsrlimit=30, gsrsearch=text + ' filetype:bitmap') if not x['problem']][:6]
    files = []
    for k, x in enumerate(good):
        print(f"{k + 1}. {x['title']} | {x['w']}x{x['h']} | {x['license']} | {x['author']}\n   {x['what']}")
        try:
            os.makedirs('results/find', exist_ok=True); open(f'results/find/{k}.jpg', 'wb').write(get(x['thumb'])); files.append(f'results/find/{k}.jpg'); time.sleep(1)
        except Exception as e: print('   no preview:', e)
    sheet(files, 'results/find.jpg'); print(len(good), 'usable photos' + (', previews in results/find.jpg' if files else ''))


def fetch():
    wd = os.environ.get('WORKDIR', '.'); path = os.path.join(wd, 'episode.json'); ep = json.load(open(path, encoding='utf-8')); credits, files = [], []
    os.makedirs(os.path.join(PUBLIC, 'photos'), exist_ok=True)
    for n, card in enumerate(ep['cards']):
        scene = card.get('scene') or {}; ph = scene.get('photo')
        if not ph: continue
        try:
            found = ask(1600, titles=ph['commons'])
            if not found: raise ValueError('no such file on Commons')
            x = found[0]
            if x['problem']: raise ValueError(x['problem'])
            ph['file'] = f'{n}.jpg'; raw = os.path.join(wd, f'photo-{n}'); out = os.path.join(PUBLIC, 'photos', ph['file']); open(raw, 'wb').write(get(x['thumb']))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-vf', "scale='min(1600,iw)':-2", '-map_metadata', '-1', '-frames:v', '1', '-update', '1', '-q:v', '3', out], check=True)
            by = x['license'].upper().startswith('CC BY')
            if by: ph['credit'] = f"{x['author']}, {x['license']}"
            credits.append(f"{ph['caption']}: {x['author']}, {x['license']}{' ' + x['license_url'] if by else ''} {x['page']}"); files.append(out); print('PHOTO', n, 'ok:', x['title'], '|', x['license'], '|', x['author']); time.sleep(2)
        except Exception as e:
            scene.pop('photo'); print(f"PHOTO {n} SKIPPED ({ph.get('commons')}): {e}. The 3D object is shown instead.")
    if credits: ep['youtube']['description'] += '\n\nPhotos (cropped), from Wikimedia Commons:\n' + '\n'.join(credits)
    json.dump(ep, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump({k: ep['youtube'][k] for k in ('title', 'description')}, open(os.path.join(wd, 'post.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sheet(files, os.path.join(wd, 'photos.jpg'))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    find(sys.argv[2]) if sys.argv[1] == 'find' else fetch()
