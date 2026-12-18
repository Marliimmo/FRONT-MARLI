// Prix de l'immobilier par commune, calculés à partir des ventes réelles enregistrées par les notaires
// (DVF, Demandes de valeurs foncières, DGFiP, publiées sur data.gouv.fr sous Licence Ouverte).
// Écrit public/donnees/prix.json, lu par l'outil « Combien vaut mon bien ? » et les pages de prix.
// Lancé chaque mois par .github/workflows/prix-dvf.yml.
//
// Méthode :
// - ventes (nature « Vente ») d'un seul logement, maison ou appartement, avec sa surface habitable ;
//   les dépendances (cave, garage) sont admises, les ventes de plusieurs logements sont écartées ;
// - prix au m² entre 300 et 12 000 € (au-delà : erreurs de saisie ou ventes atypiques) ;
// - statistiques sur les 24 derniers mois disponibles : médiane, 1er et 3e quartiles ;
// - commune avec moins de 8 ventes d'un type : ventes des communes à moins de 10 km (« zone élargie »).

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SORTIE = path.join(ROOT, 'public/donnees/prix.json');
const DEPARTEMENTS = ['25', '70', '39'];
const MIN_VENTES = 8;
const RAYON_KM = 10;
const SOURCE_LOCALE = process.env.DVF_DOSSIER || ''; // pour les tests : fichiers <annee>-<dep>.csv(.gz)

const log = (...a) => console.log(...a);

// ---------- Lecture CSV (guillemets gérés)
function lignesCsv(texte) {
  const lignes = [];
  let champ = '', ligne = [], q = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (q) {
      if (c === '"') {
        if (texte[i + 1] === '"') { champ += '"'; i++; } else q = false;
      } else champ += c;
    } else if (c === '"') q = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n') { ligne.push(champ); lignes.push(ligne); ligne = []; champ = ''; }
    else if (c !== '\r') champ += c;
  }
  if (champ || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  return lignes;
}

async function telecharger(annee, dep) {
  if (SOURCE_LOCALE) {
    for (const f of [`${annee}-${dep}.csv.gz`, `${annee}-${dep}.csv`]) {
      const p = path.join(SOURCE_LOCALE, f);
      if (fs.existsSync(p)) {
        const b = fs.readFileSync(p);
        return f.endsWith('.gz') ? zlib.gunzipSync(b).toString('utf8') : b.toString('utf8');
      }
    }
    return null;
  }
  const url = `https://files.data.gouv.fr/geo-dvf/latest/csv/${annee}/departements/${dep}.csv.gz`;
  for (let essai = 1; essai <= 3; essai++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return zlib.gunzipSync(Buffer.from(await r.arrayBuffer())).toString('utf8');
    } catch (e) {
      log(`  ${url} : ${e.message} (essai ${essai}/3)`);
      await new Promise((res) => setTimeout(res, 5000));
    }
  }
  throw new Error(`Téléchargement impossible : ${url}`);
}

