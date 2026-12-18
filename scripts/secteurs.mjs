// Pages de référencement local : une page par secteur (Besançon, Maîche et Haut-Doubs, Doubs,
// Haute-Saône, Jura), en HTML statique lisible par tous les moteurs et les assistants IA.
// Régénérées chaque heure avec les biens du moment (publish-articles.mjs).

const SITE = 'https://marli-immobilier.com';
const TEL = '06 88 74 06 21';
const TEL_LIEN = 'tel:+33688740621';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PRIX = (n) => (Number(n) ? `${Number(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} €` : 'Prix sur demande');
const photoUrl = (u, w) => (u && u.includes('res.cloudinary.com') && !/\/upload\/[^/]*w_/.test(u) ? u.replace('/upload/', `/upload/f_auto,q_auto,c_fill,g_auto,w_${w},h_${Math.round(w * 1.25)}/`) : u);
const premierePhoto = (m) => {
  const k = Object.keys(m || {}).filter((x) => /^image_galerie_\d+$/.test(x) && m[x]?.url)
    .sort((a, b) => parseInt(a.split('_').pop(), 10) - parseInt(b.split('_').pop(), 10))[0];
  return k ? m[k].url : '';
};
const caracts = (c) => String(c || '').split('#').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const lieuPropre = (l) => String(l || '').replace(/\s+/g, ' ').replace(/\b(\d{2})(\d{3})\d*\b/, '$1$2').trim();
const cp = (l) => (String(l || '').match(/\b(\d{2})\d{3}/) || [])[0] || '';
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const GRAND_BESANCON = /besancon|geneuille|chalezeule|ecole.valentin|miserey|pirey|serre.les.sapins|franois|thise|chemaudin|saint.vit|pouilley|devecey|mamirolle|montfaucon|morre|beure|avanne|dannemarie|marchaux|novillars|roche.lez|chatillon.le.duc|auxon|vaire|deluz|fontain|larnod|busy|boussieres|torpes|grandfontaine|velotte/;
const HAUT_DOUBS_CP = ['25120', '25140', '25210', '25500', '25300', '25130', '25560', '25240', '25160', '25370', '25650', '25390', '25190', '25470', '25330'];
const HAUT_DOUBS = /maiche|morteau|pontarlier|charquemont|russey|damprichard|villers.le.lac|frasne|mouthe|malbuisson|montbenoit|gilley|orchamps|saint.hippolyte|trevillers|frambouhans|belleherbe|goumois/;
const HAUTE_SAONE = /gray|vesoul|luxeuil|lure|hericourt|champlitte|marnay|rioz|gy\b|pesmes|villersexel/;
const JURA = /lons.le.saunier|dole|poligny|arbois|champagnole|saint.claude|salins|morez|orgelet/;

const estDoubs = (b) => cp(b.localisation).startsWith('25') || GRAND_BESANCON.test(norm(b.localisation)) || HAUT_DOUBS.test(norm(b.localisation));

export const SECTEURS = [
  {
    slug: 'besancon',
    court: 'Besançon',
    nom: 'Besançon et le Grand Besançon',
    title: 'Immobilier à Besançon : appartements et maisons à vendre | Marli Immobilier',
    description: 'Appartements et maisons à vendre à Besançon et dans le Grand Besançon. Marli Immobilier, agence immobilière indépendante rue Henri Weil : estimation offerte, vente et recherche sur mesure.',
    h1: 'Immobilier à Besançon et dans le Grand Besançon',
    accroche: 'Acheter ou vendre à Besançon avec une agence qui raconte l’histoire de chaque lieu.',
    image: `${SITE}/immobilier/besancon.jpg`,
    filtre: (b) => GRAND_BESANCON.test(norm(b.localisation)),
    texte: [
      'Besançon se vit quartier par quartier. La Boucle et ses immeubles de pierre aux plafonds hauts, Battant de l’autre côté du Doubs, les Chaprais et leurs maisons de ville, la Butte, Saint-Claude, Montrapon, les Vaîtes ou Palente : chacun a son rythme, ses écoles, ses commerces et ses prix.',
      'Autour de la ville, le Grand Besançon offre plus d’espace et souvent un jardin, à quelques minutes du centre : Geneuille, École-Valentin, Pirey, Serre-les-Sapins, Thise, Chalezeule et bien d’autres communes.',
      'Installée rue Henri Weil, Marli Immobilier accompagne la vente et l’achat d’appartements, de maisons et de biens de caractère à Besançon et alentour. Chaque bien est présenté par son histoire et photographié avec soin. Une seule interlocutrice, Néné Mar, vous suit de l’estimation à la signature chez le notaire.',
    ],
    faq: [
      ['Combien coûte l’estimation de mon bien à Besançon ?', 'Elle est offerte et sans engagement. Néné Mar se déplace, visite le bien et vous remet une estimation argumentée, fondée sur les ventes récentes du quartier.'],
      ['Quel quartier choisir pour acheter à Besançon ?', 'Tout dépend de votre façon de vivre : la Boucle et Battant pour le centre historique à pied, les Chaprais et Saint-Claude pour les maisons de ville et les écoles, la périphérie du Grand Besançon pour l’espace et le jardin. Nous en parlons avec vous avant les visites.'],
      ['Peut-on réserver une visite en ligne ?', 'Oui. Sur la page de chaque bien, choisissez un créneau libre et décrivez votre projet. Néné Mar confirme la visite par e-mail.'],
      ['Intervenez-vous hors de Besançon ?', 'Oui : dans tout le Doubs et le Haut-Doubs, en Haute-Saône et dans le Jura jusqu’à Lons-le-Saunier.'],
    ],
  },
  {
    slug: 'maiche-haut-doubs',
    court: 'Maîche et Haut-Doubs',
    nom: 'Maîche et le Haut-Doubs',
    title: 'Immobilier à Maîche et dans le Haut-Doubs : biens à vendre | Marli Immobilier',
    description: 'Appartements, maisons et biens de caractère à vendre à Maîche et dans le Haut-Doubs, près de la frontière suisse. Marli Immobilier : estimation offerte, visites en ligne, vente sur mesure.',
    h1: 'Immobilier à Maîche et dans le Haut-Doubs',
    accroche: 'Sur le plateau, à quelques kilomètres de la Suisse, des lieux qui ont une histoire.',
    filtre: (b) => HAUT_DOUBS_CP.includes(cp(b.localisation)) || HAUT_DOUBS.test(norm(b.localisation)),
    texte: [
      'Sur le plateau de Maîche, à quelques kilomètres de la frontière suisse, l’immobilier a un caractère bien à lui : demeures anciennes du centre-bourg, appartements aménagés dans des bâtisses chargées d’histoire, maisons comtoises et fermes rénovées entourées de pâturages.',
      'Le Haut-Doubs attire des familles et de nombreux travailleurs frontaliers qui rejoignent chaque jour la Suisse voisine. Maîche, Charquemont, Damprichard, Le Russey, Morteau ou Pontarlier offrent commerces, écoles et nature, à distance raisonnable de l’emploi.',
      'Marli Immobilier connaît bien Maîche : l’agence y a déjà accompagné de nombreuses ventes, de l’appartement de centre-bourg aux dépendances du château Montalembert. Néné Mar organise les visites selon vos horaires, y compris le samedi, et suit chaque dossier jusqu’à la signature.',
    ],
    faq: [
      ['Accompagnez-vous les acquéreurs qui travaillent en Suisse ?', 'Oui. Beaucoup de nos acquéreurs du Haut-Doubs sont frontaliers. Les visites s’organisent selon vos horaires, et vous pouvez réserver un créneau en ligne depuis la page de chaque bien.'],
      ['Combien vaut mon bien à Maîche ?', 'Chaque bien est différent. Néné Mar vous propose une estimation offerte et sans engagement, fondée sur les ventes récentes du plateau et sur ce qui fait la valeur de votre bien.'],
      ['Vendez-vous aussi des locaux commerciaux et des immeubles ?', 'Oui : murs commerciaux, immeubles de rapport et programmes, en plus des maisons et des appartements.'],
    ],
  },
  {
    slug: 'doubs',
    court: 'Doubs',
    nom: 'le Doubs',
    title: 'Immobilier dans le Doubs : maisons et appartements à vendre | Marli Immobilier',
    description: 'Biens immobiliers à vendre dans le Doubs : Besançon, Grand Besançon, Maîche et Haut-Doubs. Marli Immobilier, agence indépendante à Besançon. Estimation offerte.',
    h1: 'Immobilier dans le Doubs',
    accroche: 'De la Boucle de Besançon au plateau de Maîche, un même soin pour chaque histoire.',
    filtre: estDoubs,
    texte: [
      'Le Doubs réunit des paysages et des marchés immobiliers très différents : Besançon et son centre historique, les communes du Grand Besançon et leurs maisons avec jardin, la vallée du Doubs, puis le Haut-Doubs et ses villes proches de la Suisse.',
      'Marli Immobilier, agence indépendante installée à Besançon, accompagne vendeurs et acquéreurs dans tout le département. Chaque bien est raconté, photographié avec soin et présenté aux acquéreurs qui lui correspondent, y compris ceux qui ont déposé un avis de recherche auprès de l’agence.',
    ],
    faq: [
      ['Où intervient Marli Immobilier dans le Doubs ?', 'À Besançon et dans le Grand Besançon, dans la vallée du Doubs, à Maîche et dans tout le Haut-Doubs.'],
      ['Comment vendre mon bien avec Marli Immobilier ?', 'Tout commence par une estimation offerte. Viennent ensuite la mise en valeur du bien (photos, récit, diffusion), les visites, la négociation et l’accompagnement jusqu’à la signature.'],
    ],
  },
  {
    slug: 'haute-saone',
    court: 'Haute-Saône',
    nom: 'la Haute-Saône',
    title: 'Immobilier en Haute-Saône : Gray, Vesoul et alentours | Marli Immobilier',
    description: 'Biens immobiliers à vendre en Haute-Saône, à Gray, Vesoul et dans le Val de Saône. Marli Immobilier, agence indépendante à Besançon : estimation offerte et vente sur mesure.',
    h1: 'Immobilier en Haute-Saône',
    accroche: 'Gray, Vesoul et le Val de Saône : de l’espace, du caractère, des prix souvent plus doux.',
    filtre: (b) => cp(b.localisation).startsWith('70') || HAUTE_SAONE.test(norm(b.localisation)),
    texte: [
      'À moins d’une heure de Besançon, la Haute-Saône offre de l’espace et des prix souvent plus accessibles : maisons de bourg, corps de ferme, immeubles anciens à rénover et appartements de centre-ville à Gray ou à Vesoul.',
      'Marli Immobilier y a notamment accompagné la vente d’un ensemble d’appartements à Gray, présentés un à un comme les chapitres d’une même histoire. Investisseurs, primo-accédants ou familles : Néné Mar vous aide à estimer, vendre ou trouver le bien qui vous correspond.',
    ],
    faq: [
      ['Intervenez-vous partout en Haute-Saône ?', 'Principalement à Gray, à Vesoul et dans les communes proches de Besançon. Pour un bien plus éloigné, appelez Néné Mar : nous trouverons la meilleure solution.'],
      ['Investir dans un immeuble de rapport en Haute-Saône, c’est possible ?', 'Oui. L’agence a déjà vendu des immeubles et des lots d’appartements à Gray. Décrivez votre projet dans un avis de recherche pour être prévenu en priorité.'],
    ],
  },
  {
    slug: 'jura',
    court: 'Jura',
    nom: 'le Jura',
    title: 'Immobilier dans le Jura, jusqu’à Lons-le-Saunier | Marli Immobilier',
    description: 'Vendre ou acheter dans le Jura, de Dole à Lons-le-Saunier, avec Marli Immobilier, agence indépendante à Besançon. Estimation offerte, avis de recherche, vente sur mesure.',
    h1: 'Immobilier dans le Jura',
    accroche: 'De Dole à Lons-le-Saunier, en passant par le vignoble : vendre ou acheter avec Marli.',
    filtre: (b) => cp(b.localisation).startsWith('39') || JURA.test(norm(b.localisation)),
    texte: [
      'Dole et son centre ancien, le vignoble d’Arbois et de Poligny, Lons-le-Saunier et ses alentours : le Jura séduit par sa qualité de vie et ses maisons de caractère, à une distance raisonnable de Besançon.',
      'Marli Immobilier accompagne vendeurs et acquéreurs dans le Jura jusqu’à Lons-le-Saunier. Vous vendez ? L’estimation est offerte. Vous cherchez ? Déposez un avis de recherche : Néné Mar vous prévient dès qu’un bien correspond, parfois avant sa mise en vente.',
    ],
    faq: [
      ['Jusqu’où intervenez-vous dans le Jura ?', 'Jusqu’à Lons-le-Saunier, en passant par Dole, Arbois et Poligny.'],
      ['Aucun bien ne correspond à ma recherche, que faire ?', 'Déposez un avis de recherche : il est présenté aux propriétaires qui pensent à vendre, et vous êtes prévenu en priorité.'],
    ],
  },
];

