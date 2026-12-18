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

export function pageSecteur(s, biens) {
  const url = `${SITE}/immobilier/${s.slug}`;
  const duSecteur = biens.filter(s.filtre);
  const enVente = duSecteur.filter((b) => b.status === 'disponible' || b.status === 'sous-compromis');
  const vendus = duSecteur.filter((b) => b.status === 'vendu');
  const image = s.image || photoUrl(premierePhoto((enVente[0] || vendus[0] || {})._medias), 1600) || `${SITE}/immobilier/besancon.jpg`;
  const autres = SECTEURS.filter((x) => x.slug !== s.slug);
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Marli Immobilier', item: SITE },
        { '@type': 'ListItem', position: 2, name: `Immobilier ${s.court}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `Biens à vendre : ${s.nom}`,
      itemListElement: enVente.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/bien/${encodeURIComponent(b.ref)}`, name: b.title })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: 'Marli Immobilier',
      url: SITE,
      telephone: '+33688740621',
      address: { '@type': 'PostalAddress', streetAddress: '7 rue Henri Weil', postalCode: '25000', addressLocality: 'Besançon', addressCountry: 'FR' },
      areaServed: s.nom.replace(/^(le|la) /, ''),
    },
  ];
  const vendusTexte = vendus.length > 1 ? `${vendus.length} biens déjà vendus par Marli Immobilier dans ce secteur` : 'Déjà vendus par Marli Immobilier';

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(s.title)}</title>
  <meta name="description" content="${esc(s.description)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index, follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="Marli Immobilier">
  <meta property="og:title" content="${esc(s.h1)}">
  <meta property="og:description" content="${esc(s.description)}">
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
  <header>
    <a class="marque" href="${SITE}/"><img src="/images/marli-logo.png" alt="Marli Immobilier"><span>Passeur d’histoires<br>immobilières</span></a>
    <nav>
      <a href="${SITE}/acheter">Acheter</a>
      <a href="${SITE}/vendre">Vendre</a>
      <a href="${SITE}/avis-de-recherche">Avis de recherche</a>
      <a href="${SITE}/a-propos">L’agence</a>
      <a href="${SITE}/nous-contacter">Contact</a>
    </nav>
  </header>

  <div class="hero">
    <img src="${esc(image)}" alt="">
    <div class="texte">
      <span class="etiquette">Marli Immobilier · ${esc(s.court)}</span>
      <h1>${esc(s.h1)}</h1>
      <p>${esc(s.accroche)}</p>
    </div>
  </div>

  <section>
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
  </section>` : ''}

  <section>
    <div class="lecture">
      <span class="etiquette">Vous vendez ?</span>
      <h2>Une estimation au prix juste, offerte</h2>
      <p>Néné Mar visite votre bien, l’estime à partir des ventes récentes du secteur et vous explique comment elle le présentera. Une seule interlocutrice, de l’estimation à la signature chez le notaire.</p>
      <div class="boutons">
        <a class="bouton plein" href="${SITE}/vendre">Faire estimer mon bien</a>
        <a class="bouton" href="${TEL_LIEN}">${TEL}</a>
      </div>
    </div>
  </section>

  <section>
    <div class="lecture">
      <span class="etiquette">Questions fréquentes</span>
      <h2>Vos questions, nos réponses</h2>
      ${s.faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n      ')}
    </div>
  </section>

  <footer>
    <p class="etiquette">Nos autres secteurs</p>
    <div class="secteurs">
      ${autres.map((x) => `<a href="${SITE}/immobilier/${x.slug}">Immobilier ${esc(x.court)}</a>`).join('\n      ')}
    </div>
    <p>Marli Immobilier, passeur d’histoires immobilières · 7 rue Henri Weil, 25000 Besançon · <a href="${TEL_LIEN}">${TEL}</a> · <a href="mailto:contact@marli-immobilier.com">contact@marli-immobilier.com</a></p>
    <p><a href="${SITE}/honoraires">Honoraires</a> · <a href="${SITE}/mentions-legales">Mentions légales</a></p>
  </footer>
</body>
</html>
`;
}
