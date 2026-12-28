/** The products with a page of their own. The download links always point to the newest release. */
export const rynamic = {
  name: "Rynamic",
  line: "A Dynamic Island for your Mac",
  logo: "/logos/rynamic.png",
  page: "/rynamic",
  repo: "https://github.com/rayenking/rynamic",
  download: "https://github.com/rayenking/rynamic/releases/latest/download/Rynamic.dmg",
};

export const rynbar = {
  name: "Rynbar",
  line: "A taskbar for Windows 11",
  logo: "/logos/rynbar.png",
  page: "/rynbar",
  repo: "https://github.com/rayenking/rynbar",
  download: "https://github.com/rayenking/rynbar/releases/latest/download/Rynbar.exe",
};

/** What the Products menu lists. Nabooth has its own site. */
export const productLinks: { name: string; line: string; logo: string; href: string; external?: boolean }[] = [
  { name: rynamic.name, line: rynamic.line, logo: rynamic.logo, href: rynamic.page },
  { name: rynbar.name, line: rynbar.line, logo: rynbar.logo, href: rynbar.page },
  { name: "Nabooth", line: "Digital photobooth for events", logo: "/logos/nabooth.png", href: "https://nabooth.id/en", external: true },
];