// ---------- Avis clients (validés dans le dashboard)
let AVIS = [];
export const definirAvis = (liste) => {
  AVIS = (liste || [])
    .filter((a) => a && a.description && Number(a.stars) >= 4)
    .sort((a, b) => Number(b.stars) - Number(a.stars) || String(b.description).length - String(a.description).length);
};
const etoiles = (n) => '★'.repeat(Math.round(Number(n) || 0)) + '☆'.repeat(5 - Math.round(Number(n) || 0));
const blocAvis = (titre = 'Ils nous ont fait confiance') => (AVIS.length ? `<section>
    <div class="lecture">
      <span class="etiquette">Avis clients</span>
      <h2>${esc(titre)}</h2>
      <div class="avis">
        ${AVIS.slice(0, 4).map((a) => `<figure>
          <div class="etoiles" aria-label="${Number(a.stars)} sur 5">${etoiles(a.stars)}</div>
          <blockquote>${esc(String(a.description).trim())}</blockquote>
          <figcaption>${esc(a.pseudo)}</figcaption>
        </figure>`).join('\n        ')}
      </div>
    </div>
  </section>` : '');

// ---------- Gabarit
const STYLE = `<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #1E1E1E; color: #CFCFCF; font-family: 'Montserrat', 'Helvetica Neue', Arial, sans-serif; font-weight: 300; line-height: 1.7; }
  a { color: #fff; }
  .etiquette { font-family: 'Jost', 'Helvetica Neue', Arial, sans-serif; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; color: #A8A8A8; }
  header { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 16px 6%; background: #000; }
  header .marque { display: flex; align-items: center; gap: 12px; text-decoration: none; color: #fff; font-family: 'Jost', sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; line-height: 1.3; }
  header .marque img { height: 34px; }
  header nav { display: flex; flex-wrap: wrap; gap: 6px 22px; }
  header nav a { font-family: 'Jost', sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; text-decoration: none; }
  .hero { position: relative; min-height: 62vh; display: flex; align-items: flex-end; padding: 0 6% 56px; overflow: hidden; }
  .hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) brightness(0.55); }
  .hero .texte { position: relative; max-width: 820px; }
  h1 { margin: 12px 0; color: #fff; font-weight: 300; font-size: clamp(32px, 5vw, 60px); line-height: 1.1; }
  .hero p { margin: 0; color: #fff; font-size: clamp(17px, 1.6vw, 21px); }
  section { padding: 72px 6%; }
  .lecture { max-width: 760px; margin: 0 auto; font-size: 18px; }
  h2 { margin: 0 0 28px; color: #fff; font-weight: 300; font-size: clamp(26px, 3vw, 38px); line-height: 1.2; }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 28px; }
  .carte { text-decoration: none; color: #CFCFCF; display: block; }
  .carte .photo { aspect-ratio: 4 / 5; background: #2A2A2A; overflow: hidden; }
  .carte img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s ease; }
  .carte:hover img { transform: scale(1.03); }
  .carte h3 { margin: 14px 0 2px; color: #fff; font-weight: 400; font-size: 20px; }
  .carte .lieu { font-size: 14px; color: #A8A8A8; }
  .carte .prix { margin-top: 4px; color: #fff; }
  .badge { display: inline-block; margin-top: 6px; padding: 2px 10px; border: 1px solid #C9824F; color: #C9824F; font-family: 'Jost', sans-serif; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; }
  .vendus img { filter: grayscale(1); }
  .boutons { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 28px; }
  .bouton { display: inline-flex; align-items: center; min-height: 52px; padding: 0 32px; border: 1px solid #fff; text-decoration: none; font-family: 'Jost', sans-serif; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; }
  .bouton.plein { background: #fff; color: #000; }
  .vide { max-width: 760px; }
  details { border-bottom: 1px solid #3A3A3A; padding: 18px 0; max-width: 860px; }
  summary { cursor: pointer; color: #fff; font-size: 18px; }
  details p { margin: 12px 0 0; }
  .secteurs { display: flex; flex-wrap: wrap; gap: 10px 26px; }
  footer { padding: 48px 6%; background: #000; font-size: 14px; color: #A8A8A8; }
  footer a { color: #fff; }
  .avis { display: grid; gap: 22px; }
  .avis figure { margin: 0; padding: 22px 24px; background: #2A2A2A; }
  .avis .etoiles { color: #C9824F; letter-spacing: 3px; }
  .avis blockquote { margin: 10px 0; color: #fff; white-space: pre-line; }
  .avis figcaption { font-family: 'Jost', sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #A8A8A8; }
  form { max-width: 760px; }
  label { display: block; font-family: 'Jost', sans-serif; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #A8A8A8; }
  input, select, textarea { width: 100%; margin: 6px 0 30px; padding: 12px 0; border: 0; border-bottom: 1px solid #3A3A3A; background: transparent; color: #fff; font: 300 16px 'Montserrat', sans-serif; outline: none; }
  input:focus, select:focus, textarea:focus { border-bottom-color: #fff; }
  select option { color: #000; }
  textarea { min-height: 100px; resize: vertical; }
  .deux { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; }
  button.bouton { cursor: pointer; font-family: 'Jost', sans-serif; }
  .retour { margin-top: 18px; padding: 12px 16px; background: #2A2A2A; border-left: 2px solid #C9824F; color: #fff; }
  ol.etapes { counter-reset: e; list-style: none; padding: 0; max-width: 860px; }
  ol.etapes li { counter-increment: e; position: relative; padding: 0 0 26px 64px; }
  ol.etapes li::before { content: counter(e); position: absolute; left: 0; top: -4px; width: 42px; height: 42px; border: 1px solid #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; }
  ol.etapes strong { color: #fff; font-weight: 400; display: block; }
  .chiffres { display: flex; flex-wrap: wrap; gap: 24px 56px; margin: 8px 0 28px; }
  .chiffres div { display: flex; flex-direction: column; }
  .chiffres strong { color: #fff; font-weight: 300; font-size: 44px; line-height: 1.1; }
  table.prix { width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 16px; }
  table.prix th { text-align: left; font-family: 'Jost', sans-serif; font-weight: 400; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #A8A8A8; padding: 10px 12px 10px 0; border-bottom: 1px solid #3A3A3A; }
  table.prix td { padding: 12px 12px 12px 0; border-bottom: 1px solid #2A2A2A; color: #fff; }
  .note { font-size: 14px; color: #A8A8A8; }
  #resultat h2#r-fourchette { font-size: clamp(30px, 4vw, 48px); margin-bottom: 8px; }
  #resultat form { margin-top: 18px; }
  @media (max-width: 750px) { table.prix { font-size: 14px; } table.prix th:nth-child(3), table.prix td:nth-child(3) { display: none; } }
  @media (max-width: 750px) { .deux { grid-template-columns: 1fr; } }
  @media (max-width: 750px) { header nav { display: none; } section { padding: 56px 6%; } }
</style>`;

