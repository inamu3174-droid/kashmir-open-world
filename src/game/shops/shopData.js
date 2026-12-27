// Enterable shops: walls, a door that opens, and a counter. Door faces +z.
import { SHOP_SITES } from "../map/srinagar.js";

export const ITEMS = {
  noonchai: ["Noon chai", 20], kahwa: ["Kahwa", 40], girda: ["Girda bread", 15],
  walnuts: ["Walnuts", 120], saffron: ["Saffron", 250], shawl: ["Pashmina shawl", 600], kangri: ["Kangri", 150]
};
const STOCK = { chai: ["noonchai", "kahwa", "girda"], pashmina: ["shawl", "kangri"], dryfruit: ["walnuts", "saffron", "girda"] };
const hill = (region, id, name, keeper, at) => ({ region, id, name, keeper, at, stock: ["kahwa", "girda", "walnuts", "kangri"] });

export const SHOPS = [
  ...SHOP_SITES.map((s) => ({ ...s, region: "srinagar", stock: STOCK[s.id] })),
  hill("gulmarg", "gulmarg-cafe", "Meadow Cafe", "Bashir", [-34, 34]),
  hill("pahalgam", "pahalgam-store", "Lidder Store", "Shabir", [45, 30]),
  hill("sonamarg", "sonamarg-dhaba", "Glacier Dhaba", "Nazir", [45, 34])
];

export const doorstep = (s) => [s.at[0], s.at[1] + 6];
export const counter = (s) => [s.at[0], s.at[1] - 1.5];
export const insideShop = (s, x, z) => Math.abs(x - s.at[0]) < 5 && Math.abs(z - s.at[1]) < 4;

// [centre x, centre z, half width, half depth], relative to the shop.
const WALLS = [[0, -4, 5.2, 0.2], [-5, 0, 0.2, 4], [5, 0, 0.2, 4], [-3.1, 4, 1.9, 0.2], [3.1, 4, 1.9, 0.2], [0, -2.6, 2.4, 0.5]];
const DOOR = [0, 4, 1.2, 0.2];

export function hitsShop(region, x, z, openDoors) {
  return SHOPS.some((s) => {
    if (s.region !== region) return false;
    const dx = x - s.at[0], dz = z - s.at[1];
    if (Math.abs(dx) > 7 || Math.abs(dz) > 7) return false;
    const boxes = openDoors[s.id] ? WALLS : [...WALLS, DOOR];
    return boxes.some(([cx, cz, hw, hd]) => Math.abs(dx - cx) < hw + 0.4 && Math.abs(dz - cz) < hd + 0.4);
  });
}
