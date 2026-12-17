export type VisualMode = "marigold" | "bawaal";

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export interface HeroContent {
  readonly brandName: string;
  readonly tagline: string;
  readonly eyebrowPrefix: string;
  readonly eyebrowStrikeWord: string;
  readonly headline: string;
  readonly subcopy: readonly [string, string];
  readonly primaryCta: string;
  readonly secondaryCta: string;
  readonly microcopy: readonly string[];
  readonly stampLabel: string;
}

export interface AboutContent {
  readonly sectionTag: string;
  readonly headingLine1: string;
  readonly headingLine2: string;
  readonly body: string;
  readonly pillarsPreview: readonly string[];
}

export interface ServiceItem {
  readonly id:
    | "strategy-planning"
    | "social-media-management"
    | "content-creation"
    | "design-branding"
    | "video-production"
    | "website-design-development"
    | "performance-marketing"
    | "digital-growth-analytics";
  readonly number: string;
  readonly title: string;
  readonly hook: string;
  readonly includes: readonly string[];
  readonly accent: "vermilion" | "pink" | "blue";
}

export interface WhatWeDoContent {
  readonly sectionTag: string;
  readonly smallHeading: string;
  readonly heading: string;
  readonly intro: string;
  readonly ctaLabel: string;
  readonly services: readonly ServiceItem[];
}

export interface WhyReason {
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly accent: "vermilion" | "pink" | "blue";
}

export interface WhyBawaalContent {
  readonly sectionTag: string;
  readonly heading: string;
  readonly intro: string;
  readonly reasons: readonly WhyReason[];
}

export interface TeamContent {
  readonly sectionTag: string;
  readonly headingLine1: string;
  readonly headingLine2: string;
  readonly body: string;
  readonly ctaLabel: string;
  readonly drawerTitle: string;
}

export interface FinalCtaContent {
  readonly sectionTag: string;
  readonly headingLine1: string;
  readonly headingLine2: string;
  readonly body: string;
  readonly ctaLabel: string;
  readonly email: string;
}

export interface SocialLinkItem {
  readonly label: string;
  readonly href: string | null;
  readonly placeholderNote?: string;
}

export interface FooterContent {
  readonly brandName: string;
  readonly tagline: string;
  readonly pillars: string;
  readonly socials: readonly SocialLinkItem[];
  readonly easterEggText: string;
  readonly stampLabel: string;
}

export const CONTACT_EMAIL: string =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "dev@bawaalmedia.com";

export const SITE_CONFIG = {
  brandName: "BAWAAL MEDIA.",
  domain: "bawaalmedia.com",
  email: CONTACT_EMAIL,
  tagline: "We Don't Do Ordinary. We Do Bawaal.",
  features: {
    showWhyBawaal: true,
    enableIntroLoader: true,
  },
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "ABOUT", href: "#about" },
  { label: "WHAT WE DO", href: "#what-we-do" },
  { label: "WHY BAWAAL", href: "#why-bawaal" },
  { label: "TEAM", href: "#team" },
] as const;

export const HERO_CONTENT: HeroContent = {
  brandName: "BAWAAL MEDIA.",
  tagline: "We Don't Do Ordinary. We Do Bawaal.",
  eyebrowPrefix: "HEY, BRAND! STILL PLAYING",
  eyebrowStrikeWord: "SAFE?",
  headline: "LET'S MAKE SOME BAWAAL TOGETHER.",
  subcopy: [
    "We turn wild ideas into powerful brands, scroll-stopping content and digital experiences people actually remember.",
    "From the first brainstorm to the final upload, we make your brand impossible to ignore.",
  ],
  primaryCta: "LET'S CREATE SOME BAWAAL",
  secondaryCta: "EXPLORE OUR MADNESS ↓",
  microcopy: [
    "Strategy? Sorted.",
    "Content? Created.",
    "Marketing? Executed.",
    "Excuses? Not our thing.",
  ],
  stampLabel: "WE DON'T DO ORDINARY.",
} as const;

export const ABOUT_CONTENT: AboutContent = {
  sectionTag: "02 // ABOUT US",
  headingLine1: "WE'RE NOT HERE TO ADD TO THE NOISE.",
  headingLine2: "WE'RE HERE TO MAKE YOU HEARD.",
  body: "Bawaal Media is your all-in-one creative and marketing partner. Strategy, creativity, technology and execution, under one roof. You bring the ambition. We'll bring the Bawaal.",
  pillarsPreview: ["Strategy", "Creativity", "Technology", "Execution"],
} as const;

