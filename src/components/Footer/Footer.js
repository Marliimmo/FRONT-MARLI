import React from 'react'
import { Link } from 'react-router-dom'
import styles from './Footer.module.scss'
import Logo from '../../assets/images/marli-logo.png'

function Footer() {
  return (
    <footer className={styles.piedDePage}>
      <div className={styles.haut}>
        <Link to='/' className={styles.marque} aria-label='Marli Immobilier, accueil'>
          <img src={Logo} alt='Logo Marli' />
          <span>Passeur d’histoires immobilières</span>
        </Link>

        <div className={styles.colonnes}>
          <div className={styles.colonne}>
            <span className='etiquette'>Nous joindre</span>
            <a href='tel:+33688740621'>06 88 74 06 21</a>
            <a href='mailto:contact@marli-immobilier.com'>contact@marli-immobilier.com</a>
            <a href='https://maps.app.goo.gl/CDSUa2ktTnv4gJGQ9' target='_blank' rel='noreferrer'>
              7 rue Henri Weil, 25000 Besançon
            </a>
          </div>

          <div className={styles.colonne}>
            <span className='etiquette'>Nos secteurs</span>
            {/* pages de référencement local, en HTML statique : liens classiques (rechargement complet) */}
            <a href='/immobilier/besancon'>Besançon et le Grand Besançon</a>
            <a href='/immobilier/maiche-haut-doubs'>Maîche et le Haut-Doubs</a>
            <a href='/immobilier/doubs'>Tout le Doubs</a>
            <a href='/immobilier/haute-saone'>Haute-Saône</a>
            <a href='/immobilier/jura'>Jura, jusqu’à Lons-le-Saunier</a>
            <a href='/immobilier/prix-immobilier-besancon'>Prix immobilier à Besançon</a>
            <a href='/immobilier/prix-immobilier-maiche'>Prix immobilier à Maîche</a>
          </div>

          <div className={styles.colonne}>
            <span className='etiquette'>Infos utiles</span>
            <a href='/immobilier/combien-vaut-mon-bien'>Combien vaut mon bien ?</a>
            <a href='/immobilier/estimation-besancon'>Estimation offerte</a>
            <a href='/immobilier/biens-vendus'>Nos biens vendus</a>
            <a href='/immobilier/vendre-apres-une-succession'>Vendre après une succession</a>
            <Link to='/honoraires'>Nos honoraires</Link>
            <Link to='/a-propos'>L’agence</Link>
            <Link to='/nous-contacter'>Nous contacter</Link>
            <Link to='/mentions-legales'>Mentions légales</Link>
          </div>

          <div className={styles.colonne}>
            <span className='etiquette'>Nous suivre</span>
            <a href='https://www.facebook.com/marli.immobilier' target='_blank' rel='noreferrer'>
              Facebook
            </a>
            <a href='https://www.linkedin.com/company/marli-immobilier' target='_blank' rel='noreferrer'>
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div className={styles.bas}>
        <span>© {new Date().getFullYear()} Marli Immobilier · Besançon, Franche-Comté</span>
        <span>
          Photos :{' '}
          <a href='https://jacophottot.my.canva.site/photos' target='_blank' rel='noreferrer'>
            Jean-Claude Jacottot
          </a>
        </span>
      </div>
    </footer>
  )
}

export default Footer
