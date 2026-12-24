import type { Dictionary } from '../types'

export const en: Dictionary = {
  meta: {
    title: 'WR Tecnologia · Custom software for your business',
    description:
      'Custom systems and apps for your business, from planning to launch, with AI where it makes a difference.',
    ogAlt: 'WR Tecnologia: custom software for your business.',
  },
  nav: {
    ariaLabel: 'Main',
    services: 'Services',
    solutions: 'Solutions',
    about: 'About',
    clients: 'Clients',
    cta: 'Get in touch',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    languageLabel: 'Language',
    languageNames: { pt: 'PT – Português', en: 'EN – English' },
    skipToContent: 'Skip to content',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
  },
  a11y: { newTab: '(opens in a new tab)' },
  hero: {
    badge: 'AVAILABLE FOR NEW PROJECTS',
    headlinePre: 'Custom ',
    headlineAccent: 'software',
    headlinePost: ' for your business.',
    subtitle:
      'WR Tecnologia builds custom systems and apps for your business — from planning to launch, with AI where it makes a difference.',
    ctaWhatsapp: 'WhatsApp',
    ctaEmail: 'Send e-mail',
    stats: [
      { value: '6+', label: 'years in the industry' },
      { value: 'Web & mobile', label: 'every platform, with AI' },
      { value: 'Large scale', label: "systems that can't go down" },
    ],
    visual: {
      dashboardTitle: 'Dashboard',
      codeFile: 'Your system',
      codeStatus: 'all good',
      liveChip: 'live',
    },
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
        title: 'Upgrades & maintenance',
        description:
          'Already have a system? We take over its upkeep, modernize it and move it to a more stable base, ready to grow.',
      },
      {
        id: 'applied-ai',
        title: 'Applied AI',
        description:
          'Automation and artificial intelligence embedded into your product — from support to data analysis.',
      },
      {
        id: 'full-stack',
        title: 'Start to finish',
        description:
          'From the idea and screen design to launch and upkeep: one team takes care of it all.',
      },
    ],
  },
  solutions: {
    eyebrow: 'OUR SOLUTIONS',
    title: 'We also build our own products',
    support: 'Besides custom projects, WR runs its own products. The first one is Juntos.',
    juntos: {
      headline: "Your family's finances, in one place.",
      leadQuestion: 'How much will be left at the end of the month?',
      leadAnswer:
        " Juntos brings the whole family's accounts, cards and transactions together and answers before the month is over.",
      highlights: [
        {
          title: 'One family budget',
          detail: 'Invite whoever shares the bills: everyone logs, everyone sees.',
          soon: false,
        },
        {
          title: 'Month-end forecast',
          detail: 'Projected balance month by month, for the next 12 months.',
          soon: false,
        },
        {
          title: 'AI categorization',
          detail: 'Describe an expense and AI files it in the right category.',
          soon: false,
        },
        {
          title: 'In your AI assistant',
          detail:
            'Ask about your family finances right from Claude or ChatGPT, through the Juntos MCP server.',
          soon: true,
        },
      ],
      soon: 'coming soon',
      cta: 'Visit Juntos',
      note: 'Free, on the web (app in Portuguese). iOS and Android coming soon.',
    },
    mock: {
      balanceLabel: 'Projected surplus in March',
      balanceValue: 'R$ 1,240',
      forecastLabel: 'Next months',
      expense: 'Bakery',
      category: 'Food',
      ai: 'AI',
      familyLabel: 'Family',
    },
  },
  about: {
    eyebrow: 'THE TEAM BEHIND IT',
    role: 'Founder & CEO · Software Engineer',
    bio1Pre: 'WR Tecnologia is led by Wesley Ribeiro, ',
    bio1Post:
      ', from João Pessoa, Brazil, with a Computer Science degree from the Federal University of Paraíba (UFPB).',
    bio2: 'Over 6 years working in high-performance teams, solving large-scale problems and leading developers. That experience is what WR brings to every custom project.',
    photoAlt: 'Photo of Wesley Ribeiro',
  },
  clients: {
    eyebrow: 'CLIENTS',
    title: 'Companies that trust\u00a0WR',
    countriesLabel: 'Clients in two countries',
    countryBr: 'Brazil',
    marquee: { label: 'WR clients', pause: 'Pause animation' },
    countryUs: { short: 'USA', full: 'United States' },
  },
  finalCta: {
    title: "Let's build your next system?",
    subtitle: 'Tell us your business challenge — WR replies fast.',
    ctaWhatsapp: 'Message on WhatsApp',
  },
  footer: {
    location: 'João Pessoa, Brazil',
    description:
      'Systems, apps and AI solutions, custom-built for companies in Brazil and the United States.',
    navLabel: 'Footer',
    headings: { site: 'NAVIGATION', solutions: 'SOLUTIONS', contact: 'CONTACT' },
    contactLink: 'Contact',
    privacy: 'This site uses no cookies.',
    cnpjLabel: 'CNPJ',
    cnpjTitle: 'Brazilian company registry number',
  },
  whatsappGreeting: "Hi! I found WR Tecnologia's website and would like to talk about a project.",
  root: { chooseLanguage: 'Choose your language:', link: 'View the site in English' },
  notFound: {
    title: 'Page not found',
    message: 'The address you opened does not exist or has moved.',
    homeLink: 'Go to the English home page',
  },
}
