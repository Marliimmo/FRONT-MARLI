#!/usr/bin/env python3
"""Veille prospects Marli : nouveaux DPE (ADEME, données ouvertes) dans le secteur de l'agence.
Usage : python3 veille.py config.json sortie.json [marche.json] [articles.json]  (pip install duckdb)
Lit aussi les ventes réelles DVF (data.gouv.fr) pour estimer la valeur des biens et alimenter les comparables.
config : {"cps": [...], "jours": 8, "appartements": true, "surfaceMinAppart": 90, "surfaceMinMaison": 0}"""
import csv, gzip, io, json, re, statistics, sys, time, urllib.parse, urllib.request
from datetime import date, timedelta

API = 'https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines'
CHAMPS = ('numero_dpe,date_etablissement_dpe,type_batiment,numero_voie_ban,nom_rue_ban,adresse_ban,code_postal_ban,'
          'nom_commune_ban,surface_habitable_logement,surface_habitable_immeuble,annee_construction,periode_construction,'
          'etiquette_dpe,etiquette_ges,conso_5_usages_par_m2_ep,complement_adresse_logement,nombre_appartement')
DEFAUT = {"cps": ["25000", "25220", "25480", "25870", "25660", "25770", "25720", "25320", "25410", "25640", "25115",
                  "25170", "25620", "25360", "25120", "25500"],
          "jours": 8, "appartements": True, "surfaceMinAppart": 90, "surfaceMinMaison": 0}


UA = {'User-Agent': 'Mozilla/5.0 (compatible; marli-veille/2.0)'}


def ouvrir(url, timeout=40):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)


def lire(cp, depuis, types):
    url = API + '?' + urllib.parse.urlencode({'size': 500, 'select': CHAMPS, 'sort': '-date_etablissement_dpe',
                                              'code_postal_ban_eq': cp, 'date_etablissement_dpe_gte': depuis})
    out = []
    while url:
        for essai in range(3):
            try:
                d = json.load(ouvrir(url)); break
            except Exception:
                if essai == 2: raise
                time.sleep(3)
        out += [r for r in d.get('results', []) if r.get('type_batiment') in types]
        url = d.get('next')
    return out


def noter(r, aujourd):
    t = r.get('type_batiment') or ''
    s = r.get('surface_habitable_logement') or r.get('surface_habitable_immeuble') or 0
    per = r.get('periode_construction') or ''
    an = r.get('annee_construction')
    et = (r.get('etiquette_dpe') or '').upper()
    score, why = 30, []
    na = r.get('nombre_appartement') or 0
    if t == 'maison': score += 10
    if t == 'immeuble':
        if na and na <= 4: score += 10; why.append(f'Petit immeuble de {na} logement' + ('s' if na > 1 else '') + ', monopropriété possible')
        else: score -= 30; why.append('DPE collectif, probablement une copropriété')
    if s >= 200: score += 20; why.append('Plus de 200 m²')
    elif s >= 130: score += 12; why.append('Plus de 130 m²')
    elif s >= 100: score += 6
    if per == 'avant 1948' or (an and an < 1948): score += 15; why.append('Bâti ancien de caractère')
    elif per == '1948-1974': score += 5
    if t == 'appartement':
        if et == 'G': score += 15; why.append('Classé G : interdit à la location, bailleur incité à vendre')
        elif et == 'F': score += 10; why.append('Classé F : interdit à la location en 2028')
    elif et in ('F', 'G'): score += 15; why.append(f'Classé {et} : audit énergétique obligatoire à la vente')
    elif et == 'E': score += 8; why.append('Classé E : audit énergétique obligatoire à la vente')
    try:
        age = (aujourd - date.fromisoformat(r['date_etablissement_dpe'])).days
        if age <= 7: score += 10; why.append('DPE de moins de 7 jours')
    except Exception:
        pass
    score = max(0, min(score, 100))
    if t == 'immeuble' and not (na and na <= 4):
        app = 'Signal faible : DPE collectif de copropriété. À ignorer sauf immeuble connu en monopropriété'
    elif t == 'appartement' and et in ('F', 'G'):
        app = 'Courrier « classement énergétique » au propriétaire bailleur, à l\'adresse du logement'
    elif t == 'immeuble':
        app = 'Courrier « DPE récent » au propriétaire, puis repérage sur place'
    elif et in ('E', 'F', 'G'):
        app = 'Courrier « classement énergétique », puis boîtage de la rue sous 10 jours'
    else:
        app = 'Courrier « DPE récent » avec estimation offerte, puis boîtage de la rue'
    return score, why, app