const carte = (b) => {
  const photo = photoUrl(premierePhoto(b._medias), 640);
  const infos = caracts(b.caracteristiques).slice(0, 3).join(' · ');
  return `<a class="carte" href="${SITE}/bien/${encodeURIComponent(b.ref)}">
        <div class="photo">${photo ? `<img src="${photo}" alt="${esc(b.title)}, ${esc(lieuPropre(b.localisation))}" loading="lazy">` : ''}</div>
        <h3>${esc(b.title)}</h3>
        <div class="lieu">${esc(lieuPropre(b.localisation))}${infos ? ` · ${esc(infos)}` : ''}</div>
        ${b.status === 'vendu' ? '<span class="badge">Vendu</span>' : `<div class="prix">${PRIX(b.prix)}</div>`}
        ${b.status === 'sous-compromis' ? '<span class="badge">Sous compromis</span>' : ''}
      </a>`;
};


// ---------- Pages pour les vendeurs : biens vendus et estimation
export const PAGES_VENDEURS = [
  { slug: 'biens-vendus' },
  { slug: 'estimation-besancon', secteur: 'besancon', ville: 'Besançon', zone: 'à Besançon et dans le Grand Besançon' },
  { slug: 'estimation-maiche', secteur: 'maiche-haut-doubs', ville: 'Maîche', zone: 'à Maîche et dans le Haut-Doubs' },
];

const ENTETE = `<header>
    <a class="marque" href="${SITE}/"><img src="/images/marli-logo.png" alt="Marli Immobilier"><span>Passeur d’histoires<br>immobilières</span></a>
    <nav>
      <a href="${SITE}/acheter">Acheter</a>
      <a href="${SITE}/vendre">Vendre</a>
      <a href="${SITE}/immobilier/biens-vendus">Biens vendus</a>
      <a href="${SITE}/avis-de-recherche">Avis de recherche</a>
      <a href="${SITE}/a-propos">L’agence</a>
      <a href="${SITE}/nous-contacter">Contact</a>
    </nav>
  </header>`;

const PIED = `<footer>
    <p class="etiquette">Marli Immobilier près de chez vous</p>
    <div class="secteurs">
      ${SECTEURS.map((x) => `<a href="${SITE}/immobilier/${x.slug}">Immobilier ${esc(x.court)}</a>`).join('\n      ')}
      <a href="${SITE}/immobilier/estimation-besancon">Estimation à Besançon</a>
      <a href="${SITE}/immobilier/estimation-maiche">Estimation à Maîche</a>
      <a href="${SITE}/immobilier/biens-vendus">Nos biens vendus</a>
      <a href="${SITE}/immobilier/combien-vaut-mon-bien">Combien vaut mon bien ?</a>
      <a href="${SITE}/immobilier/vendre-apres-une-succession">Vendre après une succession</a>
      <a href="${SITE}/immobilier/prix-immobilier-besancon">Prix immobilier Besançon</a>
      <a href="${SITE}/immobilier/prix-immobilier-maiche">Prix immobilier Maîche</a>
    </div>
    <p>Marli Immobilier, passeur d’histoires immobilières · 7 rue Henri Weil, 25000 Besançon · <a href="${TEL_LIEN}">${TEL}</a> · <a href="mailto:contact@marli-immobilier.com">contact@marli-immobilier.com</a></p>
    <p><a href="${SITE}/honoraires">Honoraires</a> · <a href="${SITE}/mentions-legales">Mentions légales</a></p>
  </footer>`;

