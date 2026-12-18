// Surveillance quotidienne du site Marli Immobilier.
// Lancé chaque matin par .github/workflows/surveillance.yml (et à la demande).
// Écrit rapport.md et rapport.json ; sort en erreur (code 1) s'il reste un problème bloquant.
//
// Réparations automatiques, quand les secrets correspondants existent dans le dépôt :
//   RENDER_DEPLOY_HOOK : redémarre le backend Render s'il ne répond plus ;
//   CRONJOB_API_KEY    : réactive le ping anti-veille de cron-job.org s'il a été désactivé.

import fs from 'node:fs'
import tls from 'node:tls'

const SITE = process.env.MARLI_SITE_URL || 'https://marli-immobilier.com'
const API = process.env.MARLI_API_URL || 'https://marli-backend.onrender.com'
const DASHBOARD = process.env.MARLI_DASHBOARD_URL || 'https://marli-dashboard-zeta.vercel.app'
const PAGES = ['/', '/acheter', '/vendre', '/avis-de-recherche', '/actualite', '/a-propos', '/nous-contacter', '/honoraires', '/mentions-legales', '/sitemap.xml', '/robots.txt', '/rss.xml', '/immobilier/besancon', '/immobilier/maiche-haut-doubs', '/immobilier/doubs', '/immobilier/haute-saone', '/immobilier/jura', '/immobilier/biens-vendus', '/immobilier/estimation-besancon', '/immobilier/estimation-maiche', '/immobilier/combien-vaut-mon-bien', '/immobilier/prix-immobilier-besancon', '/immobilier/prix-immobilier-maiche', '/immobilier/vendre-apres-une-succession', '/donnees/prix.json']

const erreurs = []
const alertes = []
const reparations = []
const infos = []
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

async function demander(url, { methode = 'GET', delai = 30_000, essais = 2 } = {}) {
  let derniere
  for (let i = 0; i < essais; i++) {
    try {
      const r = await fetch(url, { method: methode, redirect: 'follow', signal: AbortSignal.timeout(delai), headers: { 'User-Agent': 'Marli-surveillance/1.0' } })
      if (r.ok || i === essais - 1) return r
      derniere = new Error(`HTTP ${r.status}`)
    } catch (e) {
      derniere = e
    }
    await dormir(5_000)
  }
  throw derniere
}

// 1. Le backend (Render, offre gratuite : peut mettre une minute à se réveiller)
async function backendEnVie() {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(`${API}/health`, { signal: AbortSignal.timeout(90_000) })
      if (r.ok) return true
      infos.push(`Backend : /health a répondu ${r.status} (essai ${i + 1}/6)`)
    } catch (e) {
      infos.push(`Backend : /health sans réponse (essai ${i + 1}/6) : ${e.message}`)
    }
    await dormir(30_000)
  }
  return false
}

async function verifierBackend() {
  let ok = await backendEnVie()
  if (!ok && process.env.RENDER_DEPLOY_HOOK) {
    try {
      await fetch(process.env.RENDER_DEPLOY_HOOK, { method: 'POST', signal: AbortSignal.timeout(30_000) })
      reparations.push('Backend injoignable : redémarrage demandé à Render (deploy hook).')
      await dormir(240_000)
      ok = await backendEnVie()
    } catch (e) {
      alertes.push(`Le redémarrage automatique de Render a échoué : ${e.message}`)
    }
  }
  if (!ok) erreurs.push(`Le backend (${API}) ne répond pas : les biens, les formulaires et le dashboard sont indisponibles.`)
  return ok
}

