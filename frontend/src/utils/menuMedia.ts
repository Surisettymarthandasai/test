export interface MenuEditorialMeta {
  image: string;
  alt: string;
  tag?: string;
}

export const HERO_IMAGE = {
  src: "/images/hero-bakery.jpg",
  alt: "Warm morning bakery counter with artisan sourdough loaves, croissants, and rustic cakes",
};

/**
 * Editorial display metadata keyed by menu item ID so the backend REST contract
 * and database schema remain untouched.
 */
export const MENU_EDITORIAL_META: Record<number, MenuEditorialMeta> = {
  1: {
    image: "/images/sourdough-boule.jpg",
    alt: "Country Sourdough Boule with blistered golden crust",
    tag: "36-Hr Ferment",
  },
  2: {
    image: "/images/garlic-focaccia.jpg",
    alt: "Roasted Garlic Focaccia topped with rosemary and confit garlic",
    tag: "House Favorite",
  },
  3: {
    image: "/images/multigrain-loaf.jpg",
    alt: "Seeded Multigrain Loaf coated in toasted seeds",
  },
  4: {
    image: "/images/butter-croissant.jpg",
    alt: "Classic Butter Croissant with golden flaky lamination",
    tag: "Best Seller",
  },
  5: {
    image: "/images/cardamom-knots.jpg",
    alt: "Twisted Cardamom Knots brushed with brown butter",
  },
  6: {
    image: "/images/chocolate-kouign-amann.jpg",
    alt: "Dark Chocolate Kouign-Amann with caramelized layers",
    tag: "Chef's Pick",
  },
  7: {
    image: "/images/almond-cinnamon-swirl.jpg",
    alt: "Almond Cinnamon Swirl topped with sliced toasted almonds",
  },
  8: {
    image: "/images/basque-cheesecake.jpg",
    alt: "Slice of Burnt Basque Cheesecake with caramelized top",
    tag: "Best Seller",
  },
  9: {
    image: "/images/lemon-cake.jpg",
    alt: "Lemon Olive Oil Cake slice with whipped mascarpone",
  },
  10: {
    image: "/images/espresso-gateau.jpg",
    alt: "Espresso Hazelnut Gateau with cocoa sponge and ganache",
    tag: "Weekend Special",
  },
};
