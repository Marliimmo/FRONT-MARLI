// Chargement des biens en deux temps :
// 1. la copie /biens/biens.json, servie tout de suite par Vercel (mise à jour chaque heure) ;
// 2. les données en direct du backend Render, qui peut mettre jusqu'à une minute à se réveiller.
// La page s'affiche avec la copie, puis se met à jour en silence quand le backend répond.

const API = process.env.REACT_APP_API_URL

let copie = null
let direct = null

function chargerCopie() {
  if (!copie) {
    copie = fetch('/biens/biens.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => (Array.isArray(d) ? d : []))
      .catch(() => [])
  }
  return copie
}

function chargerDirect() {
  if (!direct) {
    direct = fetch(`${API}/bien/all-biens?filter&triPar=croissant&page=1&pageSize=1000`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && Array.isArray(d.biens) ? d.biens : null))
      .catch(() => null)
      .then((liste) => {
        if (!liste) direct = null // nouvel essai à la prochaine page
        return liste
      })
  }
  return direct
}

// Appelle rappel(liste) avec la copie puis avec les données à jour, et fin() quand tout est chargé.
// Renvoie une fonction d'arrêt à appeler au démontage du composant.
export function suivreBiens(rappel, fin) {
  let actif = true
  let aJour = false
  const p1 = chargerCopie().then((liste) => {
    if (actif && !aJour && liste.length) rappel(liste)
  })
  const p2 = chargerDirect().then((liste) => {
    if (actif && liste) {
      aJour = true
      rappel(liste)
    }
  })
  Promise.all([p1, p2]).then(() => {
    if (actif && fin) fin()
  })
  return () => {
    actif = false
  }
}

// La copie seule, pour afficher un bien sans attendre
export function bienDeLaCopie(ref) {
  return chargerCopie().then((liste) => liste.find((b) => b.ref === ref) || null)
}
