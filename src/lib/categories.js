export const CATEGORIES = [
  {
    id: "manufacturing",
    label: "Futuristic Manufacturing",
    short: "Manufacturing",
    blurb: "Lights-out fabrication halls, sintering lines, autonomous foundries.",
    accent: "#d4ff3f",
  },
  {
    id: "game-worlds",
    label: "Game Worlds",
    short: "Game Worlds",
    blurb: "Playable districts, arenas and hubs authored as portable scenes.",
    accent: "#4de1ff",
  },
  {
    id: "sci-fi",
    label: "Sci-Fi Environments",
    short: "Sci-Fi",
    blurb: "Orbital depots, fusion atriums, habitats that never got built.",
    accent: "#a78bfa",
  },
  {
    id: "asset-packs",
    label: "Asset Packs",
    short: "Asset Packs",
    blurb: "Machine sets, modular room kits and prop libraries for any scene.",
    accent: "#ffb347",
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function categoryLabel(id) {
  return CATEGORY_BY_ID[id]?.short || "Scene";
}

export function categoryAccent(id) {
  return CATEGORY_BY_ID[id]?.accent || "#d4ff3f";
}