// 2. Les données : biens, photos, avis de recherche, avis clients, articles du dashboard
async function verifierDonnees() {
  const r = await demander(`${API}/bien/all-biens?filter&triPar=croissant&page=1&pageSize=1000`, { delai: 90_000 })
  if (!r.ok) {
    erreurs.push(`Liste des biens indisponible (HTTP ${r.status}).`)
    return []
  }
  const biens = (await r.json()).biens || []
  const enVente = biens.filter((b) => b.status === 'disponible' || b.status === 'sous-compromis')
  infos.push(`${biens.length} biens en base, dont ${enVente.length} en vente ou sous compromis.`)
  if (!biens.length) erreurs.push('Aucun bien renvoyé par le backend.')

  for (const b of enVente) {
    const nom = `« ${b.title} » (réf. ${b.ref})`
    const photo = b?._medias?.image_galerie_0?.url
    if (!photo) {
      erreurs.push(`${nom} n'a pas de photo de couverture.`)
      continue
    }
    const url = photo.startsWith('http') ? photo : `${API}/bien/images/imagesBienMarli/${photo.replace(/^imagesBienMarli\//, '')}`
    try {
      const p = await demander(url, { methode: 'HEAD', delai: 20_000 })
      if (!p.ok) erreurs.push(`${nom} : la photo de couverture ne s'affiche pas (HTTP ${p.status}).`)
    } catch (e) {
      erreurs.push(`${nom} : la photo de couverture ne répond pas (${e.message}).`)
    }
    if (typeof b.prix !== 'number' || b.prix <= 0) alertes.push(`${nom} n'a pas de prix.`)
    if (!b.localisation || !String(b.localisation).trim()) alertes.push(`${nom} n'a pas de localisation.`)
    if (!b.histoire || String(b.histoire).trim().length < 80) alertes.push(`${nom} a une histoire vide ou très courte.`)
    try {
      const f = await demander(`${API}/bien/get-one?ref=${encodeURIComponent(b.ref)}`)
      if (!f.ok) erreurs.push(`${nom} : la fiche du bien ne s'ouvre pas (HTTP ${f.status}).`)
    } catch (e) {
      erreurs.push(`${nom} : la fiche du bien ne répond pas (${e.message}).`)
    }
  }

  for (const [chemin, libelle] of [['/bien/get-wanteds', 'avis de recherche'], ['/user/reviews', 'avis clients'], ['/article/get-articles', 'articles du dashboard'], ['/visite/creneaux', 'créneaux de visite en ligne']]) {
    try {
      const x = await demander(`${API}${chemin}`)
      if (!x.ok) erreurs.push(`Les ${libelle} sont indisponibles (HTTP ${x.status}).`)
    } catch (e) {
      erreurs.push(`Les ${libelle} ne répondent pas (${e.message}).`)
    }
  }
  return enVente
}

// 3. Le site public, le dashboard, les articles
async function verifierSite(enVente) {
  for (const p of PAGES) {
    try {
      const r = await demander(SITE + p)
      if (!r.ok) erreurs.push(`La page ${SITE}${p} répond ${r.status}.`)
      else if (p.startsWith('/immobilier/') && !(await r.text()).includes('application/ld+json')) erreurs.push(`La page ${SITE}${p} n'affiche pas son contenu de référencement.`)
    } catch (e) {
      erreurs.push(`La page ${SITE}${p} ne répond pas (${e.message}).`)
    }
  }
  for (const b of enVente) {
    try {
      const r = await demander(`${SITE}/bien/${b.ref}`)
      if (!r.ok) erreurs.push(`La page du bien « ${b.title} » répond ${r.status}.`)
    } catch (e) {
      erreurs.push(`La page du bien « ${b.title} » ne répond pas (${e.message}).`)
    }
  }
  try {
    const r = await demander(`${SITE}/biens/biens.json`)
    const copie = await r.json()
    if (!Array.isArray(copie) || !copie.length) erreurs.push('La copie des biens (/biens/biens.json) est vide : les pages des biens attendront le backend.')
    else infos.push(`Copie des biens servie par Vercel : ${copie.length} biens.`)
  } catch (e) {
    erreurs.push(`La copie des biens (/biens/biens.json) est illisible (${e.message}) : les pages des biens attendront le backend.`)
  }
  try {
    const r = await demander(DASHBOARD)
    if (!r.ok) erreurs.push(`Le dashboard répond ${r.status}.`)
  } catch (e) {
    erreurs.push(`Le dashboard ne répond pas (${e.message}).`)
  }
  try {
    const r = await demander(`${SITE}/articles/articles.json`)
    const articles = await r.json()
    infos.push(`${articles.length} articles publiés.`)
    for (const a of articles) {
      for (const [url, quoi] of [[a.link, 'page'], [a.urlImage, 'photo']]) {
        if (!url) continue
        const complet = url.startsWith('http') ? url : SITE + url
        try {
          const x = await demander(complet, { methode: 'HEAD' })
          if (!x.ok) erreurs.push(`Article « ${a.title} » : la ${quoi} répond ${x.status}.`)
        } catch (e) {
          erreurs.push(`Article « ${a.title} » : la ${quoi} ne répond pas (${e.message}).`)
        }
      }
    }
  } catch (e) {
    erreurs.push(`La liste des articles est illisible (${e.message}).`)
  }
}