function gabarit({ url, title, description, h1, etiquette, accroche, image, ld, corps, script = '' }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index, follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Marli Immobilier">
  <meta property="og:title" content="${esc(h1)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(image)}">
  <link rel="icon" href="/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400&family=Jost:wght@400&display=swap">
  <link rel="preconnect" href="https://res.cloudinary.com">
  ${STYLE}
  <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
  </script>
</head>
<body>
  ${ENTETE}

  <div class="hero">
    <img src="${esc(image)}" alt="">
    <div class="texte">
      <span class="etiquette">${esc(etiquette)}</span>
      <h1>${esc(h1)}</h1>
      <p>${esc(accroche)}</p>
    </div>
  </div>

  ${corps}

  ${PIED}
  ${script}
</body>
</html>
`;
}

const fil = (url, nom) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Marli Immobilier', item: SITE },
    { '@type': 'ListItem', position: 2, name: nom, item: url },
  ],
});
const agence = (zone) => ({
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'Marli Immobilier',
  url: SITE,
  telephone: '+33688740621',
  address: { '@type': 'PostalAddress', streetAddress: '7 rue Henri Weil', postalCode: '25000', addressLocality: 'Besançon', addressCountry: 'FR' },
  areaServed: zone,
});
const faqLd = (faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })),
});
const blocFaq = (faq) => `<section>
    <div class="lecture">
      <span class="etiquette">Questions fréquentes</span>
      <h2>Vos questions, nos réponses</h2>
      ${faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n      ')}
    </div>
  </section>`;
const grandePhoto = (u) => (u && u.includes('res.cloudinary.com') ? u.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1800/') : u);
const imageDe = (liste, defaut) => grandePhoto(premierePhoto((liste.find((b) => premierePhoto(b._medias)) || {})._medias)) || defaut;

export function pageSecteur(s, biens) {
  const url = `${SITE}/immobilier/${s.slug}`;
  const duSecteur = biens.filter(s.filtre);
  const enVente = duSecteur.filter((b) => b.status === 'disponible' || b.status === 'sous-compromis');
  const vendus = duSecteur.filter((b) => b.status === 'vendu');
  const image = s.image || imageDe([...enVente, ...vendus], `${SITE}/immobilier/besancon.jpg`);
  const ld = [
    fil(url, `Immobilier ${s.court}`),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `Biens à vendre : ${s.nom}`,
      itemListElement: enVente.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/bien/${encodeURIComponent(b.ref)}`, name: b.title })),
    },
    faqLd(s.faq),
    agence(s.nom.replace(/^(le|la) /, '')),
  ];
  const vendusTexte = vendus.length > 1 ? `${vendus.length} biens déjà vendus par Marli Immobilier dans ce secteur` : 'Déjà vendus par Marli Immobilier';
  const estimation = PAGES_VENDEURS.find((p) => p.secteur === s.slug);
  const corps = `<section>
    <div class="lecture">
      ${s.texte.map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
    </div>
  </section>

  <section>
    <span class="etiquette">En ce moment</span>
    <h2>Biens à vendre : ${esc(s.nom)}</h2>
    ${enVente.length
      ? `<div class="grille">\n      ${enVente.map(carte).join('\n      ')}\n    </div>`
      : `<p class="vide">Aucun bien n’est en vente dans ce secteur en ce moment. Décrivez le lieu que vous cherchez dans un avis de recherche : Néné Mar vous prévient dès qu’un bien correspond, parfois avant sa mise en vente.</p>`}
    <div class="boutons">
      <a class="bouton plein" href="${SITE}/avis-de-recherche">Déposer un avis de recherche</a>
      <a class="bouton" href="${SITE}/acheter">Tous nos biens</a>
    </div>
  </section>

  ${vendus.length ? `<section class="vendus">
    <span class="etiquette">Les histoires déjà écrites</span>
    <h2>${vendusTexte}</h2>
    <div class="grille">
      ${vendus.slice(0, 8).map(carte).join('\n      ')}
    </div>
    <div class="boutons"><a class="bouton" href="${SITE}/immobilier/biens-vendus">Tous nos biens vendus</a></div>
  </section>` : ''}

  <section>
    <div class="lecture">
      <span class="etiquette">Vous vendez ?</span>
      <h2>Une estimation au prix juste, offerte</h2>
      <p>Néné Mar visite votre bien, l’estime à partir des ventes récentes du secteur et vous explique comment elle le présentera. Une seule interlocutrice, de l’estimation à la signature chez le notaire.</p>
      <div class="boutons">
        <a class="bouton plein" href="${estimation ? `${SITE}/immobilier/${estimation.slug}` : `${SITE}/vendre`}">Faire estimer mon bien</a>
        <a class="bouton" href="${SITE}/immobilier/combien-vaut-mon-bien">Estimer en ligne</a>
        <a class="bouton" href="${TEL_LIEN}">${TEL}</a>
      </div>
    </div>
  </section>

  ${blocFaq(s.faq)}`;
  return gabarit({ url, title: s.title, description: s.description, h1: s.h1, etiquette: `Marli Immobilier · ${s.court}`, accroche: s.accroche, image, ld, corps });
}

