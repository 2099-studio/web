export type Locale = 'es' | 'en';

export type WorkIndustry = 'web2' | 'saas' | 'web3';
export type WorkService = 'branding' | 'ux' | 'ads' | 'dev';

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    home: string;
    services: string;
    industries: string;
    pricing: string;
    works: string;
    studio: string;
    contact: string;
  };
  locale: {
    switchToEn: string;
    switchToEs: string;
    labelEn: string;
    labelEs: string;
  };
  theme: {
    light: string;
    dark: string;
    ariaLight: string;
    ariaDark: string;
    titleLight: string;
    titleDark: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    titleHighlight: string;
    lead: string;
    leadSecondary?: string;
    ctaWorks: string;
    ctaContact: string;
  };
  heroChat: {
    welcomeMessage: string;
    questionProject: string;
    questionNameEmail: string;
    questionProjectDetails: string;
    questionBudget: string;
    thanks: string;
    submitError: string;
    clientAutoresponse: string;
    inputPlaceholder: string;
    projectDetailsMaxLength: number;
    projectDetailsTooLong: string;
    sendAria: string;
    sendLabel: string;
    attachAria: string;
    removeFileAria: string;
    fileTooLarge: string;
    fileTypeInvalid: string;
    suggestionsLabel: string;
    suggestions: {
      project: {
        landing: string[];
        brand: string[];
        video: string[];
        app: string[];
        plan: string[];
        default: string[];
      };
      contact: string[];
      budget: {
        number: string[];
        less: string[];
        more: string[];
        default: string[];
      };
    };
  };
  services: {
    eyebrow: string;
    badge: string;
    title: string;
    titleHighlight: string;
    ventajaLabel: string;
    specialties: string;
    items: {
      number: string;
      title: string;
      shortTitle?: string;
      description: string;
      tags: string[];
      /** Illustration file in public/assets/brand */
      image: string;
      accent: 'orange' | 'blue';
    }[];
  };
  industries: {
    eyebrow: string;
    badge: string;
    title: string;
    titleLine2: string;
    titleHighlight: string;
    lead: string;
    sectors: string;
    typicalServices: string;
    uniqueAdvantage: string;
    layers: {
      id: string;
      badge: string;
      title: string;
      description: string;
      accent: 'orange' | 'blue' | 'mix';
      sectors: string[];
      services: string[];
      ventaja?: boolean;
      tabLabel: string;
      panelTitle: string;
      folderTab: string;
    }[];
  };
  methodology: {
    eyebrow: string;
    badge: string;
    title: string;
    titleHighlight: string;
    lead: string;
    toolsLabel: string;
    steps: {
      number: string;
      title: string;
      description: string;
      tools: string[];
    }[];
  };
  works: {
    eyebrow: string;
    title: string;
    titleHighlight: string;
    lead: string;
    filterIndustry: string;
    filterService: string;
    filterIndustryAria: string;
    filterServiceAria: string;
    industryFilters: { id: 'all' | WorkIndustry; label: string }[];
    serviceFilters: { id: 'all' | WorkService; label: string }[];
    industryLabels: Record<WorkIndustry, string>;
    serviceLabels: Record<WorkService, string>;
    comingSoon: string;
    viewProject: string;
    inDevelopment: string;
    items: {
      title: string;
      client: string;
      year: string;
      description: string;
      industries: WorkIndustry[];
      services: WorkService[];
      accent: 'orange' | 'blue';
      live: boolean;
    }[];
  };
  investment: {
    eyebrow: string;
    badge: string;
    title: string;
    lead: string;
    context: string;
    cta: string;
    checkout: {
      title: string;
      summary: string;
      total: string;
      method: string;
      mercadoPago: string;
      mercadoPagoDetail: string;
      crypto: string;
      cryptoDetail: string;
      installments: string;
      soon: string;
      continueMercadoPago: string;
      continueCrypto: string;
      secure: string;
      close: string;
    };
    idealForLabel: string;
    plans: {
      id: 'local' | 'branding360' | 'ecosystem';
      name: string;
      description: string;
      idealFor: string;
      price: string;
      priceArs: string;
      priceNote: string;
    }[];
  };
  contact: {
    eyebrow: string;
    title: string;
    titleHighlight: string;
    titleAfter: string;
    lead: string;
    formIntro: string;
    formIntroEmail: string;
    name: string;
    email: string;
    budget: string;
    message: string;
    selectPlaceholder: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    submit: string;
    success: string;
    directEmail: string;
    social: string;
    location: string;
    mailSubject: string;
    mailBodyName: string;
    mailBodyEmail: string;
    mailBodyNeed: string;
    mailBodyProject: string;
    mailBodyBudget: string;
    budgetOptions: string[];
  };
  site: {
    tagline: string;
    ventaja: string;
    ventajaEmergente: string;
    contact: {
      email: string;
      whatsapp: string;
      linkedin: string;
      instagram: string;
      location: string;
      timezone: string;
    };
  };
  footer: {
    letsTalk: string;
    localTime: string;
    social: string;
    cta: string;
    backToTop: string;
    rights: string;
    wordmarkLabel: string;
    navAria: string;
  };
}