// 4. Le certificat HTTPS du site
function verifierCertificat() {
  return new Promise((resolve) => {
    const s = tls.connect(443, 'marli-immobilier.com', { servername: 'marli-immobilier.com', timeout: 15_000 }, () => {
      const fin = new Date(s.getPeerCertificate().valid_to)
      const jours = Math.round((fin - Date.now()) / 86_400_000)
      if (jours < 7) erreurs.push(`Le certificat HTTPS expire dans ${jours} jour(s).`)
      else if (jours < 15) alertes.push(`Le certificat HTTPS expire dans ${jours} jours (normalement renouvelé automatiquement par Vercel).`)
      s.end()
      resolve()
    })
    s.on('error', (e) => {
      erreurs.push(`Connexion HTTPS impossible (${e.message}).`)
      resolve()
    })
    s.on('timeout', () => {
      s.destroy()
      alertes.push('Le contrôle du certificat HTTPS a expiré.')
      resolve()
    })
  })
}

// 5. Le ping anti-veille de cron-job.org (désactivé automatiquement après trop d'échecs)
async function verifierCronJob() {
  const cle = process.env.CRONJOB_API_KEY
  if (!cle) return
  try {
    const r = await fetch('https://api.cron-job.org/jobs', { headers: { Authorization: `Bearer ${cle}` }, signal: AbortSignal.timeout(20_000) })
    const { jobs = [] } = await r.json()
    for (const j of jobs.filter((x) => String(x.url).includes('marli-backend'))) {
      if (!j.enabled) {
        const p = await fetch(`https://api.cron-job.org/jobs/${j.jobId}`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ job: { enabled: true } }),
          signal: AbortSignal.timeout(20_000),
        })
        if (p.ok) reparations.push(`Ping anti-veille « ${j.title} » réactivé sur cron-job.org.`)
        else alertes.push(`Impossible de réactiver le ping « ${j.title} » sur cron-job.org (HTTP ${p.status}).`)
      }
    }
  } catch (e) {
    alertes.push(`Contrôle de cron-job.org impossible (${e.message}).`)
  }
}

const debut = Date.now()
const backendOk = await verifierBackend()
const enVente = backendOk ? await verifierDonnees() : []
await verifierSite(enVente)
await verifierCertificat()
await verifierCronJob()

const statut = erreurs.length ? 'probleme' : alertes.length ? 'alerte' : 'ok'
const rapport = {
  date: new Date().toISOString(),
  statut,
  duree_s: Math.round((Date.now() - debut) / 1000),
  erreurs,
  alertes,
  reparations,
  infos,
}
const liste = (titre, l) => (l.length ? `\n### ${titre}\n${l.map((x) => `- ${x}`).join('\n')}\n` : '')
const md =
  `## Surveillance Marli : ${statut === 'ok' ? 'tout fonctionne' : statut === 'alerte' ? 'à surveiller' : 'problème détecté'}\n` +
  liste('Problèmes', erreurs) +
  liste('À surveiller', alertes) +
  liste('Réparations automatiques', reparations) +
  liste('Informations', infos)
fs.writeFileSync('rapport.json', JSON.stringify(rapport, null, 2))
fs.writeFileSync('rapport.md', md)
console.log(md)
process.exit(erreurs.length ? 1 : 0)
