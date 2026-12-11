export const ASSET_CATALOG = [
  { id: "conveyor", label: "Conveyor", footprint: [4, 1, 1.2] },
  { id: "press", label: "Hydraulic press", footprint: [2.4, 3, 2.4] },
  { id: "crane", label: "Gantry crane", footprint: [3.4, 4.2, 3.4] },
  { id: "reactor", label: "Reactor core", footprint: [2.6, 3.4, 2.6] },
  { id: "tank", label: "Containment tank", footprint: [2, 3, 2] },
  { id: "crate", label: "Cargo crate", footprint: [1.6, 1.6, 1.6] },
  { id: "terminal", label: "Terminal", footprint: [1.2, 1.8, 1.2] },
  { id: "lamp", label: "Signal lamp", footprint: [0.6, 2.6, 0.6] },
  { id: "portal", label: "Transit portal", footprint: [2.6, 3.2, 0.6] },
  { id: "silo", label: "Powder silo", footprint: [2, 4, 2] },
  { id: "turbine", label: "Turbine", footprint: [2.4, 2.4, 2.4] },
  { id: "meridian-core", label: "Prism Power Display", footprint: [2.85, 2.95, 2.85] },
  { id: "meridian-console", label: "Twin-Screen Trade Console", footprint: [1.75, 1.7, 0.95] },
  { id: "meridian-rack", label: "Modular Cargo Rack", footprint: [2.4, 2.22, 1.05] },
  { id: "meridian-arch", label: "Segmented Transit Arch", footprint: [3.65, 3.23, 1.3] },
];

export const ASSET_BY_ID = Object.fromEntries(ASSET_CATALOG.map((a) => [a.id, a]));

export function assetLabel(id) {
  return ASSET_BY_ID[id]?.label || id;
}