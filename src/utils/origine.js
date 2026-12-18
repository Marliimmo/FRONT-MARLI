// Origine du visiteur, jointe aux demandes envoyées par les formulaires :
// page d'arrivée sur le site (avec ses paramètres de campagne) et site d'où il vient.
// Gardée en mémoire le temps de la visite seulement : rien n'est écrit sur l'appareil du visiteur.
const ARRIVEE = typeof window !== 'undefined' ? window.location.pathname + window.location.search : ''
const REFERRER = typeof document !== 'undefined' ? document.referrer : ''

export const origine = () => ({
  arrivee: ARRIVEE,
  referrer: REFERRER,
  page: typeof window !== 'undefined' ? window.location.pathname : '',
})