// ---------- Statistiques
const quantile = (tri, q) => {
  if (!tri.length) return null;
  const pos = (tri.length - 1) * q;
  const b = Math.floor(pos);
  return tri[b] + (tri[Math.min(b + 1, tri.length - 1)] - tri[b]) * (pos - b);
};
const arrondi = (x, pas = 10) => (x == null ? null : Math.round(x / pas) * pas);
const stats = (ventes) => {
  const tri = ventes.map((v) => v.m2).sort((a, b) => a - b);
  return { m: arrondi(quantile(tri, 0.5)), b: arrondi(quantile(tri, 0.25)), h: arrondi(quantile(tri, 0.75)), n: tri.length };
};
const distanceKm = (a, b) => {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

async function principal() {
  const anneeCourante = new Date().getUTCFullYear();
  const ventes = [];
  const communes = new Map(); // code -> { nom, cp, lats, lons }
  for (const dep of DEPARTEMENTS) {
    for (let annee = anneeCourante; annee >= anneeCourante - 4; annee--) {
      const texte = await telecharger(annee, dep);
      if (!texte) { log(`${dep} ${annee} : pas de fichier`); continue; }
      const lignes = lignesCsv(texte);
      const entete = lignes.shift();
      const col = Object.fromEntries(entete.map((n, i) => [n, i]));
      const requis = ['id_mutation', 'date_mutation', 'nature_mutation', 'valeur_fonciere', 'code_commune', 'nom_commune', 'type_local', 'surface_reelle_bati', 'nombre_pieces_principales'];
      for (const r of requis) if (!(r in col)) throw new Error(`Colonne absente : ${r}`);
      // regroupement par mutation : une ligne par local
      const mutations = new Map();
      for (const l of lignes) {
        if (l.length < entete.length - 2) continue;
        const id = l[col.id_mutation];
        if (!mutations.has(id)) mutations.set(id, []);
        mutations.get(id).push(l);
      }
      let gardees = 0;
      for (const ls of mutations.values()) {
        const premiere = ls[0];
        if (premiere[col.nature_mutation] !== 'Vente') continue;
        const valeur = parseFloat(premiere[col.valeur_fonciere]);
        if (!(valeur > 0)) continue;
        // un même local peut apparaître sur plusieurs lignes (parcelles) : dédoublonnage
        const logements = new Map();
        let autre = false;
        for (const l of ls) {
          const t = l[col.type_local];
          if (t === 'Maison' || t === 'Appartement') {
            const cle = `${t}|${l[col.surface_reelle_bati]}|${l[col.nombre_pieces_principales]}|${l[col.lot1_numero] || ''}`;
            logements.set(cle, l);
          } else if (t === 'Local industriel. commercial ou assimilé') autre = true;
        }
        if (autre || logements.size !== 1) continue;
        const l = [...logements.values()][0];
        const surface = parseFloat(l[col.surface_reelle_bati]);
        if (!(surface >= 9)) continue;
        const m2 = valeur / surface;
        if (m2 < 300 || m2 > 12000) continue;
        const code = l[col.code_commune];
        const lat = parseFloat(l[col.latitude]), lon = parseFloat(l[col.longitude]);
        if (!communes.has(code)) communes.set(code, { nom: l[col.nom_commune], cp: l[col.code_postal] || '', lats: [], lons: [] });
        const c = communes.get(code);
        if (Number.isFinite(lat) && Number.isFinite(lon)) { c.lats.push(lat); c.lons.push(lon); }
        ventes.push({
          code,
          type: l[col.type_local] === 'Maison' ? 'maison' : 'appartement',
          date: premiere[col.date_mutation],
          m2,
          pieces: parseInt(l[col.nombre_pieces_principales], 10) || 0,
        });
        gardees++;
      }
      log(`${dep} ${annee} : ${mutations.size} mutations, ${gardees} ventes de logement retenues`);
    }
  }
  if (!ventes.length) throw new Error('Aucune vente lue.');

  const fin = ventes.reduce((m, v) => (v.date > m ? v.date : m), '0000');
  const finDate = new Date(`${fin}T00:00:00Z`);
  const debutDate = new Date(finDate);
  debutDate.setUTCMonth(debutDate.getUTCMonth() - 24);
  const limite = debutDate.toISOString().slice(0, 10);
  const recentes = ventes.filter((v) => v.date > limite);
  debutDate.setUTCDate(debutDate.getUTCDate() + 1);
  const debut = debutDate.toISOString().slice(0, 10); // premier jour inclus

  // centre de chaque commune (moyenne des ventes géolocalisées)
  const centres = new Map();
  for (const [code, c] of communes) {
    if (c.lats.length) centres.set(code, { lat: c.lats.reduce((a, b) => a + b, 0) / c.lats.length, lon: c.lons.reduce((a, b) => a + b, 0) / c.lons.length });
  }
  const parCommune = new Map();
  for (const v of recentes) {
    if (!parCommune.has(v.code)) parCommune.set(v.code, []);
    parCommune.get(v.code).push(v);
  }

  const sortie = {};
  for (const [code, c] of communes) {
    const centre = centres.get(code);
    const liste = parCommune.get(code) || [];
    const entree = { nom: c.nom, cp: c.cp };
    if (centre) { entree.lat = +centre.lat.toFixed(4); entree.lon = +centre.lon.toFixed(4); }
    for (const type of ['appartement', 'maison']) {
      let du = liste.filter((v) => v.type === type);
      let elargi = false;
      if (du.length < MIN_VENTES && centre) {
        const voisines = new Set([...centres].filter(([, p]) => distanceKm(centre, p) <= RAYON_KM).map(([k]) => k));
        du = recentes.filter((v) => v.type === type && voisines.has(v.code));
        elargi = true;
      }
      if (du.length < MIN_VENTES) continue;
      const s = stats(du);
      if (elargi) s.elargi = RAYON_KM;
      if (!elargi && type === 'appartement') {
        const pp = {};
        for (const [cle, f] of [['1', (p) => p === 1], ['2', (p) => p === 2], ['3', (p) => p === 3], ['4', (p) => p === 4], ['5+', (p) => p >= 5]]) {
          const sous = du.filter((v) => f(v.pieces));
          if (sous.length >= MIN_VENTES) pp[cle] = stats(sous);
        }
        if (Object.keys(pp).length) s.pieces = pp;
      }
      entree[type] = s;
    }
    // évolution annuelle (toutes années, ventes de la commune seulement)
    const annees = {};
    for (const v of ventes.filter((x) => x.code === code)) {
      const a = v.date.slice(0, 4);
      ((annees[a] ||= {})[v.type] ||= []).push(v);
    }
    const evo = {};
    for (const [a, t] of Object.entries(annees)) {
      for (const [type, l] of Object.entries(t)) if (l.length >= MIN_VENTES) (evo[a] ||= {})[type] = stats(l).m;
    }
    if (Object.keys(evo).length >= 2) entree.annees = evo;
    entree.ventes = liste.length;
    if (entree.appartement || entree.maison) sortie[code] = entree;
  }

  const resultat = {
    maj: new Date().toISOString().slice(0, 10),
    periode: { debut, fin },
    source: 'DVF, Demandes de valeurs foncières (DGFiP), data.gouv.fr, Licence Ouverte',
    communes: sortie,
  };
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  const avant = fs.existsSync(SORTIE) ? JSON.parse(fs.readFileSync(SORTIE, 'utf8')) : null;
  if (avant && JSON.stringify({ ...avant, maj: '' }) === JSON.stringify({ ...resultat, maj: '' })) {
    log('Prix inchangés.');
    return;
  }
  fs.writeFileSync(SORTIE, JSON.stringify(resultat));
  log(`${Object.keys(sortie).length} communes, période ${debut} au ${fin}, ${recentes.length} ventes récentes.`);
}

principal().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
