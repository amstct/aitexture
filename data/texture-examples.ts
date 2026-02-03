export interface TextureExample {
  id: string;
  category: string;
  title: string;
  prompt: string;
  imageUrl: string;
  color?: string; // Optional gradient color for placeholder
}

export const TEXTURE_EXAMPLES: TextureExample[] = [
  // Wood Textures
  {
    id: "oak-wood",
    category: "wood",
    title: "Oak Wood",
    prompt: "matte oak wood texture, even lighting, sharp details",
    imageUrl: "/images/examples/wood/oak.jpg",
    color: "from-amber-800 to-amber-900",
  },
  {
    id: "walnut-wood",
    category: "wood",
    title: "Walnut Wood",
    prompt: "glossy walnut texture, even lighting",
    imageUrl: "/images/examples/wood/walnut.jpg",
    color: "from-amber-900 to-amber-950",
  },
  {
    id: "pine-wood",
    category: "wood",
    title: "Pine Wood",
    prompt: "creamy pine wood texture, even lighting",
    imageUrl: "/images/examples/wood/pine.jpg",
    color: "from-yellow-700 to-yellow-800",
  },
  {
    id: "maple-wood",
    category: "wood",
    title: "Maple Wood",
    prompt: "maple wood texture, even lighting",
    imageUrl: "/images/examples/wood/maple.jpg",
    color: "from-orange-700 to-orange-800",
  },

  // Concrete Textures
  {
    id: "gray-concrete",
    category: "concrete",
    title: "Gray Concrete",
    prompt: "texture of raw gray concrete, subtle surface variations, even lighting, sharp details",
    imageUrl: "/images/examples/concrete/gray.jpg",
    color: "from-gray-600 to-gray-700",
  },
  {
    id: "stamped-concrete",
    category: "concrete",
    title: "Stamped Concrete",
    prompt: "stamped concrete texture",
    imageUrl: "/images/examples/concrete/stamped.jpg",
    color: "from-gray-500 to-gray-600",
  },
  {
    id: "cracked-concrete",
    category: "concrete",
    title: "Cracked Concrete",
    prompt: "cracked concrete texture",
    imageUrl: "/images/examples/concrete/cracked.jpg",
    color: "from-slate-600 to-slate-700",
  },
  {
    id: "clay-brick",
    category: "brick",
    title: "Clay Brick",
    prompt: "burnt clay brick wall texture, even lighting, sharp details",
    imageUrl: "/images/examples/brick/clay.jpg",
    color: "from-red-800 to-red-900",
  },

  // Fabric Textures
  {
    id: "linen-fabric",
    category: "fabric",
    title: "Linen Fabric",
    prompt: "creamy linen texture, sharp details",
    imageUrl: "/images/examples/fabric/linen.jpg",
    color: "from-stone-300 to-stone-400",
  },
  {
    id: "silk-fabric",
    category: "fabric",
    title: "Silk Fabric",
    prompt: "glossy black silk texture, intricate details",
    imageUrl: "/images/examples/fabric/silk.jpg",
    color: "from-gray-900 to-gray-950",
  },
  {
    id: "leather-fabric",
    category: "fabric",
    title: "Leather",
    prompt: "plain black top-grain leather texture, intricate details",
    imageUrl: "/images/examples/fabric/leather.jpg",
    color: "from-amber-950 to-black",
  },
  {
    id: "cotton-fabric",
    category: "fabric",
    title: "Cotton Fabric",
    prompt: "red cotton texture",
    imageUrl: "/images/examples/fabric/cotton.jpg",
    color: "from-red-600 to-red-700",
  },

  // Stone Textures
  {
    id: "marble-calcatta",
    category: "stone",
    title: "Marble Calacatta",
    prompt: "white marble texture, intricate details",
    imageUrl: "/images/examples/stone/marble.jpg",
    color: "from-slate-100 to-slate-200",
  },
  {
    id: "granite-herringbone",
    category: "stone",
    title: "Granite Herringbone",
    prompt: "matte granite texture, intricate details",
    imageUrl: "/images/examples/stone/granite.jpg",
    color: "from-gray-700 to-gray-800",
  },
  {
    id: "limestone-tile",
    category: "stone",
    title: "Limestone Tile",
    prompt: "limestone hexagonal tile texture",
    imageUrl: "/images/examples/stone/limestone.jpg",
    color: "from-stone-400 to-stone-500",
  },
];

// Helper to get examples by category
export function getExamplesByCategory(category: string): TextureExample[] {
  return TEXTURE_EXAMPLES.filter((ex) => ex.category === category);
}

// Helper to get example by ID
export function getExampleById(id: string): TextureExample | undefined {
  return TEXTURE_EXAMPLES.find((ex) => ex.id === id);
}

// Category labels for display
export const TEXTURE_CATEGORIES: Record<string, { name: string; icon: string }> = {
  wood: { name: "Wood Textures", icon: "🪵" },
  concrete: { name: "Concrete Textures", icon: "🧱" },
  brick: { name: "Brick Textures", icon: "🏠" },
  fabric: { name: "Fabric & Textile", icon: "🧵" },
  stone: { name: "Stone & Marble", icon: "🪨" },
};
