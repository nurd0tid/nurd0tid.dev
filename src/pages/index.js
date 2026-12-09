import React, { useMemo } from 'react'
import { Link, graphql } from 'gatsby'
import Helmet from 'react-helmet'

import { Layout } from '../components/Layout'
import { Posts } from '../components/Posts'
import { Post } from '../components/Post'
import { SEO } from '../components/SEO'
import { Heading } from '../components/Heading'
import { Hero } from '../components/Hero'
import { PageLayout } from '../components/PageLayout'
import { ProjectCards } from '../components/ProjectCards'
import { projectsList } from '../data/projectsList'
import { shelvesList } from '../data/shelvesList'
import { seriesList } from '../data/seriesList'
import { getSimplifiedPosts, slugify } from '../utils/helpers'
import { useContentImages } from '../utils/hooks/useContentImages'
import config from '../utils/config'

export default function Index({ data }) {
  const latestPosts = data.latestPosts.edges
  const postCount = data.postCount.totalCount
  const imagesByPath = useContentImages()
  const recent = useMemo(
    () => getSimplifiedPosts(latestPosts, { thumbnails: true }),
    [latestPosts]
  )

  return (
    <>
      <Helmet title={config.siteTitle} />
      <SEO />

      <PageLayout>
        <Hero type="index">
          <div className="hero-wrapper">
            <div>
              <h1>Hey, I'm Muhamad.</h1>
              <p className="hero-description hero-tagline">
                Full-stack developer and director.
              </p>
              <Heading title="A brief timeline" small />
              <ul className="hero-eras">
                <li>
                  <span className="era-dates">2017–2020</span>
                  <span>
                    SMK Media Informatika. Software engineering, and a lot of
                    JavaScript.
                  </span>
                </li>
                <li>
                  <span className="era-dates">2019</span>
                  <span>
                    IT support intern at STMKG. Kept the network up, and
                    troubleshot it when the internet failed.
                  </span>
                </li>
                <li>
                  <span className="era-dates">2021</span>
                  <span>
                    Web developer at LSPMR. Certification systems, plus the IT
                    around them.
                  </span>
                </li>
                <li>
                  <span className="era-dates">2022–now</span>
                  <span>
                    <Link to="/resume">Full-stack developer at Officenow</Link>.
                    Operations software, attendance, and a B2B platform.
                  </span>
                </li>
                <li>
                  <span className="era-dates">2024–now</span>
                  <span>
                    Director at Teknologi Transformasi Asia. I set the technical
                    direction and still write the software.
                  </span>
                </li>
                <li>
                  <span className="era-dates">2024–now</span>
                  <span>
                    Bachelor's in information technology at Universitas Siber
                    Asia (UNSIA). This site has{' '}
                    <Link to="/blog">{postCount} posts</Link>.
                  </span>
                </li>
              </ul>
              <p className="hero-description">
                <Link to="/me">Also</Link>: Jakarta, open-source projects on{' '}
                <a
                  href="https://github.com/nurd0tid"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
                , and notes on how the work actually ships.
              </p>
            </div>
            <div className="hero-image-container">
              <img
                src="/me.jpg"
                className="hero-image portrait"
                alt="Muhamad Nur"
              />
              <aside className="hero-bubble">
                On GitHub I'm{' '}
                <a href="https://github.com/nurd0tid">nurd0tid</a>.
              </aside>
            </div>
          </div>
        </Hero>

        <section className="section-index">
          <Heading title="Latest" slug="/blog" buttonText="All posts" />
          <Posts data={recent} detailed />
        </section>

        <section className="section-index">
          <Heading
            title="Shelves"
            slug="/shelves"
            buttonText="All shelves"
            description="Hand-picked paths through what I've written."
          />
          <div className="cards cards-half">
            {shelvesList.map((shelf) => (
              <Link
                className="card card-highlight card-shelf"
                to={`/shelves#${slugify(shelf.title)}`}
                key={shelf.title}
              >
                <div className="flex-space-between">
                  <div className="card-title">{shelf.title}</div>
                  <div className="chip">
                    <span className="chip-highlight">{shelf.links.length}</span>
                  </div>
                </div>
                <p>{shelf.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="section-index">
          <Heading
            title="Series"
            description="Some of these notes belong together."
          />
          <div className="posts">
            {seriesList.map((series) => (
              <Post
                key={series.slug}
                detailed
                node={{
                  id: series.slug,
                  slug: series.slug,
                  title: series.title,
                  thumbnail: imagesByPath[series.icon],
                  description: series.description,
                }}
              />
            ))}
          </div>
        </section>

        <section>
          <Heading
            title="Projects"
            slug="/projects"
            buttonText="All projects"
            description="Things I've worked on over the years."
          />
          <ProjectCards
            projects={projectsList.filter((project) => project.highlight)}
          />
        </section>
      </PageLayout>
    </>
  )
}

Index.Layout = Layout

export const pageQuery = graphql`
  query IndexQuery {
    latestPosts: allMarkdownRemark(
      limit: 4
      sort: { frontmatter: { date: DESC } }
      filter: { frontmatter: { template: { eq: "post" } } }
    ) {
      edges {
        node {
          id
          fields {
            slug
          }
          frontmatter {
            date(formatString: "MMMM DD, YYYY")
            title
            tags
            categories
            description
            thumbnail {
              publicURL
            }
          }
        }
      }
    }
    postCount: allMarkdownRemark(
      filter: { frontmatter: { template: { eq: "post" } } }
    ) {
      totalCount
    }
  }
`