def dvf(cps):
    """Ventes DVF des deux dernières années disponibles, pour les codes postaux suivis."""
    an = date.today().year
    deps = sorted({str(cp)[:2] for cp in cps})
    lignes, annees = [], []
    for y in (an, an - 1, an - 2, an - 3):
        if len(annees) == 2: break
        ok = False
        for dep in deps:
            try:
                raw = ouvrir(f'https://files.data.gouv.fr/geo-dvf/latest/csv/{y}/departements/{dep}.csv.gz', 120).read()
            except Exception:
                continue
            ok = True
            lignes += list(csv.DictReader(io.StringIO(gzip.decompress(raw).decode('utf-8'))))
        if ok: annees.append(y)
    mut = {}
    for r in lignes:
        if r['nature_mutation'] != 'Vente' or r['code_postal'] not in cps: continue
        mut.setdefault(r['id_mutation'], []).append(r)
    ventes = []
    for rows in mut.values():
        loc = [r for r in rows if r['type_local'] in ('Maison', 'Appartement')]
        if len(loc) != 1: continue
        r = loc[0]
        try:
            p, sb = float(r['valeur_fonciere']), float(r['surface_reelle_bati'] or 0)
        except ValueError:
            continue
        if sb < 15 or p < 10000: continue
        pm = p / sb
        if not 300 <= pm <= 15000: continue
        adr = ' '.join(x for x in [r['adresse_numero'], r['adresse_suffixe'], (r['adresse_nom_voie'] or '').title()] if x).strip()
        ventes.append({'d': r['date_mutation'], 'adr': adr, 'cp': r['code_postal'], 'com': r['nom_commune'], 't': r['type_local'],
                       's': round(sb), 'p': round(p), 'pm2': round(pm)})
    return ventes, annees


def stats(v):
    pm = sorted(x['pm2'] for x in v)
    if not pm: return None
    q = statistics.quantiles(pm, n=4) if len(pm) >= 4 else [pm[0], statistics.median(pm), pm[-1]]
    return {'med': round(statistics.median(pm)), 'q1': round(q[0]), 'q3': round(q[2]), 'n': len(pm)}


def marche(cps, ventes, annees):
    docs = {}
    for cp in cps:
        v = [x for x in ventes if x['cp'] == cp]
        if not v: continue
        d = {'cp': cp, 'maj': date.today().isoformat(), 'annees': annees, 'stats': {}, 'communes': {}}
        for t in ('Maison', 'Appartement'):
            st = stats([x for x in v if x['t'] == t])
            if st: d['stats'][t] = st
        for com in sorted({x['com'] for x in v}):
            c = {}
            for t in ('Maison', 'Appartement'):
                st = stats([x for x in v if x['com'] == com and x['t'] == t])
                if st and st['n'] >= 3: c[t] = st
            if c: d['communes'][com] = c
        rec = sorted(v, key=lambda x: x['d'], reverse=True)
        d['ventes'] = [x for x in rec if x['t'] == 'Maison'][:20] + [x for x in rec if x['t'] == 'Appartement'][:10]
        docs[cp] = d
    return docs


