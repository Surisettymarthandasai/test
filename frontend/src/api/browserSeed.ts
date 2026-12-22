import type { MenuItem } from "../types";

// Mirrors backend/src/main/resources/db/migration/V2__seed_menu.sql
export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: "Country Sourdough Boule",
    description: "Naturally leavened for 36 hours with a blistered crust and open, chewy crumb.",
    category: "BREADS",
    price: 220,
  },
  {
    id: 2,
    name: "Roasted Garlic Focaccia",
    description: "Olive-oil dimpled flatbread topped with confit garlic cloves and fresh rosemary.",
    category: "BREADS",
    price: 180,
  },
  {
    id: 3,
    name: "Seeded Multigrain Loaf",
    description: "Hearty whole-wheat tin loaf rolled in toasted flax, sesame, and sunflower seeds.",
    category: "BREADS",
    price: 160,
  },
  {
    id: 4,
    name: "Classic Butter Croissant",
    description: "Hand-laminated French butter pastry baked until deeply golden and shattering crisp.",
    category: "PASTRIES",
    price: 100,
  },
  {
    id: 5,
    name: "Cardamom Knots",
    description: "Twisted brioche dough brushed with brown butter and freshly ground green cardamom.",
    category: "PASTRIES",
    price: 110,
  },
  {
    id: 6,
    name: "Dark Chocolate Kouign-Amann",
    description: "Caramelized flaky layers folded with 70% single-origin dark chocolate.",
    category: "PASTRIES",
    price: 140,
  },
  {
    id: 7,
    name: "Almond Cinnamon Swirl",
    description: "Soft morning bun filled with toasted almond frangipane and warm Ceylon cinnamon.",
    category: "PASTRIES",
    price: 50,
  },
  {
    id: 8,
    name: "Burnt Basque Cheesecake",
    description: "High-heat baked vanilla bean cheesecake with a caramelized top and custard center.",
    category: "CAKES",
    price: 320,
  },
  {
    id: 9,
    name: "Lemon Olive Oil Cake",
    description: "Bright, tender single-slice cake finished with whipped mascarpone and lemon zest.",
    category: "CAKES",
    price: 190,
  },
  {
    id: 10,
    name: "Espresso Hazelnut Gateau",
    description: "Rich cocoa sponge layered with roasted hazelnut praline and espresso ganache.",
    category: "CAKES",
    price: 280,
  },
];
