export interface CustomItem {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string; // Default main photo
  flowerColors: string[];
  wrapColors: string[];
  colorImages?: Record<string, string>; // Specific color photos e.g. { "Red": "url", "Yellow": "url" }
}

export const DEFAULT_CUSTOM_ITEMS: CustomItem[] = [
  {
    id: "tulip-keychain",
    name: "Crochet Tulip Bouquet Keychain",
    price: 199,
    category: "Keychains & Charms",
    description: "Hand-wrapped mini crochet tulip bouquet keychain with ribbon bow.",
    image: "/custom_tulip_keychain.jpg",
    flowerColors: ["Blush Pink", "Red", "Yellow", "Lavender", "Sky Blue", "White", "Sage Green"],
    wrapColors: ["Tan Yarn Wrap", "Vintage Pink", "Cream White", "Sage Green"],
    colorImages: {
      "Blush Pink": "/custom_tulip_keychain.jpg"
    }
  },
  {
    id: "flowerpot-keychain",
    name: "Crochet Flower Pot Keychain",
    price: 249,
    category: "Keychains & Charms",
    description: "Mini yarn flower pot bouquet with delicate ribbon bow.",
    image: "/custom_flowerpot_keychain.jpg",
    flowerColors: ["Blush Pink", "Red", "Yellow", "Lavender", "Sky Blue", "White"],
    wrapColors: ["Pink Pot", "Cream White", "Sage Green"],
    colorImages: {
      "Blush Pink": "/custom_flowerpot_keychain.jpg"
    }
  },
  {
    id: "white-lily",
    name: "Handcrafted White Lily Stem",
    price: 299,
    category: "Yarn Flowers",
    description: "Crochet lily flower stem with leaf & golden stamen.",
    image: "/custom_white_lily.jpg",
    flowerColors: ["White", "Blush Pink", "Yellow", "Lavender", "Sky Blue", "Red"],
    wrapColors: ["Forest Green", "Sage Green"],
    colorImages: {
      "White": "/custom_white_lily.jpg"
    }
  },
  {
    id: "butterfly-keychain",
    name: "Pastel Butterfly Charm",
    price: 149,
    category: "Keychains & Charms",
    description: "Woven butterfly keychain strap with metal keyring.",
    image: "/custom_butterfly_keychain.jpg",
    flowerColors: ["Sky Blue", "Blush Pink", "Lavender", "Yellow", "White"],
    wrapColors: ["Silver Keyring", "Gold Keyring"],
    colorImages: {
      "Sky Blue": "/custom_butterfly_keychain.jpg"
    }
  },
  {
    id: "hanky",
    name: "Embroidered Handkerchief",
    price: 199,
    category: "Handkerchiefs",
    description: "Pure cotton hanky with personalized floral embroidery & monogram.",
    image: "/rose.jpeg",
    flowerColors: ["Red", "Blush Pink", "Lavender", "Yellow", "Sky Blue"],
    wrapColors: ["Cream White", "Pure White"],
    colorImages: {
      "Red": "/rose.jpeg"
    }
  },
  {
    id: "hairclip",
    name: "Floral Embroidery Hairclip",
    price: 149,
    category: "Hair Accessories",
    description: "Hand-stitched floral hair accessories & snap clips.",
    image: "/Butterflies.jpeg",
    flowerColors: ["Sky Blue", "Blush Pink", "Red", "Yellow", "Lavender"],
    wrapColors: ["Cream White", "Blush Pink", "Sage Green"],
    colorImages: {
      "Sky Blue": "/Butterflies.jpeg"
    }
  },
  {
    id: "potli-bag",
    name: "Crochet Drawstring Potli Bag",
    price: 699,
    category: "Bags & Pouches",
    description: "Handcrafted woven yarn potli pouch with pearl/tassel ties.",
    image: "/potli.jpeg",
    flowerColors: ["Blush Pink", "Red", "Yellow", "Lavender", "Sky Blue"],
    wrapColors: ["Cream White", "Tan Yarn Wrap", "Sage Green"],
    colorImages: {
      "Blush Pink": "/potli.jpeg"
    }
  }
];

const STORAGE_KEY = "vaishnavi_custom_items_v2";

export function getCustomItems(): CustomItem[] {
  if (typeof window === "undefined") return DEFAULT_CUSTOM_ITEMS;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return DEFAULT_CUSTOM_ITEMS;
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to parse custom items from localStorage:", err);
  }
  return DEFAULT_CUSTOM_ITEMS;
}

export function saveCustomItems(items: CustomItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("custom_items_updated"));
  } catch (err) {
    console.error("Failed to save custom items to localStorage:", err);
  }
}

export function resetCustomItemsToDefault(): CustomItem[] {
  saveCustomItems(DEFAULT_CUSTOM_ITEMS);
  return DEFAULT_CUSTOM_ITEMS;
}