def estimer(p, docs):
    if p['type'] == 'immeuble': return None
    t = 'Appartement' if p['type'] == 'appartement' else 'Maison'
    d = docs.get(p['cp'])
    if not d or not p.get('surface'): return None
    st = (d['communes'].get(p['commune'], {}) or {}).get(t)
    if not st or st['n'] < 5:
        for k, c in d['communes'].items():
            if k.lower() == (p['commune'] or '').lower() and c.get(t, {}).get('n', 0) >= 5: st = c[t]
    if not st or st['n'] < 5: st = d['stats'].get(t)
    if not st: return None
    return {'pm2': st['med'], 'valeurEst': round(p['surface'] * st['med'], -3), 'basse': round(p['surface'] * st['med'] * 0.9, -3), 'haute': round(p['surface'] * st['med'] * 1.1, -3)}


# ---------- Sociétés propriétaires (fichiers DGFiP des locaux des personnes morales) ----------
PM_URL = 'https://static.data.gouv.fr/resources/fichiers-des-locaux-et-des-parcelles-des-personnes-morales-version-unifiee/20261117-165458/locaux-personnes-morales-latest.parquet'
PM_API = 'https://www.data.gouv.fr/api/1/datasets/6900772ca5c4fa6c5687b3bd/'
VIDES = {'de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'a', 'au', 'aux', 'en', 'sur', 'sous'}
NATURES = {'rue', 'r', 'avenue', 'av', 'ave', 'boulevard', 'bd', 'chemin', 'ch', 'che', 'impasse', 'imp', 'place', 'pl',
           'route', 'rte', 'allee', 'all', 'faubourg', 'fg', 'square', 'sq', 'quai', 'qu', 'cours', 'crs', 'passage', 'pas',
           'sentier', 'sen', 'lotissement', 'lot', 'residence', 'res', 'hameau', 'ham', 'grande', 'gr', 'promenade', 'prom',
           'montee', 'mte', 'rond', 'point', 'rpt', 'cite', 'cte', 'voie', 'vc', 'traverse', 'tra', 'ruelle', 'rle', 'clos'}


def sans_acc(s):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD', str(s or '')) if unicodedata.category(c) != 'Mn').lower()


def cle_voie(nom):
    m = [w for w in re.sub(r"[^a-z0-9]+", ' ', sans_acc(nom)).split() if w not in VIDES and w not in NATURES]
    m = [{'st': 'saint', 'ste': 'sainte', 'gal': 'general', 'mal': 'marechal', 'pdt': 'president'}.get(w, w) for w in m]
    return ' '.join(m)


def cle_commune(c):
    return re.sub(r'[^a-z]+', '', sans_acc(c)).replace('saint', 'st')


def telecharger(url, dest, essais=6):
    import os
    for i in range(essais):
        try:
            deb = os.path.getsize(dest) if os.path.exists(dest) else 0
            h = dict(UA)
            if deb: h['Range'] = f'bytes={deb}-'
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=120) as r, open(dest, 'ab' if deb else 'wb') as f:
                if deb and r.status != 206: f.truncate(0)
                while True:
                    b = r.read(1 << 20)
                    if not b: break
                    f.write(b)
            return dest
        except Exception:
            time.sleep(4)
    raise RuntimeError('téléchargement impossible : ' + url)


