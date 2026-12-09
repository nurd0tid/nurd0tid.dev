import React from 'react'

import netlify from '../assets/netlify.png'
import gatsby from '../assets/gatsby.png'
import github from '../assets/nav-github.png'
import { Rss } from '../assets/Rss'
import { GitHub } from '../assets/GitHub'
import { LinkedIn } from '../assets/LinkedIn'
import { Heart } from '../assets/Heart'

const links = [
  { url: 'https://github.com/nurd0tid', label: 'GitHub', Icon: GitHub },
  {
    url: 'https://www.linkedin.com/in/nurd0tid112/',
    label: 'LinkedIn',
    Icon: LinkedIn,
  },
  { url: '/rss.xml', label: 'RSS', Icon: Rss },
]

const madeWithLinks = [
  { url: 'https://www.gatsbyjs.com', label: 'Gatsby', icon: gatsby },
  { url: 'https://github.com/nurd0tid', label: 'GitHub', icon: github },
  { url: 'https://www.netlify.com', label: 'Netlify', icon: netlify },
]

export const Footer = () => {
  return (
    <footer className="footer">
      <section className="footer-section">
        <nav className="footer-menu">
          {links.map((link) => (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              key={link.url}
              className="footer-link"
            >
              <link.Icon size={15} />
              {link.label}
            </a>
          ))}
        </nav>
        <nav className="footer-menu-buttons">
          {madeWithLinks.map((link) => (
            <a
              href={link.url}
              title={link.label}
              target="_blank"
              rel="noopener noreferrer"
              key={link.url}
              className="button small"
            >
              <img src={link.icon} alt="" />
              <span>{link.label}</span>
            </a>
          ))}
        </nav>
        <div className="footer-made-by">
          Made with <Heart size={14} /> by Muhamad Nur
        </div>
      </section>
    </footer>
  )
}
