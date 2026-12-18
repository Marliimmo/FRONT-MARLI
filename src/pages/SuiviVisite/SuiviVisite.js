import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import styles from './SuiviVisite.module.scss'
import { quandVisite } from '../../components/Refonte/DemandeVisite'

const API = process.env.REACT_APP_API_URL
const TELEPHONE = '06 88 74 06 21'
const TELEPHONE_LIEN = 'tel:+33688740621'

// Page personnelle de l'acquéreur (lien reçu par e-mail) : état de sa demande de visite
function SuiviVisite() {
  const { jeton } = useParams()
  const [visite, setVisite] = useState(null)
  const [etat, setEtat] = useState('chargement')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    fetch(`${API}/visite/suivi/${encodeURIComponent(jeton)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((v) => {
        setVisite(v)
        setEtat('')
      })
      .catch((s) => setEtat(s === 404 ? 'introuvable' : 'erreur'))
  }, [jeton])

  const repondre = async (action, sansQuestion = false) => {
    if (action === 'annuler' && !sansQuestion && !window.confirm('Annuler votre demande de visite ?')) return
    setEnvoi(true)
    try {
      const r = await fetch(`${API}/visite/suivi/${encodeURIComponent(jeton)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (r.ok) setVisite(await r.json())
      else setEtat('erreur')
    } catch (e) {
      setEtat('erreur')
    }
    setEnvoi(false)
  }

  const lienBien = visite ? `/bien/${encodeURIComponent(visite.ref)}` : '/acheter'
  const avenir = visite && new Date(visite.creneau) > new Date()

  return (
    <section className={styles.page}>
      <Helmet>
        <title>Votre visite · Marli Immobilier</title>
        <meta name='robots' content='noindex, nofollow' />
      </Helmet>
      <div className={styles.cadre}>
        <span className='etiquette'>Votre demande de visite</span>

        {etat === 'chargement' && <p className={styles.texte}>Chargement…</p>}
        {etat === 'introuvable' && (
          <>
            <h1 className={styles.titre}>Demande introuvable</h1>
            <p className={styles.texte}>
              Ce lien ne correspond à aucune demande. Appelez Néné au <a href={TELEPHONE_LIEN}>{TELEPHONE}</a>.
            </p>
          </>
        )}
        {etat === 'erreur' && (
          <>
            <h1 className={styles.titre}>Un souci technique</h1>
            <p className={styles.texte}>
              Réessayez dans un instant ou appelez Néné au <a href={TELEPHONE_LIEN}>{TELEPHONE}</a>.
            </p>
          </>
        )}

        {etat === '' && visite && (
          <>
            <h1 className={styles.titre}>{visite.titre}</h1>

            {visite.statut === 'en_attente' && (
              <p className={styles.texte}>
                Bonjour {visite.name}, votre demande pour le <strong>{quandVisite(visite.creneau)}</strong> est bien reçue. Néné la
                confirme au plus vite, vous recevrez un e-mail.
              </p>
            )}
            {visite.statut === 'confirmee' && (
              <p className={styles.texte}>
                Votre visite est <strong>confirmée</strong> le <strong>{quandVisite(visite.creneau)}</strong>.
              </p>
            )}
            {visite.statut === 'proposee' && (
              <p className={styles.texte}>
                Le créneau demandé n’est pas disponible. Néné vous propose le{' '}
                <strong>{quandVisite(visite.creneauPropose)}</strong>.
              </p>
            )}
            {visite.statut === 'refusee' && (
              <p className={styles.texte}>Nous ne pouvons malheureusement pas donner suite à cette demande de visite.</p>
            )}
            {visite.statut === 'annulee' && <p className={styles.texte}>Cette visite est annulée.</p>}

            {visite.messageAgence && <blockquote className={styles.message}>{visite.messageAgence}</blockquote>}

            <div className={styles.actions}>
              {visite.statut === 'proposee' && (
                <>
                  <button type='button' className='bouton-plein' disabled={envoi} onClick={() => repondre('accepter')}>
                    J’accepte ce créneau
                  </button>
                  <Link to={`${lienBien}?visite=1`} className='bouton-contour' onClick={() => repondre('annuler', true)}>
                    Choisir un autre créneau
                  </Link>
                </>
              )}
              {['en_attente', 'confirmee'].includes(visite.statut) && avenir && (
                <button type='button' className='bouton-contour' disabled={envoi} onClick={() => repondre('annuler')}>
                  Annuler ma visite
                </button>
              )}
              {['refusee', 'annulee'].includes(visite.statut) && (
                <Link to={`${lienBien}?visite=1`} className='bouton-plein'>
                  Demander un autre créneau
                </Link>
              )}
              <Link to={lienBien} className='lien-souligne'>
                Revoir le bien
              </Link>
            </div>
            <p className={styles.aide}>
              Une question ? Néné Mar, <a href={TELEPHONE_LIEN}>{TELEPHONE}</a>
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export default SuiviVisite