def societes(res, dep='25'):
    """Rattache aux prospects les sociétés propriétaires connues des impôts (SCI, SARL, etc.)."""
    import duckdb
    url = PM_URL
    try:
        d = json.load(ouvrir(PM_API))
        url = next(r['url'] for r in d['resources'] if r['title'].startswith('locaux_personnes_morales_latest'))
    except Exception:
        pass
    f = telecharger(url, '/tmp/locaux_pm.parquet')
    rows = duckdb.connect().execute(
        "select nom_commune, numero_voirie, nom_voie, denomination, forme_juridique_abregee, numero_siren, code_droit_libelle "
        "from read_parquet(?) where departement = ? and groupe_personne_libelle in ('personnes morales non remarquables','associés') "
        "and numero_siren is not null", [f, dep]).fetchall()
    idx = {}
    for com, num, voie, den, forme, siren, droit in rows:
        if re.search(r'syndic|gérant|gerant', droit or '', re.I): continue
        try: n = int(re.sub(r'\D', '', num or '') or 0)
        except ValueError: n = 0
        if not n or re.search(r'IMMEUBLE|RESIDENCE|SYNDICAT|ENEDIS|GRDF|SNCF|CREDIT|BANQUE|BANCAIRE|LEASE|LEASING|BAIL|ASSURANCE|MUTUELLE', (den or '').upper()): continue
        k = (cle_commune(com), n, cle_voie(voie))
        e = idx.setdefault(k, {})
        if siren not in e: e[siren] = {'denomination': (den or '').strip(), 'forme': forme or '', 'siren': siren, 'droit': droit or '', 'locaux': 0}
        e[siren]['locaux'] += 1
    vus, echecs = {}, [0]
    for p in res.values():
        m = re.match(r'\s*(\d+)\s*(?:bis|ter|[a-d])?\b\s*(.*)', p.get('adresse') or '', re.I)
        if not m: continue
        k = (cle_commune(p.get('commune')), int(m.group(1)), cle_voie(m.group(2)))
        soc = sorted(idx.get(k, {}).values(), key=lambda x: -x['locaux'])
        if not soc: continue
        out = []
        for s in soc[:3]:
            info = vus.get(s['siren'])
            if info is None:
                info = {}
                for essai in range(2 if echecs[0] < 6 else 0):
                    try:
                        r = json.load(ouvrir('https://recherche-entreprises.api.gouv.fr/search?per_page=1&q=' + s['siren'], 15))
                        echecs[0] = 0
                        e = next((x for x in r.get('results', []) if x.get('siren') == s['siren']), None)
                        if e:
                            dg = [x for x in e.get('dirigeants', []) if x.get('type_dirigeant') == 'personne physique']
                            gm = [x for x in e.get('dirigeants', []) if x.get('type_dirigeant') != 'personne physique']
                            info = {'nom': e.get('nom_complet') or '', 'actif': e.get('etat_administratif') == 'A',
                                    'siege': (e.get('siege') or {}).get('adresse') or '',
                                    'dirigeants': [{'nom': ' '.join(w.capitalize() for w in ((x.get('prenoms') or '').split()[:1] + [x.get('nom') or ''])), 'qualite': x.get('qualite') or ''} for x in dg[:3]]
                                                  + [{'nom': x.get('denomination') or '', 'qualite': x.get('qualite') or ''} for x in gm[:2]]}
                        break
                    except Exception:
                        echecs[0] += 1; time.sleep(2)
                time.sleep(0.25)
                vus[s['siren']] = info
            out.append({**s, **info})
        p['societes'] = out
        s0 = out[0]
        if len(out) == 1:
            p['score'] = min(100, p['score'] + 5)
            den = s0.get('nom') or s0['denomination']
            p['raisons'].insert(0, 'Propriétaire : ' + (den if re.match(r'(?i)(sci|sas|sarl|scpi|sc|soci)\b', den) or not s0.get('forme') else s0['forme'] + ' ' + den))
            g = next((d['nom'] for d in s0.get('dirigeants', []) if 'rant' in d.get('qualite', '').lower()), None) or (s0.get('dirigeants') or [{}])[0].get('nom')
            p['approche'] = ((f"Courrier nominatif à la société, à son siège ({s0['siege']})" if s0.get('siege') else "Courrier nominatif à la société, à l'adresse de son siège (voir sa fiche publique)") + (f", à l'attention de {g}" if g else '')
                             + ". Entre professionnels, un courriel ou un appel portant sur le bien reste possible si vous trouvez ses coordonnées professionnelles.")
    return sum(1 for p in res.values() if p.get('societes'))


# ---------- Articles du site ----------
SITE = 'https://marli-immobilier.com'


