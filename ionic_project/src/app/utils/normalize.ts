// Rend deux titres comparables :
//   "Amélie Poulain !"  →  "amelie poulain"
//   "  AMELIE   poulain " →  "amelie poulain"
export function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')                      // sépare les lettres et leurs accents (é → e + ´)
    .replace(/[\u0300-\u036f]/g, '')       // supprime les accents
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')      // ponctuation → espace (garde lettres et chiffres de toutes langues)
    .trim();
}