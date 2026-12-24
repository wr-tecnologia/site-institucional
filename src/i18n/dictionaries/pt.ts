import type { Dictionary } from '../types'

export const pt: Dictionary = {
  meta: {
    title: 'WR Tecnologia · Software sob medida para o seu negócio',
    description:
      'Sistemas e aplicativos sob medida para o seu negócio, do planejamento ao lançamento, com inteligência artificial onde faz diferença.',
    ogAlt: 'WR Tecnologia: software sob medida para o seu negócio.',
  },
  nav: {
    ariaLabel: 'Principal',
    services: 'Serviços',
    solutions: 'Soluções',
    about: 'Sobre',
    clients: 'Clientes',
    cta: 'Fale com a gente',
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    languageLabel: 'Idioma',
    languageNames: { pt: 'PT – Português', en: 'EN – English' },
    skipToContent: 'Pular para o conteúdo',
    themeToDark: 'Ativar tema escuro',
    themeToLight: 'Ativar tema claro',
  },
  a11y: { newTab: '(abre em nova aba)' },
  hero: {
    badge: 'DISPONÍVEL PARA NOVOS PROJETOS',
    headlinePre: 'Software ',
    headlineAccent: 'sob medida',
    headlinePost: ' para o seu negócio.',
    subtitle:
      'A WR Tecnologia cria sistemas e aplicativos sob medida para o seu negócio — do planejamento ao lançamento, com inteligência artificial onde faz diferença.',
    ctaWhatsapp: 'WhatsApp',
    ctaEmail: 'Enviar e-mail',
    stats: [
      { value: '6+', label: 'anos de atuação no mercado' },
      { value: 'Web e mobile', label: 'todas as plataformas, com IA' },
      { value: 'Grande escala', label: 'sistemas que não podem parar' },
    ],
    visual: {
      dashboardTitle: 'Painel',
      codeFile: 'Seu sistema',
      codeStatus: 'tudo certo',
      liveChip: 'no ar',
    },
  },
  services: {
    eyebrow: 'O QUE FAZEMOS',
    title: 'Tecnologia que resolve o problema certo',
    items: [
      {
        id: 'custom-software',
        title: 'Software sob medida',
        description:
          'Sistemas web e apps mobile construídos sob o seu modelo de negócio — nada de template genérico.',
      },
      {
        id: 'migration',
        title: 'Modernização & manutenção',
        description:
          'Já tem um sistema? Assumimos a manutenção, modernizamos e levamos para uma base mais estável e pronta para crescer.',
      },
      {
        id: 'applied-ai',
        title: 'IA aplicada',
        description:
          'Automação e inteligência artificial integradas ao seu produto — do atendimento à análise de dados.',
      },
      {
        id: 'full-stack',
        title: 'Do começo ao fim',
        description:
          'Da ideia e do desenho das telas ao sistema no ar e à manutenção: uma única equipe cuida de tudo.',
      },
    ],
  },
  solutions: {
    eyebrow: 'NOSSAS SOLUÇÕES',
    title: 'Também construímos produtos próprios',
    support: 'Além dos projetos sob medida, a WR mantém produtos próprios. O primeiro é o Juntos.',
    juntos: {
      headline: 'As finanças da família, num lugar só.',
      leadQuestion: 'Quanto vai sobrar no fim do mês?',
      leadAnswer:
        ' O Juntos reúne as contas, os cartões e os lançamentos de toda a família e responde antes de o mês acabar.',
      highlights: [
        {
          title: 'Família no mesmo orçamento',
          detail: 'Convide quem divide as contas: cada um lança, todos veem.',
          soon: false,
        },
        {
          title: 'Previsão de sobra',
          detail: 'O saldo projetado mês a mês, para os próximos 12 meses.',
          soon: false,
        },
        {
          title: 'Categorização com IA',
          detail: 'Descreva o gasto e a IA coloca na categoria certa.',
          soon: false,
        },
        {
          title: 'No seu assistente de IA',
          detail:
            'Pergunte sobre as finanças da família direto do Claude ou do ChatGPT, pelo servidor MCP do Juntos.',
          soon: true,
        },
      ],
      soon: 'em breve',
      cta: 'Conhecer o Juntos',
      note: 'Gratuito, na web. iOS e Android em breve.',
    },
    mock: {
      balanceLabel: 'Sobra prevista em março',
      balanceValue: 'R$ 1.240',
      forecastLabel: 'Próximos meses',
      expense: 'Padaria',
      category: 'Alimentação',
      ai: 'IA',
      familyLabel: 'Família',
    },
  },
  about: {
    eyebrow: 'QUEM ESTÁ POR TRÁS',
    role: 'Fundador & CEO · Engenheiro de software',
    bio1Pre: 'À frente da WR Tecnologia está Wesley Ribeiro, ',
    bio1Post:
      ' anos, natural de João Pessoa (PB) e formado em Ciência da Computação pela Universidade Federal da Paraíba (UFPB).',
    bio2: 'São mais de 6 anos atuando em times de alto desempenho, resolvendo problemas de grande escala e liderando equipes de desenvolvimento. É essa bagagem que a WR aplica em cada projeto sob medida.',
    photoAlt: 'Foto de Wesley Ribeiro',
  },
  clients: {
    eyebrow: 'CLIENTES',
    title: 'Empresas que confiam na\u00a0WR',
    countriesLabel: 'Clientes em dois países',
    countryBr: 'Brasil',
    marquee: { label: 'Clientes da WR', pause: 'Pausar animação' },
    countryUs: { short: 'EUA', full: 'Estados Unidos' },
  },
  finalCta: {
    title: 'Vamos construir seu próximo sistema?',
    subtitle: 'Conte o desafio do seu negócio — a WR responde rápido.',
    ctaWhatsapp: 'Chamar no WhatsApp',
  },
  footer: {
    location: 'João Pessoa, PB · Brasil',
    description:
      'Sistemas, aplicativos e soluções com IA, feitos sob medida para empresas do Brasil e dos Estados Unidos.',
    navLabel: 'Rodapé',
    headings: { site: 'NAVEGAÇÃO', solutions: 'SOLUÇÕES', contact: 'CONTATO' },
    contactLink: 'Contato',
    privacy: 'Este site não usa cookies.',
    cnpjLabel: 'CNPJ',
    cnpjTitle: 'Cadastro Nacional da Pessoa Jurídica',
  },
  whatsappGreeting: 'Olá! Vim pelo site da WR Tecnologia e quero conversar sobre um projeto.',
  root: { chooseLanguage: 'Escolha o idioma:', link: 'Ver o site em português' },
  notFound: {
    title: 'Página não encontrada',
    message: 'O endereço que você abriu não existe ou mudou de lugar.',
    homeLink: 'Ir para a página inicial em português',
  },
}
