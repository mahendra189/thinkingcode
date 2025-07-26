export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "ThinkingCode",
  description: "Learn programming by just describing what you want to do.",
  navItems: [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Playground",
      href: "/playground",
    },
    {
      label: "Tutorials",
      href: "/tutorials",
    },
    {
      label: "Examples",
      href: "/examples",
    },
    {
      label: "About",
      href: "/about",
    },
  ],
  navMenuItems: [
    {
      label: "Playground",
      href: "/playground",
    },
    {
      label: "Tutorials",
      href: "/tutorials",
    },
    {
      label: "Examples",
      href: "/examples",
    },
    {
      label: "Documentation",
      href: "/docs",
    },
    {
      label: "Community",
      href: "/community",
    },
    {
      label: "About",
      href: "/about",
    },
    {
      label: "Contact",
      href: "/contact",
    },
  ],
  links: {
    github: "https://github.com/thinkingcode",
    twitter: "https://twitter.com/thinkingcode",
    docs: "https://docs.thinkingcode.com",
    discord: "https://discord.gg/thinkingcode",
    sponsor: "https://github.com/sponsors/thinkingcode",
  },
};