def articles():
    xml = ouvrir(SITE + '/sitemap.xml').read().decode('utf-8', 'replace')
    urls = re.findall(r'<loc>([^<]*/articles/[^<]+\.html)</loc>', xml)
    out = []
    for u in urls:
        try:
            h = ouvrir(u).read().decode('utf-8', 'replace')
        except Exception:
            continue
        g = lambda pat: (re.search(pat, h, re.S | re.I) or [None, ''])[1]
        import html as H
        t = H.unescape(g(r'<title>(.*?)</title>')).split(' | ')[0].strip()
        out.append({'id': u.rsplit('/', 1)[1][:-5], 'url': u, 'titre': t,
                    'resume': H.unescape(g(r'<meta name="description" content="([^"]*)"')),
                    'image': H.unescape(g(r'<meta property="og:image" content="([^"]*)"')),
                    'date': g(r'"datePublished"\s*:\s*"([0-9-]{10})') or g(r'<time[^>]*datetime="([0-9-]{10})')})
        time.sleep(0.2)
    return out


def main():
    cfg = dict(DEFAUT)
    try:
        cfg.update({k: v for k, v in json.load(open(sys.argv[1])).items() if v not in (None, '', [])})
    except Exception:
        pass
    aujourd = date.today()
    depuis = (aujourd - timedelta(days=int(cfg['jours']))).isoformat()
    types = ['maison', 'immeuble'] + (['appartement'] if cfg.get('appartements') else [])
    res = {}
    for cp in cfg['cps']:
        for r in lire(str(cp).strip(), depuis, types):
            t = r.get('type_batiment')
            s = r.get('surface_habitable_logement') or r.get('surface_habitable_immeuble') or 0
            if t == 'appartement' and s < float(cfg.get('surfaceMinAppart') or 0): continue
            if t == 'maison' and s < float(cfg.get('surfaceMinMaison') or 0): continue
            n = r.get('numero_dpe')
            if not n: continue
            score, why, app = noter(r, aujourd)
            rue = ' '.join(x for x in [str(r.get('numero_voie_ban') or ''), r.get('nom_rue_ban') or ''] if x).strip()
            adr = r.get('adresse_ban') or ''
            res[n] = {'kind': 'veille', 'dpeId': n, 'date': r.get('date_etablissement_dpe'), 'type': t,
                      'adresse': rue or adr, 'complement': '' if re.search(r'LogZone|N/A|^\d+$', r.get('complement_adresse_logement') or '') else (r.get('complement_adresse_logement') or ''),
                      'cp': r.get('code_postal_ban') or '', 'commune': r.get('nom_commune_ban') or '',
                      'surface': round(s) if s else '', 'annee': r.get('annee_construction') or r.get('periode_construction') or '',
                      'dpe': r.get('etiquette_dpe') or '', 'ges': r.get('etiquette_ges') or '',
                      'conso': r.get('conso_5_usages_par_m2_ep') or '', 'score': score, 'raisons': why, 'approche': app,
                      'statut': 'nouveau', 'ajoute': aujourd.isoformat()}
    try:
        ventes, annees = dvf([str(c).strip() for c in cfg['cps']])
        docs = marche([str(c).strip() for c in cfg['cps']], ventes, annees)
    except Exception as ex:
        print('DVF indisponible :', ex); docs = {}
    for p in res.values():
        est = estimer(p, docs)
        if not est: continue
        p.update(est)
        if est['valeurEst'] >= 350000:
            p['score'] = min(100, p['score'] + 10); p['raisons'].append(f"Valeur estimée d'environ {est['valeurEst']:,} €".replace(',', ' '))
    try:
        print(societes(res), 'prospects rattachés à une société propriétaire')
    except Exception as ex:
        print('Sociétés propriétaires indisponibles :', ex)
    if len(sys.argv) > 3:
        json.dump(list(docs.values()), open(sys.argv[3], 'w'), ensure_ascii=False)
    if len(sys.argv) > 4:
        try:
            arts = articles(); json.dump(arts, open(sys.argv[4], 'w'), ensure_ascii=False); print(len(arts), 'articles du site')
        except Exception as ex:
            print('Articles du site indisponibles :', ex)
    out = sorted(res.values(), key=lambda x: -x['score'])
    json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
    print(len(out), 'prospects ;', sum(1 for x in out if x['score'] >= 60), 'à fort potentiel (score 60 et plus)')


if __name__ == '__main__':
    main()