// ---------- Nos biens vendus, par secteur
const DANS = {
  besancon: 'à Besançon et dans le Grand Besançon',
  'maiche-haut-doubs': 'à Maîche et dans le Haut-Doubs',
  'haute-saone': 'en Haute-Saône',
  jura: 'dans le Jura',
};
export function pageVendus(biens) {
  const url = `${SITE}/immobilier/biens-vendus`;
  const vendus = biens.filter((b) => b.status === 'vendu');
  const deja = new Set();
  const groupes = [];
  for (const s of SECTEURS.filter((x) => x.slug !== 'doubs')) {
    const liste = vendus.filter((b) => !deja.has(b.ref) && s.filtre(b));
    liste.forEach((b) => deja.add(b.ref));
    if (liste.length) groupes.push({ nom: s.nom, court: s.court, slug: s.slug, liste });
  }
  const reste = vendus.filter((b) => !deja.has(b.ref));
  if (reste.length) groupes.push({ nom: 'ailleurs en Franche-Comté', court: 'Franche-Comté', slug: 'ailleurs', liste: reste });
  const types = (re) => vendus.filter((b) => re.test(norm(b.caracteristiques))).length;
  const nbApparts = types(/^\s*appartement/);
  const nbMaisons = types(/^\s*maison/);
  const image = imageDe(vendus, `${SITE}/immobilier/besancon.jpg`);
  const faq = [
    ['Pourquoi publier les biens vendus ?', 'Parce qu’une vente réussie est la meilleure preuve de savoir-faire. Chaque bien présenté ici a été estimé, raconté, visité et vendu avec Marli Immobilier.'],
    ['Mon bien ressemble à l’un de ceux-ci, combien vaut-il ?', 'Demandez une estimation : elle est offerte et sans engagement. Néné Mar s’appuie sur les ventes comparables du secteur, dont celles de l’agence.'],
  ];
  const ld = [
    fil(url, 'Nos biens vendus'),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Biens vendus par Marli Immobilier',
      numberOfItems: vendus.length,
      itemListElement: vendus.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/bien/${encodeURIComponent(b.ref)}`, name: b.title })),
    },
    faqLd(faq),
    agence('Franche-Comté'),
  ];
  const corps = `<section>
    <div class="lecture">
      <div class="chiffres">
        <div><strong>${vendus.length}</strong><span class="etiquette">biens vendus</span></div>
        ${nbApparts ? `<div><strong>${nbApparts}</strong><span class="etiquette">appartements</span></div>` : ''}
        ${nbMaisons ? `<div><strong>${nbMaisons}</strong><span class="etiquette">maisons</span></div>` : ''}
      </div>
      <p>Appartements du centre de Besançon, maisons de famille, immeubles de rapport à Maîche et à Gray, locaux commerciaux : chaque bien ci-dessous a trouvé ses nouveaux propriétaires avec Marli Immobilier. Tous ont été présentés de la même façon, par leur histoire, avec des photos soignées et une seule interlocutrice du début à la fin.</p>
      <div class="boutons">
        <a class="bouton plein" href="${SITE}/immobilier/estimation-besancon">Faire estimer mon bien</a>
        <a class="bouton" href="${TEL_LIEN}">${TEL}</a>
      </div>
    </div>
  </section>

  ${groupes.map((g) => `<section class="vendus">
    <span class="etiquette">${g.liste.length} bien${g.liste.length > 1 ? 's' : ''} vendu${g.liste.length > 1 ? 's' : ''}</span>
    <h2>Vendus ${esc(DANS[g.slug] || 'ailleurs en Franche-Comté')}</h2>
    <div class="grille">
      ${g.liste.map(carte).join('\n      ')}
    </div>
  </section>`).join('\n\n  ')}

  ${blocAvis('Ce que disent nos clients')}

  ${blocFaq(faq)}`;
  return gabarit({
    url,
    title: `Nos ${vendus.length} biens vendus à Besançon, Maîche et en Franche-Comté | Marli Immobilier`,
    description: `${vendus.length} appartements, maisons et immeubles vendus par Marli Immobilier à Besançon, Maîche, Gray et en Franche-Comté. Découvrez leurs histoires et faites estimer votre bien.`,
    h1: 'Nos biens vendus',
    etiquette: 'Les histoires déjà écrites',
    accroche: 'Chaque vente est une histoire qui se transmet. Voici celles que nous avons déjà écrites.',
    image,
    ld,
    corps,
  });
}


// Formulaire d'estimation (pages Estimation et Succession) : envoyé à /form/selling, avec l'origine de la visite
const blocFormulaire = (villeDefaut = '', titre = 'Parlez-nous de votre bien') => `<section id="formulaire">
    <div class="lecture">
      <span class="etiquette">Estimation offerte</span>
      <h2>${esc(titre)}</h2>
      <form id="estimation">
        <input type="text" name="hp_marli" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <div class="deux">
          <div><label for="e-lieu">Adresse ou commune *</label><input id="e-lieu" name="localisation" required value="${esc(villeDefaut)}"></div>
          <div><label for="e-type">Type de bien *</label><select id="e-type" name="typeBien" required><option value="">Choisir</option><option>Appartement</option><option>Maison</option><option>Immeuble</option><option>Local commercial</option><option>Terrain</option><option>Autre</option></select></div>
          <div><label for="e-surface">Surface (m²)</label><input id="e-surface" name="superficie" inputmode="numeric"></div>
          <div><label for="e-pieces">Nombre de pièces</label><input id="e-pieces" name="pieces" inputmode="numeric"></div>
          <div><label for="e-nom">Nom et prénom *</label><input id="e-nom" name="name" required autocomplete="name"></div>
          <div><label for="e-tel">Téléphone *</label><input id="e-tel" name="phone" type="tel" required autocomplete="tel"></div>
        </div>
        <label for="e-mail">E-mail *</label><input id="e-mail" name="email" type="email" required autocomplete="email">
        <label for="e-message">Votre projet</label><textarea id="e-message" name="message" placeholder="Vos délais, l’état du bien, ce qui vous y attache…"></textarea>
        <button class="bouton plein" type="submit">Demander mon estimation offerte</button>
        <p class="retour" id="retour" hidden></p>
      </form>
      <p>Vous préférez parler ? Appelez Néné Mar au <a href="${TEL_LIEN}">${TEL}</a>.</p>
      <p>Envie d’un premier ordre de grandeur ? <a href="${SITE}/immobilier/combien-vaut-mon-bien">Estimez votre bien en ligne</a> ou consultez les <a href="${SITE}/immobilier/prix-immobilier-${villeDefaut === 'Maîche' ? 'maiche' : 'besancon'}">prix de l’immobilier à ${villeDefaut === 'Maîche' ? 'Maîche' : 'Besançon'}</a>.</p>
    </div>
  </section>`;
const scriptFormulaire = (libelle) => `<script>
  (function () {
    var f = document.getElementById('estimation'), r = document.getElementById('retour');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…';
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
      d.message = (d.message ? d.message + '\\n\\n' : '') + 'Demande envoyée depuis ${libelle}.';
      fetch('https://marli-backend.onrender.com/form/selling', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign(d, { origine: { arrivee: location.pathname + location.search, referrer: document.referrer, page: location.pathname } })) })
        .then(function (x) { if (!x.ok) throw new Error(); f.reset(); r.textContent = 'Merci ! Votre demande est bien envoyée. Néné Mar vous rappelle très vite pour convenir d’une visite.'; })
        .catch(function () { r.textContent = 'L’envoi n’a pas abouti. Réessayez ou appelez Néné Mar au ${TEL}.'; })
        .finally(function () { r.hidden = false; b.disabled = false; b.textContent = 'Demander mon estimation offerte'; });
    });
  })();
  </script>`;

// ---------- Estimation, par ville
export function pageEstimation(p, biens) {
  const s = SECTEURS.find((x) => x.slug === p.secteur);
  const url = `${SITE}/immobilier/${p.slug}`;
  const vendus = biens.filter((b) => b.status === 'vendu' && s.filtre(b));
  const image = s.image || imageDe(vendus, `${SITE}/immobilier/besancon.jpg`);
  const faq = [
    [`Combien coûte une estimation à ${p.ville} ?`, 'Rien. L’estimation est offerte et sans engagement de votre part.'],
    ['Combien de temps faut-il ?', 'Une visite d’une heure environ, puis Néné Mar vous remet son estimation argumentée sous quelques jours.'],
    ['Quelle différence avec une expertise ?', 'Un agent immobilier donne un avis de valeur, fondé sur le marché et les ventes comparables, pour fixer le bon prix de mise en vente. Une expertise, demandée par exemple pour une succession ou un divorce, est réalisée par un expert immobilier et donne lieu à un rapport plus formel.'],
    ['Quels documents préparer ?', 'Si vous les avez : le titre de propriété, le dernier avis de taxe foncière, les diagnostics, les plans, et pour un appartement les charges et les derniers procès-verbaux d’assemblée générale de la copropriété. Rien n’est obligatoire pour une première estimation.'],
    ['Suis-je obligé de vendre avec vous ensuite ?', 'Non. Vous restez libre de vendre, quand vous le souhaitez, avec qui vous le souhaitez.'],
  ];
  const ld = [
    fil(url, `Estimation immobilière à ${p.ville}`),
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Estimation immobilière à ${p.ville}`,
      serviceType: 'Estimation immobilière',
      provider: agence(s.nom.replace(/^(le|la) /, '')),
      areaServed: s.nom.replace(/^(le|la) /, ''),
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', description: 'Estimation offerte et sans engagement' },
    },
    faqLd(faq),
  ];
  const corps = `<section>
    <div class="lecture">
      <p>Vous pensez à vendre ${esc(p.zone)} ? Avant de fixer un prix, il faut connaître la valeur réelle de votre bien sur le marché d’aujourd’hui. Néné Mar se déplace, visite votre bien et vous remet une estimation argumentée, offerte et sans engagement.</p>
      ${vendus.length ? `<p>Marli Immobilier a déjà vendu ${vendus.length} bien${vendus.length > 1 ? 's' : ''} dans ce secteur. Votre estimation s’appuie sur ces ventes, sur les ventes récentes enregistrées par les notaires et sur ce qui rend votre bien unique.</p>` : ''}
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">Comment ça se passe</span>
      <h2>Une estimation en quatre temps</h2>
      <ol class="etapes">
        <li><strong>Un premier échange</strong>Par téléphone ou par le formulaire ci-dessous : l’adresse, le type de bien et votre projet.</li>
        <li><strong>La visite</strong>Néné Mar découvre votre bien, son état, ses atouts et son histoire. Comptez environ une heure.</li>
        <li><strong>L’analyse</strong>Ventes comparables du quartier, état du marché, points forts et points à préparer.</li>
        <li><strong>L’estimation</strong>Un prix argumenté, et la façon dont votre bien sera présenté s’il est mis en vente.</li>
      </ol>
    </div>
  </section>

  ${blocFormulaire(p.ville)}

  ${blocAvis()}

  ${vendus.length ? `<section class="vendus">
    <span class="etiquette">Ils nous ont fait confiance</span>
    <h2>Déjà vendus par Marli Immobilier ${esc(p.zone)}</h2>
    <div class="grille">
      ${vendus.slice(0, 8).map(carte).join('\n      ')}
    </div>
    <div class="boutons"><a class="bouton" href="${SITE}/immobilier/biens-vendus">Tous nos biens vendus</a></div>
  </section>` : ''}

  ${blocFaq(faq)}`;
  const script = scriptFormulaire(`la page Estimation ${p.ville}`);
  return gabarit({
    url,
    title: `Estimation immobilière à ${p.ville}, offerte et sans engagement | Marli Immobilier`,
    description: `Faites estimer gratuitement votre appartement ou votre maison ${p.zone}. Visite, analyse des ventes comparables, prix argumenté : Marli Immobilier, agence indépendante.`,
    h1: `Estimation immobilière à ${p.ville}`,
    etiquette: 'Estimation offerte',
    accroche: 'Le juste prix de votre bien, expliqué, sans engagement.',
    image,
    ld,
    corps,
    script,
  });
}

