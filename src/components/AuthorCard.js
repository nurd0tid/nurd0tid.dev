import React from 'react'
import { Link } from 'gatsby'

export const AuthorCard = () => {
  return (
    <aside className="author-card">
      <img src="/me.jpg" alt="Muhamad Nur" width="80" height="80" />
      <p>
        I'm Muhamad Nur. I write about the software I ship. More about me is
        on <Link to="/me">this page</Link>, and the work is on{' '}
        <Link to="/projects">projects</Link>.
      </p>
    </aside>
  )
}
