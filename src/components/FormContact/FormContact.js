import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import styles from './FormContact.module.scss'
import { origine } from '../../utils/origine'
// import ReCAPTCHA from 'react-google-recaptcha'

function FormContact() {
  // Depuis la page d'un bien (« Organiser une visite »), le message est déjà préparé
  const { state: depuisBien } = useLocation()
  const [titleMessage, setTitleMessage] = useState(
    depuisBien?.reference ? `Visite : ${depuisBien.titre || 'bien'} (réf. ${depuisBien.reference})` : '',
  )
  const [motif, setMotif] = useState('Acheter un bien')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [contenu, setContenu] = useState(
    depuisBien?.reference ? 'Bonjour, je souhaite organiser une visite de ce bien.' : '',
  )
  const [loading, setLoading] = useState(false)
  const [succesSend, setSuccesSend] = useState('')
  // const [isCaptchaVerified, setIsCaptchaVerified] = useState(false)

  // const handleCaptchaChange = (value) => {
  //   if (value) {
  //     setIsCaptchaVerified(true)
  //   } else {
  //     setIsCaptchaVerified(false)
  //   }
  // }

  const SubmitForm = async (e) => {
    e.preventDefault()
    // if (isCaptchaVerified) {
    setLoading(true)
    const data = JSON.stringify({
        hp_marli: e.target.elements?.hp_marli?.value || '',
      origine: origine(),
      titleMessage: titleMessage,
      motif: motif,
      name: name,
      email: email,
      phone: phone,
      contenu: contenu,
    })

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/form/contact-us`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: data,
        },
      )
      if (response.ok) {
        setTimeout(() => {
          const form = document.querySelector('#form')
          form.reset()
          setLoading('')
          setSuccesSend(true)
        }, 1500)
      } else {
        setTimeout(() => {
          setSuccesSend(false)
          setLoading('')
        }, 1500)
      }
    } catch (error) {
      setTimeout(() => {
        setSuccesSend(false)
        setLoading('')
      }, 1500)
      console.log('Erreur lors de l’envoi du formulaire', error)
    }
    // }
  }

  return (
    <div className={styles.allContainer}>
      <form id='form' onSubmit={SubmitForm}>
        {/* Champ piège anti-robot : invisible pour les visiteurs, rempli seulement par les robots */}
        <input
          type='text'
          name='hp_marli'
          tabIndex='-1'
          autoComplete='off'
          aria-hidden='true'
          style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
        />
        <label htmlFor='titleMessage'>Sujet</label> <br />
        <input
          id='titleMessage'
          type='text'
          onChange={(e) => {
            setTitleMessage(e.target.value)
            setSuccesSend('')
          }}
        />{' '}
        <br />
        <div className={styles.twoElement}>
          <label htmlFor='contextMessage'>Votre message concerne*</label> <br />
          <select
            onChange={(e) => {
              setMotif(e.target.value)
              setSuccesSend('')
            }}
            id='contextMessage'
            required
          >
            <option value='Acheter un bien'>Acheter un bien</option>
            <option value="J'ai un bien que l'un de vos clients recherche">
              J’ai un bien que l’un de vos clients recherche
            </option>
            <option value='Autre'>Autre</option>
          </select>
        </div>
        <label htmlFor='name'>Nom et prénom*</label> <br />
        <input
          onChange={(e) => {
            setName(e.target.value)
            setSuccesSend('')
          }}
          type='text'
          id='name'
          required
        />{' '}
        <br />
        <div className={styles.twoElement}>
          <div>
            <label htmlFor='email'>E-mail*</label> <br />
            <input
              onChange={(e) => {
                setEmail(e.target.value)
                setSuccesSend('')
              }}
              id='email'
              type='email'
              required
            />
          </div>
          <div>
            <label htmlFor='phone'>Téléphone*</label> <br />
            <input
              onChange={(e) => {
                setPhone(e.target.value)
                setSuccesSend('')
              }}
              type='number'
              id='phone'
              min='0'
              required
            />
          </div>
        </div>
        <textarea
          onChange={(e) => {
            setContenu(e.target.value)
            setSuccesSend('')
          }}
          rows='5'
          placeholder='Votre message*'
          required
        ></textarea>
        <br />
        {/* <p style={{ margin: '-10px 0px 25px 0px' }}>
          <ReCAPTCHA
            sitekey='6LdbqX4pAAAAANfZdwd_HnsBnkO0fbocvoX2d1kv'
            onChange={handleCaptchaChange}
          />
        </p> */}
        <button
          // style={!isCaptchaVerified ? { backgroundColor: 'gray' } : {}}
          type='submit'
        >
          {loading ? 'Envoi en cours…' : 'Envoyer'}
        </button>
        <div
          style={
            succesSend === false
              ? { borderLeft: '2px solid #C9824F', backgroundColor: '#2A2A2A' }
              : succesSend === true
                ? { borderLeft: '2px solid #FFFFFF', backgroundColor: '#2A2A2A' }
                : {}
          }
          className={styles.MessageFeedBack}
        >
          {succesSend === false
            ? 'Oups, une erreur s’est produite. Vérifiez votre adresse e-mail et réessayez.'
            : succesSend === true
              ? 'Merci, votre message a bien été envoyé. Nous vous répondons rapidement.'
              : null}
        </div>
      </form>
    </div>
  )
}

export default FormContact
