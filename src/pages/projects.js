import React from 'react'
import Helmet from 'react-helmet'

import { Layout } from '../components/Layout'
import { SEO } from '../components/SEO'
import { Hero } from '../components/Hero'
import { PageLayout } from '../components/PageLayout'
import { ProjectCards } from '../components/ProjectCards'
import config from '../utils/config'
import { projectsList } from '../data/projectsList'
import projects from '../assets/nav-projects.png'

export default function Projects() {
  const title = 'Projects'
  const description =
    'Work from the last few years, and the open-source projects I can link.'

  return (
    <>
      <Helmet title={`${title} | ${config.siteTitle}`} />
      <SEO customTitle={title} customDescription={description} />

      <PageLayout>
        <Hero title={title} description={description} icon={projects} />
        <ProjectCards projects={projectsList} />
      </PageLayout>
    </>
  )
}

Projects.Layout = Layout
