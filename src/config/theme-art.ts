/**
 * Built-in pictures for the "Shop by" tiles, by theme slug. A picture set in
 * Admin → Themes always wins over the one here.
 * `position` keeps the subject in frame when the tile crops the poster.
 */
export type ThemeArt = { src: string; position?: string; /** Show the whole picture, on black, instead of cropping it. */ contain?: boolean };

export const themeArt: Record<string, ThemeArt> = {
  anime: { src: "/images/themes/anime.webp", position: "50% 0%" },
  marvel: { src: "/images/themes/marvel.webp", position: "50% 28%" },
  dc: { src: "/images/themes/dc.webp", position: "50% 30%" },
  cars: { src: "/images/themes/cars.webp", position: "50% 30%" },
  sports: { src: "/images/themes/sports.webp", position: "50% 24%" },
  islamic: { src: "/images/themes/islamic.webp", contain: true },
  motivation: { src: "/images/themes/motivation.webp", position: "50% 20%" },
  aesthetic: { src: "/images/themes/aesthetic.webp", position: "50% 22%" },
  cartoon: { src: "/images/themes/cartoon.webp", position: "50% 30%" },
  tech: { src: "/images/themes/tech.webp", position: "50% 50%" },
};
