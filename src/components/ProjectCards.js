import React, { useEffect, useState } from 'react'
import { Link } from 'gatsby'

import { StarIcon } from '../assets/StarIcon'

export const ProjectCards = ({ projects }) => {
  const [repos, setRepos] = useState([])

  useEffect(() => {
    fetch('https://api.github.com/users/nurd0tid/repos?per_page=100')
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setRepos(data)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="cards">
      {projects.map((project) => {
        const repo = project.repo
          ? repos.find((item) => item.name === project.repo)
          : null

        return (
          <div className="card" key={project.slug}>
            <div className="stars">
              {repo && (
                <div className="star">
                  <a
                    href={`https://github.com/nurd0tid/${project.repo}/stargazers`}
                  >
                    {Number(repo.stargazers_count).toLocaleString()}
                  </a>
                  <StarIcon />
                </div>
              )}
            </div>
            <time>{project.date}</time>
            {project.source ? (
              <a
                className="card-header"
                href={project.source}
                target="_blank"
                rel="noreferrer"
              >
                {project.name}
              </a>
            ) : (
              <div className="card-header">{project.name}</div>
            )}
            <p>{project.tagline}</p>
            <div className="card-links">
              {project.writeup && <Link to={project.writeup}>Article</Link>}
              {project.source && (
                <a href={project.source} target="_blank" rel="noreferrer">
                  Source
                </a>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
