#!/usr/bin/env python3
"""Lit les annonces de marli-immobilier.com et produit la liste des biens pour Marli Bureau.
Usage : python3 site.py sortie.json"""
import html as H, json, re, sys, time, urllib.request, hashlib
SITE = 'https://marli-immobilier.com'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; marli-bureau/1.0)'}
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read().decode('utf-8', 'replace')
        except Exception:
            if i == 2: raise
            time.sleep(3)
def txt(s): return H.unescape(re.sub(r'<[^>]+>', '', s or '')).strip()
def bien(ref):
    h = get(f'{SITE}/biens/{ref}/')
    ld = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', h, re.S).group(1))
    if isinstance(ld, list): ld = next(x for x in ld if x.get('@type') == 'RealEstateListing')
    statut = txt((re.search(r'class="statut"[^>]*>(.*?)<', h, re.S) or [0, ''])[1]) or 'Disponible'
    ul = re.search(r'<ul class="carac">(.*?)</ul>', h, re.S)
    carac = [txt(x) for x in re.findall(r'<li[^>]*>(.*?)</li>', ul.group(1), re.S)] if ul else []
    hi = re.search(r"<h2>L.histoire du lieu</h2>(.*?)(?:<h2|<div class=\"cta|<footer)", h, re.S)
    hist = '\n'.join(t for t in (txt(x) for x in re.split(r'</p>|<br\s*/?>', hi.group(1))) if t) if hi else ''
    photos = []
    for u in re.findall(r'https://res\.cloudinary\.com/[^"\' )<>]+', h):
        u = re.sub(r'/upload/[^/]*,[^/]*/', '/upload/f_auto,q_auto,c_limit,w_1200/', u)
        if '/upload/f_auto' not in u: u = u.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1200/')
        if u.split('/')[-1] not in [p.split('/')[-1] for p in photos]: photos.append(u)
    prix = (ld.get('offers') or {}).get('price')
    d = {'ref': ref, 'titre': H.unescape(ld.get('name') or ''), 'lieu': ((ld.get('address') or {}).get('addressLocality') or ''),
         'prix': prix, 'statut': statut, 'carac': carac, 'histoire': hist, 'photos': photos, 'url': f'{SITE}/bien/{ref}'}
    d['h'] = hashlib.md5(json.dumps(d, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
    return d
def main():
    sm = get(SITE + '/sitemap.xml')
    refs = sorted(set(re.findall(r'/bien/([A-Za-z0-9]+)</loc>', sm)))
    out = []
    for r in refs:
        try: out.append(bien(r))
        except Exception as e: print('échec', r, e)
        time.sleep(0.2)
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False)
    print(len(out), 'biens lus sur le site')
if __name__ == '__main__': main()
