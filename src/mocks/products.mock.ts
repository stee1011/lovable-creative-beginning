import type { Category, Product } from "@/types";

export const categoriesMock: Category[] = [
  { id: "cat-power", name: "Power Tools", slug: "power-tools", imageKey: "power", blurb: "Drills, grinders & saws" },
  { id: "cat-hand", name: "Hand Tools", slug: "hand-tools", imageKey: "hand", blurb: "Hammers, spanners & more" },
  { id: "cat-building", name: "Building Materials", slug: "building", imageKey: "building", blurb: "Cement, steel & blocks" },
  { id: "cat-plumbing", name: "Plumbing", slug: "plumbing", imageKey: "plumbing", blurb: "Pipes, taps & fittings" },
  { id: "cat-electrical", name: "Electrical", slug: "electrical", imageKey: "electrical", blurb: "Cables, sockets & breakers" },
  { id: "cat-paint", name: "Paint & Finishes", slug: "paint", imageKey: "paint", blurb: "Emulsions, gloss & brushes" },
  { id: "cat-roofing", name: "Roofing", slug: "roofing", imageKey: "roofing", blurb: "Iron sheets & gutters" },
  { id: "cat-fasteners", name: "Fasteners", slug: "fasteners", imageKey: "fasteners", blurb: "Nails, screws & bolts" },
];

type Row = [string, string, string, number, number, number, number, string, number, boolean?];
// name, brand, category, price, cost, stock, reorder, unit, rating, featured
const rows: Row[] = [
  ["Cordless Drill 18V Kit", "Makita", "cat-power", 18500, 13200, 24, 8, "pc", 4.8, true],
  ["Angle Grinder 115mm 850W", "Bosch", "cat-power", 9800, 6900, 31, 10, "pc", 4.7, true],
  ["Circular Saw 185mm", "DeWalt", "cat-power", 21400, 15800, 9, 5, "pc", 4.6],
  ["Rotary Hammer SDS-Plus", "Bosch", "cat-power", 27900, 20500, 4, 5, "pc", 4.9],
  ["Claw Hammer 16oz Fibreglass", "Stanley", "cat-hand", 1250, 780, 120, 30, "pc", 4.7, true],
  ["Combination Spanner Set 12pc", "Tolsen", "cat-hand", 3400, 2200, 45, 15, "set", 4.5],
  ["Steel Tape Measure 8m", "Stanley", "cat-hand", 950, 560, 88, 25, "pc", 4.6],
  ["Spirit Level 600mm", "Tolsen", "cat-hand", 1450, 900, 12, 15, "pc", 4.4],
  ["Portland Cement 50kg", "Bamburi", "cat-building", 780, 640, 640, 200, "bag", 4.8, true],
  ["Deformed Steel Bar Y12 (12m)", "Devki", "cat-building", 1150, 960, 410, 150, "length", 4.7],
  ["Machine-Cut Stone 9x9", "Juja Quarry", "cat-building", 65, 48, 5200, 1500, "pc", 4.5],
  ["Ballast 20mm (per tonne)", "Mlolongo Aggregates", "cat-building", 2800, 2100, 38, 20, "tonne", 4.3],
  ["PPR Pipe 25mm x 4m", "Kenpipe", "cat-plumbing", 480, 310, 260, 80, "length", 4.6],
  ["Brass Bib Tap 1/2\"", "Pegler", "cat-plumbing", 890, 520, 75, 25, "pc", 4.5, true],
  ["PVC Pipe 4\" Class B (6m)", "Kenpipe", "cat-plumbing", 1650, 1180, 18, 20, "length", 4.4],
  ["Water Tank 1000L", "Roto", "cat-plumbing", 11800, 9100, 14, 6, "pc", 4.8],
  ["Copper Cable 2.5mm 100m", "East African Cables", "cat-electrical", 8900, 6800, 22, 10, "roll", 4.7, true],
  ["Double Switched Socket 13A", "Schneider", "cat-electrical", 650, 380, 190, 50, "pc", 4.6],
  ["MCB Circuit Breaker 20A", "Hager", "cat-electrical", 1100, 700, 64, 20, "pc", 4.5],
  ["LED Bulb 12W B22 (Pack of 4)", "Philips", "cat-electrical", 1200, 760, 7, 30, "pack", 4.4],
  ["Silk Vinyl Emulsion 20L", "Crown Paints", "cat-paint", 9200, 7100, 33, 12, "tin", 4.8, true],
  ["Gloss Enamel 4L", "Basco", "cat-paint", 2900, 2050, 48, 15, "tin", 4.5],
  ["Paint Roller 9\" with Tray", "Harris", "cat-paint", 850, 480, 70, 20, "set", 4.3],
  ["Wall Putty 20kg", "Crown Paints", "cat-paint", 1850, 1350, 6, 10, "bag", 4.4],
  ["Box Profile Sheet G28 3m Maroon", "Mabati Rolling Mills", "cat-roofing", 1450, 1120, 380, 100, "sheet", 4.8, true],
  ["Corrugated Sheet G30 2.5m", "Insteel", "cat-roofing", 890, 690, 520, 150, "sheet", 4.5],
  ["Ridge Cap 1.8m", "Mabati Rolling Mills", "cat-roofing", 620, 440, 140, 40, "pc", 4.4],
  ["PVC Gutter 4m", "Marley", "cat-roofing", 1350, 960, 11, 15, "length", 4.3],
  ["Wire Nails 4\" (per kg)", "Tononoka", "cat-fasteners", 230, 165, 900, 250, "kg", 4.5],
  ["Roofing Nails with Washer (1kg)", "Tononoka", "cat-fasteners", 380, 260, 310, 100, "kg", 4.6, true],
  ["Wood Screws 2\" (Box of 200)", "Tolsen", "cat-fasteners", 540, 340, 85, 30, "box", 4.4],
  ["Hex Bolts M12 x 100 (Pack 10)", "Unbrako", "cat-fasteners", 760, 480, 9, 20, "pack", 4.3],
];

const catImage = Object.fromEntries(categoriesMock.map((c) => [c.id, c.imageKey]));

export const productsMock: Product[] = rows.map(([name, brand, categoryId, price, cost, stock, reorderLevel, unit, rating, featured], i) => ({
  id: `prd-${String(i + 1).padStart(3, "0")}`,
  sku: `NYD-${categoryId.slice(4, 7).toUpperCase()}-${String(1001 + i)}`,
  name, brand, categoryId, price, cost, stock, reorderLevel, unit, rating,
  imageKey: catImage[categoryId] ?? "hand",
  description: `${name} by ${brand}. Genuine stock, sourced directly from authorised distributors and backed by Nyundo's quality promise.`,
  ...(featured ? { featured: true } : {}),
}));