// ---------- Prix de l'immobilier (données DVF) et outil « Combien vaut mon bien ? »
export const PAGES_PRIX = [
  { slug: 'prix-immobilier-besancon', secteur: 'besancon', code: '25056', ville: 'Besançon', estimation: 'estimation-besancon', voisinesTitre: 'Les communes du Grand Besançon' },
  { slug: 'prix-immobilier-maiche', secteur: 'maiche-haut-doubs', code: '25356', ville: 'Maîche', estimation: 'estimation-maiche', voisinesTitre: 'Les communes du Haut-Doubs' },
];
export const PAGE_OUTIL = 'combien-vaut-mon-bien';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const moisAnnee = (iso) => { const d = new Date(`${iso}T00:00:00Z`); return `${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const eur = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} €`;
const nb = (n) => Number(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ');
const m2 = (s) => (s ? `${eur(s.m)} /m²` : 'non significatif');

function tableauPrix(lignes) {
  return `<table class="prix">
        <thead><tr>${lignes[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>
          ${lignes.slice(1).map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n          ')}
        </tbody>
      </table>`;
}

export function pagePrix(p, prix, biens) {
  const c = prix && prix.communes[p.code];
  if (!c) return null;
  const s = SECTEURS.find((x) => x.slug === p.secteur);
  const url = `${SITE}/immobilier/${p.slug}`;
  const periode = `de ${moisAnnee(prix.periode.debut)} à ${moisAnnee(prix.periode.fin)}`;
  const voisines = Object.entries(prix.communes)
    .filter(([code, x]) => code !== p.code && s.filtre({ localisation: `${x.nom} ${x.cp}` }))
    .sort((a, b) => b[1].ventes - a[1].ventes)
    .slice(0, 15);
  const vendus = biens.filter((b) => b.status === 'vendu' && s.filtre(b));
  const image = s.image || imageDe(vendus, `${SITE}/immobilier/besancon.jpg`);
  const annees = Object.entries(c.annees || {}).sort();
  const faq = [
    ['D’où viennent ces prix ?', `Des ventes réellement signées chez les notaires, publiées par l’administration fiscale (base DVF). Nous retenons les ventes d’une seule maison ou d’un seul appartement, avec sa surface habitable, ${periode}.`],
    ['Que signifie la fourchette ?', 'La moitié des ventes se situe dans cette fourchette : un quart des biens s’est vendu moins cher, un quart plus cher. Le prix médian est celui du milieu.'],
    ['Pourquoi mon bien peut-il valoir plus ou moins ?', 'L’étage, la vue, l’état, l’extérieur, le stationnement, la copropriété ou le diagnostic énergétique font varier le prix bien au-delà de la moyenne. Seule une visite permet de les prendre en compte.'],
    ['Ces prix sont-ils à jour ?', `Ils sont recalculés chaque mois. Les ventes sont publiées avec quelques mois de décalage : la dernière vente prise en compte date de ${moisAnnee(prix.periode.fin)}.`],
  ];
  const ld = [fil(url, `Prix de l’immobilier à ${p.ville}`), faqLd(faq)];

  const cles = `<div class="chiffres">
        ${c.appartement ? `<div><strong>${eur(c.appartement.m)}</strong><span class="etiquette">le m² en appartement</span></div>` : ''}
        ${c.maison ? `<div><strong>${eur(c.maison.m)}</strong><span class="etiquette">le m² en maison</span></div>` : ''}
        <div><strong>${nb(c.ventes)}</strong><span class="etiquette">ventes analysées</span></div>
      </div>`;
  const lignesType = [['Type de bien', 'Prix médian', 'La moitié des ventes entre', 'Ventes']];
  for (const [t, nom] of [['appartement', 'Appartement'], ['maison', 'Maison']]) {
    const x = c[t];
    if (x) lignesType.push([nom + (x.elargi ? ' *' : ''), m2(x), `${eur(x.b)} et ${eur(x.h)} /m²`, x.n]);
  }
  const pieces = c.appartement && c.appartement.pieces;
  const lignesPieces = pieces ? [['Appartement', 'Prix médian', 'La moitié des ventes entre', 'Ventes'],
    ...Object.entries(pieces).map(([k, x]) => [k === '5+' ? '5 pièces et plus' : `${k} pièce${k === '1' ? '' : 's'}`, m2(x), `${eur(x.b)} et ${eur(x.h)} /m²`, x.n])] : null;
  const lignesAnnees = annees.length >= 2 ? [['Année', 'Appartement', 'Maison'], ...annees.map(([a, x]) => [a, x.appartement ? `${eur(x.appartement)} /m²` : 'non significatif', x.maison ? `${eur(x.maison)} /m²` : 'non significatif'])] : null;
  const lignesVoisines = voisines.length ? [['Commune', 'Appartement', 'Maison'], ...voisines.map(([, x]) => [esc(x.nom), x.appartement ? `${m2(x.appartement)}${x.appartement.elargi ? ' *' : ''}` : 'non significatif', x.maison ? `${m2(x.maison)}${x.maison.elargi ? ' *' : ''}` : 'non significatif'])] : null;

  const corps = `<section>
    <div class="lecture">
      <p>Combien se vendent réellement les appartements et les maisons à ${esc(p.ville)} ? Voici les prix des ventes signées chez les notaires ${periode}, mis à jour chaque mois par Marli Immobilier.</p>
      ${cles}
      ${tableauPrix(lignesType)}
      <div class="boutons">
        <a class="bouton plein" href="${SITE}/immobilier/${PAGE_OUTIL}">Estimer mon bien en ligne</a>
        <a class="bouton" href="${SITE}/immobilier/${p.estimation}">Estimation précise offerte</a>
      </div>
    </div>
  </section>

  ${lignesPieces ? `<section>
    <div class="lecture">
      <span class="etiquette">Appartements</span>
      <h2>Le prix selon la taille de l’appartement</h2>
      ${tableauPrix(lignesPieces)}
    </div>
  </section>` : ''}

  ${lignesAnnees ? `<section>
    <div class="lecture">
      <span class="etiquette">Évolution</span>
      <h2>Le prix médian année après année</h2>
      ${tableauPrix(lignesAnnees)}
      <p class="note">Années complètes ou partielles selon les ventes publiées. Une année avec peu de ventes peut varier fortement.</p>
    </div>
  </section>` : ''}

  ${lignesVoisines ? `<section>
    <div class="lecture">
      <span class="etiquette">Autour de ${esc(p.ville)}</span>
      <h2>${esc(p.voisinesTitre)}</h2>
      ${tableauPrix(lignesVoisines)}
      <p class="note">* Peu de ventes dans la commune : prix calculé sur les ventes des communes situées à moins de 10 km.</p>
    </div>
  </section>` : ''}

  <section>
    <div class="lecture">
      <span class="etiquette">Au-delà des moyennes</span>
      <h2>Le prix de votre bien, lui, est unique</h2>
      <p>Une moyenne ne dit rien de la lumière d’un séjour, d’une vue sur la citadelle, d’une cave voûtée ou d’un jardin bien exposé. Néné Mar visite votre bien et vous remet une estimation argumentée, offerte et sans engagement.</p>
      <div class="boutons">
        <a class="bouton plein" href="${SITE}/immobilier/${p.estimation}">Demander mon estimation offerte</a>
        <a class="bouton" href="${TEL_LIEN}">${TEL}</a>
      </div>
    </div>
  </section>

  ${blocAvis('Ils nous ont confié leur vente')}

  ${blocFaq(faq)}

  <section>
    <div class="lecture"><p class="note">Source : ${esc(prix.source)}. Calcul Marli Immobilier, mis à jour le ${new Date(`${prix.maj}T00:00:00Z`).toLocaleDateString('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })}.</p></div>
  </section>`;
  return gabarit({
    url,
    title: `Prix immobilier à ${p.ville} : prix au m² des appartements et maisons | Marli Immobilier`,
    description: `Prix au m² à ${p.ville} : ${c.appartement ? `${eur(c.appartement.m)} en appartement` : ''}${c.appartement && c.maison ? ', ' : ''}${c.maison ? `${eur(c.maison.m)} en maison` : ''}, d’après ${nb(c.ventes)} ventes notariales. Fourchettes, évolution et communes voisines, mis à jour chaque mois.`,
    h1: `Prix de l’immobilier à ${p.ville}`,
    etiquette: 'Prix au m², ventes réelles',
    accroche: `Ce que se vendent vraiment les appartements et les maisons à ${p.ville}.`,
    image,
    ld,
    corps,
  });
}

export function pageOutil(prix) {
  if (!prix) return null;
  const url = `${SITE}/immobilier/${PAGE_OUTIL}`;
  const faq = [
    ['Comment la fourchette est-elle calculée ?', 'À partir des ventes de maisons et d’appartements signées chez les notaires dans votre commune au cours des deux dernières années (base DVF publiée par l’administration fiscale). Quand la commune compte trop peu de ventes, nous utilisons celles des communes situées à moins de 10 km.'],
    ['Est-ce une estimation fiable ?', 'C’est un ordre de grandeur. L’état, l’étage, la vue, l’extérieur ou le diagnostic énergétique peuvent faire varier le prix bien au-delà de cette fourchette. Pour un prix juste, rien ne remplace une visite : elle est offerte.'],
    ['Mes informations sont-elles enregistrées ?', 'Non, le calcul se fait sur cette page. Vos coordonnées ne nous sont transmises que si vous demandez l’estimation précise.'],
  ];
  const ld = [fil(url, 'Combien vaut mon bien ?'), faqLd(faq)];
  const corps = `<section id="outil">
    <div class="lecture">
      <p>Indiquez la commune, le type de bien et sa surface : vous obtenez tout de suite une fourchette de prix, calculée sur les ventes réellement signées chez les notaires autour de chez vous.</p>
      <form id="calcul">
        <div class="deux">
          <div><label for="o-commune">Commune *</label><input id="o-commune" list="o-communes" required placeholder="ex. Besançon" autocomplete="off"><datalist id="o-communes"></datalist></div>
          <div><label for="o-type">Type de bien *</label><select id="o-type" required><option value="appartement">Appartement</option><option value="maison">Maison</option></select></div>
          <div><label for="o-surface">Surface habitable (m²) *</label><input id="o-surface" type="number" min="9" max="1000" required inputmode="numeric"></div>
          <div><label for="o-pieces">Nombre de pièces</label><select id="o-pieces"><option value="">Choisir</option><option>1</option><option>2</option><option>3</option><option>4</option><option value="5">5 et plus</option></select></div>
          <div><label for="o-etat">État général</label><select id="o-etat"><option value="moyen">Bon état</option><option value="bas">Travaux à prévoir</option><option value="haut">Refait à neuf ou d’exception</option></select></div>
        </div>
        <button class="bouton plein" type="submit">Voir la fourchette de prix</button>
        <p class="retour" id="o-erreur" hidden></p>
      </form>
    </div>
  </section>

  <section id="resultat" hidden>
    <div class="lecture">
      <span class="etiquette">Votre estimation indicative</span>
      <h2 id="r-fourchette"></h2>
      <p id="r-detail"></p>
      <p class="note">Fourchette statistique : elle ne tient compte ni de l’étage, ni de la vue, ni de l’extérieur, ni du diagnostic énergétique. Pour un prix juste, Néné Mar vient voir votre bien.</p>
      <span class="etiquette">Estimation précise, offerte</span>
      <h2>Recevoir l’estimation de Néné Mar</h2>
      <form id="contact">
        <input type="text" name="hp_marli" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <div class="deux">
          <div><label for="c-nom">Nom et prénom *</label><input id="c-nom" name="name" required autocomplete="name"></div>
          <div><label for="c-tel">Téléphone *</label><input id="c-tel" name="phone" type="tel" required autocomplete="tel"></div>
        </div>
        <label for="c-mail">E-mail *</label><input id="c-mail" name="email" type="email" required autocomplete="email">
        <label for="c-adresse">Adresse du bien</label><input id="c-adresse" name="adresse" autocomplete="street-address">
        <label for="c-message">Votre projet</label><textarea id="c-message" name="projet" placeholder="Vos délais, ce qui fait le charme du bien…"></textarea>
        <button class="bouton plein" type="submit">Demander mon estimation offerte</button>
        <p class="retour" id="c-retour" hidden></p>
      </form>
    </div>
  </section>

  ${blocAvis('Ils nous ont fait confiance')}

  ${blocFaq(faq)}

  <section>
    <div class="lecture"><p class="note">Source des prix : ${esc(prix.source)}, ventes ${`de ${moisAnnee(prix.periode.debut)} à ${moisAnnee(prix.periode.fin)}`}. Calcul Marli Immobilier.</p>
    <p class="note">Voir aussi : <a href="${SITE}/immobilier/prix-immobilier-besancon">prix de l’immobilier à Besançon</a> · <a href="${SITE}/immobilier/prix-immobilier-maiche">prix de l’immobilier à Maîche</a></p></div>
  </section>`;
  const script = `<script>
  (function () {
    var donnees = null, choix = null;
    var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
    var eur = function (n) { return Math.round(n).toLocaleString('fr-FR') + ' €'; };
    var mille = function (n) { return Math.round(n / 1000) * 1000; };
    var MOIS = ${JSON.stringify(MOIS)};
    var mois = function (iso) { var d = new Date(iso + 'T00:00:00Z'); return MOIS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
    fetch('/donnees/prix.json').then(function (r) { return r.json(); }).then(function (d) {
      donnees = d;
      var dl = document.getElementById('o-communes');
      Object.keys(d.communes).map(function (k) { return d.communes[k]; })
        .sort(function (a, b) { return b.ventes - a.ventes; })
        .forEach(function (c) { var o = document.createElement('option'); o.value = c.nom + (c.cp ? ' (' + c.cp + ')' : ''); dl.appendChild(o); });
    });
    var trouver = function (saisie) {
      var s = norm(saisie.replace(/\\(.*\\)/, ''));
      var cp = (saisie.match(/\\d{5}/) || [])[0];
      var liste = Object.keys(donnees.communes).map(function (k) { return donnees.communes[k]; });
      return liste.filter(function (c) { return norm(c.nom) === s && (!cp || c.cp === cp); })[0]
        || liste.filter(function (c) { return norm(c.nom) === s; })[0]
        || liste.filter(function (c) { return norm(c.nom).indexOf(s) === 0; }).sort(function (a, b) { return b.ventes - a.ventes; })[0];
    };
    document.getElementById('calcul').addEventListener('submit', function (e) {
      e.preventDefault();
      var err = document.getElementById('o-erreur'); err.hidden = true;
      if (!donnees) { err.textContent = 'Les prix se chargent, réessayez dans un instant.'; err.hidden = false; return; }
      var c = trouver(document.getElementById('o-commune').value);
      var type = document.getElementById('o-type').value;
      var surface = parseFloat(document.getElementById('o-surface').value);
      var pieces = document.getElementById('o-pieces').value;
      var etat = document.getElementById('o-etat').value;
      var st = c && c[type];
      if (!st) {
        err.textContent = c ? 'Trop peu de ventes de ce type autour de ' + c.nom + ' pour un calcul fiable. Demandez directement une estimation offerte à Néné Mar au 06 88 74 06 21.'
          : 'Commune introuvable dans le Doubs, la Haute-Saône ou le Jura. Choisissez-la dans la liste proposée.';
        err.hidden = false; return;
      }
      if (type === 'appartement' && pieces && st.pieces) { var k = pieces === '5' ? '5+' : pieces; if (st.pieces[k]) st = st.pieces[k]; }
      var bas = etat === 'haut' ? st.m : st.b, haut = etat === 'bas' ? st.m : st.h;
      var lo = mille(bas * surface), hi = mille(haut * surface);
      document.getElementById('r-fourchette').textContent = 'Entre ' + eur(lo) + ' et ' + eur(hi);
      document.getElementById('r-detail').textContent = 'Pour ' + (type === 'maison' ? 'une maison' : 'un appartement') + ' de ' + surface + ' m² à ' + c.nom
        + ', d’après ' + st.n + ' ventes ' + (st.elargi ? 'dans un rayon de ' + st.elargi + ' km' : 'dans la commune')
        + ' de ' + mois(donnees.periode.debut) + ' à ' + mois(donnees.periode.fin) + '. Prix médian : ' + eur(st.m) + ' le m².';
      choix = { commune: c.nom + (c.cp ? ' ' + c.cp : ''), type: type, surface: surface, pieces: pieces, etat: etat, fourchette: eur(lo) + ' à ' + eur(hi) };
      var r = document.getElementById('resultat'); r.hidden = false;
      r.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('contact').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, b = f.querySelector('button'), r = document.getElementById('c-retour');
      b.disabled = true; b.textContent = 'Envoi…';
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
      var etats = { bas: 'travaux à prévoir', moyen: 'bon état', haut: 'refait à neuf ou d’exception' };
      var corps = {
        hp_marli: d.hp_marli, name: d.name, email: d.email, phone: d.phone,
        localisation: (d.adresse ? d.adresse + ', ' : '') + (choix ? choix.commune : ''),
        typeBien: choix ? (choix.type === 'maison' ? 'Maison' : 'Appartement') : '',
        superficie: choix ? String(choix.surface) : '', pieces: choix && choix.pieces ? choix.pieces : '',
        message: (d.projet ? d.projet + '\\n\\n' : '') + 'Demande envoyée depuis l’outil « Combien vaut mon bien ? ».'
          + (choix ? '\\nÉtat indiqué : ' + etats[choix.etat] + '. Fourchette affichée : ' + choix.fourchette + '.' : '')
      };
      fetch('https://marli-backend.onrender.com/form/selling', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign(corps, { origine: { arrivee: location.pathname + location.search, referrer: document.referrer, page: location.pathname } })) })
        .then(function (x) { if (!x.ok) throw new Error(); f.reset(); r.textContent = 'Merci ! Votre demande est bien envoyée. Néné Mar vous rappelle très vite pour convenir d’une visite.'; })
        .catch(function () { r.textContent = 'L’envoi n’a pas abouti. Réessayez ou appelez Néné Mar au ${TEL}.'; })
        .finally(function () { r.hidden = false; b.disabled = false; b.textContent = 'Demander mon estimation offerte'; });
    });
  })();
  </script>`;
  return gabarit({
    url,
    title: 'Combien vaut mon bien ? Estimation immobilière en ligne gratuite | Marli Immobilier',
    description: 'Estimez en ligne le prix de votre appartement ou de votre maison à Besançon, Maîche, dans le Doubs, la Haute-Saône ou le Jura, d’après les ventes notariales récentes. Gratuit et immédiat.',
    h1: 'Combien vaut mon bien ?',
    etiquette: 'Estimation en ligne, gratuite',
    accroche: 'Une première fourchette de prix en quelques secondes, d’après les ventes réelles autour de chez vous.',
    image: `${SITE}/immobilier/besancon.jpg`,
    ld,
    corps,
    script,
  });
}

// ---------- Vendre après une succession (informations vérifiées sur service-public.fr, notaires.fr, impots.gouv.fr, BOFiP, décembre 2026)
export const PAGE_SUCCESSION = 'vendre-apres-une-succession';

export function pageSuccession(biens) {
  const url = `${SITE}/immobilier/${PAGE_SUCCESSION}`;
  const vendus = biens.filter((b) => b.status === 'vendu');
  const image = `${SITE}/immobilier/besancon.jpg`;
  const faq = [
    ['Peut-on vendre avant la fin de la succession ?', 'Oui, sans attendre le partage. Il faut en revanche que le notaire ait établi l’attestation de propriété au nom des héritiers et que tous soient d’accord. La vente peut d’ailleurs servir à régler les droits de succession.'],
    ['Un héritier refuse de vendre, que faire ?', 'La vente d’un bien indivis demande en principe l’accord de tous. Les héritiers qui détiennent au moins les deux tiers des droits peuvent toutefois demander au tribunal d’ordonner la vente, sauf exceptions (démembrement de propriété, héritier absent ou protégé). En cas d’urgence, et dans l’intérêt commun, le juge peut aussi autoriser un héritier à vendre seul.'],
    ['Un héritier peut-il vendre seulement sa part ?', 'Oui. S’il la vend à une personne extérieure, il doit d’abord notifier son projet aux autres héritiers par commissaire de justice, avec le prix et les conditions. Ils ont un mois pour racheter sa part à ces conditions.'],
    ['Faut-il vider la maison avant de vendre ?', 'Ce n’est pas obligatoire, mais un bien vidé et rangé se visite et se vend mieux. Néné Mar vous aide à décider de ce qui vaut la peine d’être fait, et de ce qui ne l’est pas, avant la mise en vente.'],
    ['Y aura-t-il une plus-value à payer ?', 'Pour un bien hérité, la plus-value se calcule à partir de la valeur indiquée dans la déclaration de succession, et la durée de détention court à partir du décès. Si le bien est vendu peu de temps après, à un prix proche de cette valeur, la plus-value est souvent faible. Votre notaire fera le calcul exact.'],
    ['Nous habitons loin de Besançon, comment faire ?', 'C’est fréquent. Néné Mar peut organiser les visites, rencontrer les diagnostiqueurs et suivre le dossier avec le notaire, en vous tenant informés à chaque étape. Vous ne vous déplacez que si vous le souhaitez.'],
  ];
  const ld = [
    fil(url, 'Vendre après une succession'),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Vendre un bien immobilier après une succession à Besançon et dans le Doubs',
      inLanguage: 'fr-FR',
      dateModified: new Date().toISOString().slice(0, 10),
      author: { '@type': 'Organization', name: 'Marli Immobilier', url: SITE },
      publisher: { '@type': 'Organization', name: 'Marli Immobilier', url: SITE },
      mainEntityOfPage: url,
    },
    faqLd(faq),
    agence('Besançon, Doubs, Haute-Saône, Jura'),
  ];
  const corps = `<section>
    <div class="lecture">
      <p>Vendre la maison ou l’appartement d’un parent disparu ne ressemble à aucune autre vente. Il y a les démarches avec le notaire, l’accord entre héritiers, les délais fiscaux, et tout ce que le lieu porte de souvenirs. Cette page rassemble l’essentiel à savoir, dans l’ordre où les choses se présentent.</p>
      <p>Chez Marli Immobilier, nous accompagnons des familles dans ce moment, à Besançon, à Maîche, dans le Doubs, en Haute-Saône et dans le Jura. Néné Mar prend le temps d’écouter, d’expliquer, et de proposer un prix juste qui met tout le monde d’accord.</p>
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">Les étapes</span>
      <h2>Vendre un bien hérité, étape par étape</h2>
      <ol class="etapes">
        <li><strong>Le notaire ouvre la succession</strong>Il identifie les héritiers dans un acte de notoriété, puis établit l’attestation de propriété immobilière, qui transfère le bien du défunt aux héritiers. Elle est publiée au service de la publicité foncière : sans elle, la vente ne peut pas être enregistrée.</li>
        <li><strong>La déclaration de succession, dans les six mois</strong>Pour un décès en France métropolitaine, elle doit être déposée dans les six mois suivant le décès, et les droits de succession sont payés au moment du dépôt. Sous conditions, ce paiement peut être fractionné ou différé : votre notaire vous le dira.</li>
        <li><strong>L’accord entre héritiers</strong>Tant que le partage n’est pas fait, le bien appartient à tous les héritiers ensemble : c’est l’indivision. Le vendre demande en principe l’accord de chacun.</li>
        <li><strong>Une estimation juste</strong>La valeur du bien figure dans la déclaration de succession et sert plus tard de base au calcul de la plus-value. Une estimation argumentée, fondée sur les ventes récentes, aide aussi les héritiers à s’accorder sur un prix.</li>
        <li><strong>La préparation et la vente</strong>Diagnostics obligatoires, tri et vidage si vous le souhaitez, photos, visites, offres, compromis puis acte de vente chez le notaire.</li>
      </ol>
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">Plusieurs héritiers</span>
      <h2>Quand tout le monde n’est pas d’accord</h2>
      <p>La vente d’un bien en indivision exige en principe l’unanimité. Deux voies existent quand elle n’est pas possible : les héritiers qui détiennent au moins les deux tiers des droits peuvent demander au tribunal d’ordonner la vente, et, en cas d’urgence et dans l’intérêt commun, le juge peut autoriser un héritier à vendre seul. Un héritier peut aussi vendre sa propre part, après l’avoir proposée aux autres, ou demander le partage pour sortir de l’indivision.</p>
      <p>Avant d’en arriver là, une estimation claire et partagée suffit souvent à rapprocher les points de vue. Néné Mar peut présenter son estimation à l’ensemble des héritiers, ensemble ou séparément.</p>
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">La fiscalité en bref</span>
      <h2>Ce que la vente peut coûter</h2>
      <p>Pour un bien reçu par succession, la plus-value est la différence entre le prix de vente et la valeur retenue dans la déclaration de succession. La durée de détention, qui réduit l’impôt année après année, se compte à partir du décès. Les frais de vente, comme la commission de l’agence ou les diagnostics, se déduisent du prix de vente sur justificatifs. L’exonération de résidence principale ne vaut que si le bien était la résidence principale de l’héritier qui vend, pas seulement celle du défunt. Votre notaire chiffrera précisément votre situation.</p>
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">Notre accompagnement</span>
      <h2>Ce que Marli Immobilier fait pour vous</h2>
      <ol class="etapes">
        <li><strong>Une estimation offerte et argumentée</strong>Utile pour la déclaration de succession comme pour mettre les héritiers d’accord sur un prix.</li>
        <li><strong>Une seule interlocutrice pour toute la famille</strong>Néné Mar tient chaque héritier informé, et travaille avec votre notaire.</li>
        <li><strong>Des visites sans vous</strong>Si vous habitez loin, nous gardons les clés, organisons les diagnostics et les visites, et vous rendons compte de chacune.</li>
        <li><strong>Le bien raconté avec respect</strong>Chaque maison a une histoire. Nous la présentons avec soin, pour que les acquéreurs la poursuivent.</li>
      </ol>
      ${vendus.length ? `<p>Marli Immobilier a déjà vendu ${vendus.length} biens en Franche-Comté. <a href="${SITE}/immobilier/biens-vendus">Découvrir nos ventes</a>.</p>` : ''}
    </div>
  </section>

  ${blocFormulaire('', 'Faire estimer le bien de la succession')}

  ${blocAvis('Des familles nous ont fait confiance')}

  ${blocFaq(faq)}

  <section>
    <div class="lecture">
      <p class="note">Informations générales à jour en décembre 2026, qui ne remplacent pas les conseils de votre notaire. Sources : <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1296">service-public.gouv.fr, indivision entre héritiers</a> · <a href="https://www.notaires.fr/fr/faq/je-souhaite-vendre-un-bien-immobilier-dont-jai-herite-recemment-un-agent-immobilier-ma-parle-dune-attestation-de-propriete-etablie-par-le-notaire-est-ce-un-document-obligatoire">notaires.fr, attestation de propriété</a> · <a href="https://www.impots.gouv.fr/particulier/questions/dois-je-faire-une-declaration-de-succession-en-cas-de-deces-dun-proche">impots.gouv.fr, déclaration de succession</a> · <a href="https://www.impots.gouv.fr/particulier/plus-values-imposees">impots.gouv.fr, plus-values immobilières</a>.</p>
    </div>
  </section>`;
  return gabarit({
    url,
    title: 'Vendre une maison après une succession à Besançon et dans le Doubs | Marli Immobilier',
    description: 'Vendre un bien hérité à Besançon ou dans le Doubs : attestation du notaire, délai de six mois, accord entre héritiers, plus-value. Les étapes expliquées simplement, et une estimation offerte.',
    h1: 'Vendre un bien après une succession',
    etiquette: 'Succession et héritage',
    accroche: 'Les démarches expliquées simplement, et une seule interlocutrice pour toute la famille.',
    image,
    ld,
    corps,
    script: scriptFormulaire('la page Vendre après une succession'),
  });
}
