import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: {
    title: 'WR Tecnologia · Custom software for your business',
    description:
      'Web and mobile systems built around your business model, from discovery to deploy, with AI embedded where it matters.',
    ogAlt: 'WR Tecnologia: custom software for your business.',
  },
  nav: {
    ariaLabel: 'Main',
    services: 'Services',
    about: 'About',
    clients: 'Clients',
    cta: 'Get in touch',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    languageLabel: 'Language',
    languageNames: { pt: 'PT – Português', en: 'EN – English' },
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    skipToContent: 'Skip to content',
  },
  a11y: { newTab: '(opens in a new tab)' },
  hero: {
    badge: 'AVAILABLE FOR NEW PROJECTS',
    headlinePre: 'Custom ',
    headlineAccent: 'software',
    headlinePost: ' for your business.',
    subtitle:
      'WR Tecnologia builds web and mobile systems around your business model — from discovery to deploy, with AI embedded where it matters.',
    ctaWhatsapp: 'WhatsApp',
    ctaEmail: 'Send e-mail',
    stats: [
      { value: '6+', label: 'years of experience' },
      { value: 'Full stack', label: 'web · mobile · AI' },
      { value: 'Large scale', label: 'mission-critical systems' },
    ],
  },
  services: {
    eyebrow: 'WHAT WE DO',
    title: 'Technology that solves the right problem',
    items: [
      {
        id: 'custom-software',
        title: 'Custom software',
        description:
          'Web systems and mobile apps built around your business model — no generic templates.',
      },
      {
        id: 'migration',
        title: 'Migration & maintenance',
        description:
          'Already have a system? We take over maintenance, modernize it and migrate to a stable, scalable stack.',
      },
      {
        id: 'applied-ai',
        title: 'Applied AI',
        description:
          'Automation and artificial intelligence embedded into your product — from support to data analysis.',
      },
      {
        id: 'full-stack',
        title: 'End-to-end full stack',
        description:
          'PHP, Laravel, React, React Native, WordPress and Docker. From the database to the final interface.',
      },
    ],
  },
  about: {
    eyebrow: 'THE TEAM BEHIND IT',
    role: 'Founder & CEO · Full-Stack Developer',
    bio1Pre: 'WR Tecnologia is led by Wesley Ribeiro — a ',
    bio1Post:
      '-year-old full-stack developer from João Pessoa, Brazil, with a Computer Science degree from UFPB.',
    bio2: 'Over 6 years working in high-performance teams, solving large-scale problems and leading development squads. That experience is what WR brings to every custom project.',
    photoAlt: 'Photo of Wesley Ribeiro',
  },
  clients: {
    eyebrow: 'CLIENTS',
    title: 'Companies that trust WR',
    brandsLabel: 'Brands',
    ticto: { category: 'Digital platform', description: 'Info-products & payments' },
  },
  finalCta: {
    title: "Let's build your next system?",
    subtitle: 'Tell us your business challenge — WR replies fast.',
    ctaWhatsapp: 'Message on WhatsApp',
  },
  footer: { location: 'João Pessoa, Brazil' },
  whatsappGreeting: "Hi! I found WR Tecnologia's website and would like to talk about a project.",
  root: { chooseLanguage: 'Choose your language:', link: 'View the site in English' },
  notFound: {
    title: 'Page not found',
    message: 'The address you opened does not exist or has moved.',
    homeLink: 'Go to the English home page',
  },
}