export const WHAT_WE_DO_CONTENT: WhatWeDoContent = {
  sectionTag: "03 // WHAT WE DO",
  smallHeading: "03 // WHAT WE DO — ONE ROOF",
  heading: "ONE ROOF. LOT OF TALENT. LOT OF BAWAAL.",
  intro:
    "You don't need five different agencies, ten different contacts and twenty follow-ups. You need one team that gets the bigger picture.",
  ctaLabel: "EXPLORE WHAT WE CAN DO FOR YOU",
  services: [
    {
      id: "strategy-planning",
      number: "01",
      title: "Strategy & Planning",
      hook: "Because random posting isn't a strategy.",
      includes: [
        "Brand positioning",
        "Marketing strategy",
        "Audience research",
        "Content calendars",
        "Campaign planning",
      ],
      accent: "vermilion",
    },
    {
      id: "social-media-management",
      number: "02",
      title: "Social Media Management",
      hook: "Your brand deserves more than just a posting schedule.",
      includes: [
        "Social media strategy",
        "Account management",
        "Community management",
        "Platform growth",
        "Monthly reporting",
      ],
      accent: "blue",
    },
    {
      id: "content-creation",
      number: "03",
      title: "Content Creation",
      hook: "Ideas are easy. Making people stop scrolling? That's the art.",
      includes: [
        "Reels",
        "Videos",
        "Scripts",
        "Storytelling",
        "Photography",
        "Creative campaigns",
        "Content production",
      ],
      accent: "pink",
    },
    {
      id: "design-branding",
      number: "04",
      title: "Design & Branding",
      hook: "Looking good is just the beginning. Being remembered is the goal.",
      includes: [
        "Brand identity",
        "Graphic design",
        "Creative direction",
        "Social media creatives",
        "Brand communication",
      ],
      accent: "vermilion",
    },
    {
      id: "video-production",
      number: "05",
      title: "Video Production & Editing",
      hook: "Lights. Camera. Bawaal.",
      includes: [
        "Professional shoots",
        "Product photography",
        "Video shoots",
        "Reels",
        "Promotional videos",
        "Editing",
      ],
      accent: "blue",
    },
    {
      id: "website-design-development",
      number: "06",
      title: "Website Design & Development",
      hook: "Your digital first impression deserves to be a good one.",
      includes: [
        "Website strategy",
        "UI/UX design",
        "Website development",
        "Landing pages",
        "E-commerce experiences",
      ],
      accent: "pink",
    },
    {
      id: "performance-marketing",
      number: "07",
      title: "Performance Marketing",
      hook: "Less guessing. More growing.",
      includes: [
        "Paid campaigns",
        "Meta Ads",
        "Google Ads",
        "Campaign optimisation",
        "Lead generation",
        "Performance tracking",
      ],
      accent: "vermilion",
    },
    {
      id: "digital-growth-analytics",
      number: "08",
      title: "Digital Growth & Analytics",
      hook: "We don't just hit publish. We track what happens next.",
      includes: [
        "Analytics",
        "Insights",
        "Performance reports",
        "Audience behaviour",
        "Growth recommendations",
      ],
      accent: "blue",
    },
  ],
} as const;

export const WHY_BAWAAL_CONTENT: WhyBawaalContent = {
  sectionTag: "04 // WHY BAWAAL",
  heading: "SO, WHY THE BAWAAL?",
  intro:
    "Because we believe good marketing shouldn't just exist. It should make people feel something.",
  reasons: [
    {
      number: "01",
      title: "360° Thinking",
      description:
        "From planning to production to performance, everything works together.",
      accent: "vermilion",
    },
    {
      number: "02",
      title: "Creativity With a Purpose",
      description:
        "We don't create just for the aesthetics. Every idea has a reason.",
      accent: "pink",
    },
    {
      number: "03",
      title: "Strategy Meets Execution",
      description: "We don't stop at suggestions. We make things happen.",
      accent: "blue",
    },
    {
      number: "04",
      title: "One Team, All Things Digital",
      description: "No unnecessary juggling between multiple agencies.",
      accent: "vermilion",
    },
    {
      number: "05",
      title: "Obsessed With the Details",
      description: "Because the little things make the biggest difference.",
      accent: "pink",
    },
  ],
} as const;

export const TEAM_CONTENT: TeamContent = {
  sectionTag: "05 // TEAM",
  headingLine1: "THE PEOPLE BEHIND THE BAWAAL.",
  headingLine2: "A LITTLE MADNESS. A LOT OF MAGIC.",
  body: "We're thinkers, creators, storytellers, designers, strategists and doers. Different brains. Different perspectives. One common obsession: Making brands better.",
  ctaLabel: "MEET THE TEAM",
  drawerTitle: "THE PEOPLE BEHIND THE BAWAAL",
} as const;

export const FINAL_CTA_CONTENT: FinalCtaContent = {
  sectionTag: "06 // FINAL CTA",
  headingLine1: "YOUR BRAND HAS POTENTIAL.",
  headingLine2: "LET'S MAKE SOME BAWAAL.",
  body: "Enough scrolling. Let's start creating. Got an idea? A business? A brand that needs a little Bawaal? We're listening.",
  ctaLabel: "START A CONVERSATION",
  email: CONTACT_EMAIL,
} as const;

export const FOOTER_CONTENT: FooterContent = {
  brandName: "BAWAAL MEDIA.",
  tagline: "We Don't Do Ordinary. We Do Bawaal.",
  pillars: "Strategy. Creativity. Execution. Growth.",
  socials: [
    {
      label: "Instagram",
      href: null,
      placeholderNote: "Link pending",
    },
    {
      label: "LinkedIn",
      href: null,
      placeholderNote: "Link pending",
    },
    {
      label: "YouTube",
      href: null,
      placeholderNote: "Link pending",
    },
    {
      label: "Email",
      href: `mailto:${CONTACT_EMAIL}`,
    },
  ],
  easterEggText: "YOU MADE IT TO THE END. CLEARLY, YOU HAVE GREAT TASTE.",
  stampLabel: "100% BAWAAL",
} as const;
