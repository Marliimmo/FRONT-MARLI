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

  <section id="formulaire">
    <div class="lecture">
      <span class="etiquette">Estimation offerte</span>
      <h2>Parlez-nous de votre bien</h2>
      <form id="estimation">
        <input type="text" name="hp_marli" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <div class="deux">
          <div><label for="e-lieu">Adresse ou commune *</label><input id="e-lieu" name="localisation" required value="${esc(p.ville)}"></div>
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
    </div>
  </section>

  ${vendus.length ? `<section class="vendus">
    <span class="etiquette">Ils nous ont fait confiance</span>
    <h2>Déjà vendus par Marli Immobilier ${esc(p.zone)}</h2>
    <div class="grille">
      ${vendus.slice(0, 8).map(carte).join('\n      ')}
    </div>
    <div class="boutons"><a class="bouton" href="${SITE}/immobilier/biens-vendus">Tous nos biens vendus</a></div>
  </section>` : ''}

  ${blocFaq(faq)}`;
  const script = `<script>
  (function () {
    var f = document.getElementById('estimation'), r = document.getElementById('retour');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…';
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
      d.message = (d.message ? d.message + '\\n\\n' : '') + 'Demande envoyée depuis la page Estimation ${p.ville}.';
      fetch('https://marli-backend.onrender.com/form/selling', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (x) { if (!x.ok) throw new Error(); f.reset(); r.textContent = 'Merci ! Votre demande est bien envoyée. Néné Mar vous rappelle très vite pour convenir d’une visite.'; })
        .catch(function () { r.textContent = 'L’envoi n’a pas abouti. Réessayez ou appelez Néné Mar au ${TEL}.'; })
        .finally(function () { r.hidden = false; b.disabled = false; b.textContent = 'Demander mon estimation offerte'; });
    });
  })();
  </script>`;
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
