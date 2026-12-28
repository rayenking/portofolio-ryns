export type ProductLinks = {
  name: string;
  line: string;
  logo: string;
  /** the logo is a full circle, so it shows whole instead of filling a rounded square */
  round?: boolean;
  page: string;
  /** an app to download: always points to the newest release */
  download?: string;
  repo?: string;
  /** a product that opens in the browser */
  site?: string;
  pricing?: string;
};

/** The products with a page of their own. */
export const nabooth = {
  name: "Nabooth",
  line: "A photobooth on your tablet",
  logo: "/logos/nabooth.png",
  round: true,
  page: "/nabooth",
  site: "https://nabooth.id/en",
  pricing: "https://nabooth.id/en/pricing",
} satisfies ProductLinks;

export const rynamic = {
  name: "Rynamic",
  line: "A Dynamic Island for your Mac",
  logo: "/logos/rynamic.png",
  page: "/rynamic",
  repo: "https://github.com/rayenking/rynamic",
  download: "https://github.com/rayenking/rynamic/releases/latest/download/Rynamic.dmg",
} satisfies ProductLinks;

export const rynbar = {
  name: "Rynbar",
  line: "A taskbar for Windows 11",
  logo: "/logos/rynbar.png",
  page: "/rynbar",
  repo: "https://github.com/rayenking/rynbar",
  download: "https://github.com/rayenking/rynbar/releases/latest/download/Rynbar.exe",
} satisfies ProductLinks;

/** What the My Products menu lists. */
export const products: ProductLinks[] = [nabooth, rynamic, rynbar];
