import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './DemandeVisite.module.scss'
import { origine } from '../../utils/origine'

const API = process.env.REACT_APP_API_URL
const TELEPHONE = '06 88 74 06 21'
const TELEPHONE_LIEN = 'tel:+33688740621'

const FINANCEMENTS = ['Prêt accordé', 'Prêt en cours d’étude', 'Achat comptant', 'Pas encore étudié']
const PROJETS = ['Résidence principale', 'Résidence secondaire', 'Investissement locatif']
const VENTES = ['Non', 'Oui, déjà vendu', 'Oui, en cours de vente', 'Oui, pas encore mis en vente']
const DELAIS = ['Dès que possible', 'D’ici 3 mois', 'D’ici 6 mois', 'Plus tard']

const jourDe = (iso) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date(iso))
const heureDe = (iso) =>
  new Date(iso).toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }).replace(':', ' h ')
const libelleJour = (iso, options) => new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', ...options })
export const quandVisite = (iso) =>
  `${libelleJour(iso, { weekday: 'long', day: 'numeric', month: 'long' })} à ${heureDe(iso)}`

// Fenêtre de demande de visite : créneau, projet, coordonnées.
function DemandeVisite({ reference, titre, fermer }) {
  const [etape, setEtape] = useState(1)
  const [creneaux, setCreneaux] = useState(null)
  const [erreurCreneaux, setErreurCreneaux] = useState(false)
  const [lent, setLent] = useState(false)
  const [jour, setJour] = useState(null)
  const [creneau, setCreneau] = useState(null)
  const [projet, setProjet] = useState({ budget: '', financement: '', projet: '', vente: '', delai: '', criteres: '' })
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '' })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [jeton, setJeton] = useState(null)

  const charger = () => {
    setErreurCreneaux(false)
    setCreneaux(null)
    setLent(false)
    const minuterie = setTimeout(() => setLent(true), 4000)
    fetch(`${API}/visite/creneaux`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setCreneaux(d.actif === false ? [] : d.creneaux || []))
      .catch(() => setErreurCreneaux(true))
      .finally(() => clearTimeout(minuterie))
  }

  useEffect(() => {
    charger()
    const echap = (e) => e.key === 'Escape' && fermer()
    document.addEventListener('keydown', echap)
    const defilement = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', echap)
      document.body.style.overflow = defilement
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // créneaux regroupés par jour
  const jours = useMemo(() => {
    const groupes = new Map()
    ;(creneaux || []).forEach((c) => {
      const j = jourDe(c)
      if (!groupes.has(j)) groupes.set(j, [])
      groupes.get(j).push(c)
    })
    return [...groupes.entries()].map(([cle, liste]) => ({ cle, liste }))
  }, [creneaux])

  useEffect(() => {
    if (jours.length && !jour) setJour(jours[0].cle)
  }, [jours, jour])

  const duJour = jours.find((j) => j.cle === jour)
  const maj = (setter) => (e) => setter((v) => ({ ...v, [e.target.name]: e.target.value }))

  const envoyer = async (e) => {
    e.preventDefault()
    setErreur('')
    setEnvoi(true)
    try {
      const r = await fetch(`${API}/visite/demande`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ref: reference,
          creneau,
          ...projet,
          ...contact,
          hp_marli: e.target.elements?.hp_marli?.value || '',
          origine: origine(),
        }),
      })
      const d = await r.json().catch(() => ({}))
      if (r.ok) {
        setJeton(d.jeton || null)
        setEtape(4)
      } else if (r.status === 409) {
        setErreur(d.message || 'Ce créneau vient d’être pris.')
        setCreneau(null)
        setJour(null)
        setEtape(1)
        charger()
      } else {
        setErreur(d.message || 'L’envoi n’a pas abouti. Réessayez ou appelez-nous.')
      }
    } catch (err) {
      setErreur('L’envoi n’a pas abouti. Vérifiez votre connexion ou appelez-nous.')
    }
    setEnvoi(false)
  }

  return (
    <div className={styles.fond} role='dialog' aria-modal='true' aria-label='Demande de visite'>
      <div className={styles.barre}>
        <span>{etape < 4 ? `Demande de visite · ${etape} / 3` : 'Demande envoyée'}</span>
        <button type='button' onClick={fermer} aria-label='Fermer'>
          ✕
        </button>
      </div>

      <div className={styles.contenu}>
        <span className='etiquette'>{titre}</span>

        {etape === 1 && (
          <>
            <h2 className={styles.titre}>Choisissez votre créneau</h2>
            {erreur && <p className={styles.erreur}>{erreur}</p>}
            {!creneaux && !erreurCreneaux && (
              <p className={styles.info}>
                {lent ? 'Un instant, nous consultons l’agenda de Néné…' : 'Chargement des disponibilités…'}
              </p>
            )}
            {erreurCreneaux && (
              <div className={styles.info}>
                <p>Les disponibilités ne se sont pas affichées.</p>
                <button type='button' className='bouton-contour' onClick={charger}>
                  Réessayer
                </button>
                <p>
                  Ou appelez Néné directement au <a href={TELEPHONE_LIEN}>{TELEPHONE}</a>.
                </p>
              </div>
            )}
            {creneaux && creneaux.length === 0 && (
              <div className={styles.info}>
                <p>Aucun créneau n’est ouvert en ligne pour le moment.</p>
                <p>
                  Appelez Néné au <a href={TELEPHONE_LIEN}>{TELEPHONE}</a> ou{' '}
                  <Link to='/nous-contacter' state={{ reference, titre }} onClick={fermer}>
                    écrivez-nous
                  </Link>
                  .
                </p>
              </div>
            )}
            {jours.length > 0 && (
              <>
                <div className={styles.jours}>
                  {jours.map((j) => (
                    <button
                      key={j.cle}
                      type='button'
                      className={j.cle === jour ? `${styles.jour} ${styles.choisi}` : styles.jour}
                      onClick={() => {
                        setJour(j.cle)
                        setCreneau(null)
                      }}
                    >
                      <span>{libelleJour(j.liste[0], { weekday: 'short' })}</span>
                      <strong>{libelleJour(j.liste[0], { day: 'numeric' })}</strong>
                      <span>{libelleJour(j.liste[0], { month: 'short' })}</span>
                    </button>
                  ))}
                </div>
                {duJour && (
                  <div className={styles.heures}>
                    {duJour.liste.map((c) => (
                      <button
                        key={c}
                        type='button'
                        className={c === creneau ? `${styles.heure} ${styles.choisi}` : styles.heure}
                        onClick={() => setCreneau(c)}
                      >
                        {heureDe(c)}
                      </button>
                    ))}
                  </div>
                )}
                <div className={styles.actions}>
                  <button type='button' className='bouton-plein' disabled={!creneau} onClick={() => setEtape(2)}>
                    {creneau ? `Continuer · ${quandVisite(creneau)}` : 'Choisissez un horaire'}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {etape === 2 && (
          <form
            className={styles.formulaire}
            onSubmit={(e) => {
              e.preventDefault()
              setEtape(3)
            }}
          >
            <h2 className={styles.titre}>Parlez-nous de votre projet</h2>
            <p className={styles.info}>Ces informations permettent à Néné de préparer votre visite.</p>
            <div className={styles.deux}>
              <div>
                <label htmlFor='v-budget'>Votre budget *</label>
                <input id='v-budget' name='budget' required placeholder='ex. 250 000 €' value={projet.budget} onChange={maj(setProjet)} />
              </div>
              <div>
                <label htmlFor='v-financement'>Financement *</label>
                <select id='v-financement' name='financement' required value={projet.financement} onChange={maj(setProjet)}>
                  <option value=''>Choisir</option>
                  {FINANCEMENTS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor='v-projet'>Votre projet *</label>
                <select id='v-projet' name='projet' required value={projet.projet} onChange={maj(setProjet)}>
                  <option value=''>Choisir</option>
                  {PROJETS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor='v-vente'>Un bien à vendre avant ?</label>
                <select id='v-vente' name='vente' value={projet.vente} onChange={maj(setProjet)}>
                  <option value=''>Choisir</option>
                  {VENTES.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor='v-delai'>Votre échéance</label>
                <select id='v-delai' name='delai' value={projet.delai} onChange={maj(setProjet)}>
                  <option value=''>Choisir</option>
                  {DELAIS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <label htmlFor='v-criteres'>Ce que vous recherchez</label>
            <textarea
              id='v-criteres'
              name='criteres'
              placeholder='Nombre de chambres, extérieur, secteur, ce qui compte pour vous…'
              value={projet.criteres}
              onChange={maj(setProjet)}
            />
            <div className={styles.actions}>
              <button type='button' className='bouton-contour' onClick={() => setEtape(1)}>
                Retour
              </button>
              <button type='submit' className='bouton-plein'>
                Continuer
              </button>
            </div>
          </form>
        )}

        {etape === 3 && (
          <form className={styles.formulaire} onSubmit={envoyer}>
            <input
              type='text'
              name='hp_marli'
              tabIndex='-1'
              autoComplete='off'
              aria-hidden='true'
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
            />
            <h2 className={styles.titre}>Vos coordonnées</h2>
            <p className={styles.info}>Visite demandée le {quandVisite(creneau)}.</p>
            <div className={styles.deux}>
              <div>
                <label htmlFor='v-nom'>Nom et prénom *</label>
                <input id='v-nom' name='name' required autoComplete='name' value={contact.name} onChange={maj(setContact)} />
              </div>
              <div>
                <label htmlFor='v-tel'>Téléphone *</label>
                <input id='v-tel' name='phone' type='tel' required autoComplete='tel' value={contact.phone} onChange={maj(setContact)} />
              </div>
            </div>
            <label htmlFor='v-email'>E-mail *</label>
            <input id='v-email' name='email' type='email' required autoComplete='email' value={contact.email} onChange={maj(setContact)} />
            <label htmlFor='v-message'>Un mot pour Néné</label>
            <textarea id='v-message' name='message' value={contact.message} onChange={maj(setContact)} />
            <p className={styles.mention}>
              Vos informations servent uniquement à organiser cette visite avec Marli Immobilier. Elles ne sont jamais transmises à des tiers.
            </p>
            {erreur && <p className={styles.erreur}>{erreur}</p>}
            <div className={styles.actions}>
              <button type='button' className='bouton-contour' onClick={() => setEtape(2)}>
                Retour
              </button>
              <button type='submit' className='bouton-plein' disabled={envoi}>
                {envoi ? 'Envoi…' : 'Envoyer ma demande'}
              </button>
            </div>
          </form>
        )}

        {etape === 4 && (
          <div className={styles.merci}>
            <h2 className={styles.titre}>Merci, votre demande est envoyée</h2>
            <p>
              Visite demandée le <strong>{quandVisite(creneau)}</strong>. Néné la confirme au plus vite et vous recevez un e-mail
              dès qu’elle a répondu.
            </p>
            <div className={styles.actions}>
              {jeton && (
                <Link to={`/visite/${jeton}`} className='bouton-contour' onClick={fermer}>
                  Suivre ma demande
                </Link>
              )}
              <button type='button' className='bouton-plein' onClick={fermer}>
                Revenir au bien
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DemandeVisite
