"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import axios from "axios";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { isAdminUser } from "@/utils/admin";
import {
  getCustomItems,
  saveCustomItems,
  CustomItem
} from "@/utils/customOrderStore";
import {
  Sparkles,
  Check,
  MessageSquare,
  X,
  Palette,
  Plus,
  Edit,
  Trash2,
  ShieldCheck,
  Upload,
  Save,
  Image as ImageIcon,
  ShoppingBag,
  ListPlus,
  ChevronRight,
  ArrowLeft
} from "lucide-react";

interface CatalogProduct {
  id: number | string;
  name: string;
  price: number;
  category: string;
  desc?: string;
  description?: string;
  images?: string[];
  image?: string;
}

// Fallback shop catalog items if API returns empty
const DEFAULT_SHOP_CATALOG: CatalogProduct[] = [
  {
    id: "cat-1",
    name: "Crochet Tulip Bouquet Keychain",
    price: 199,
    category: "Keychains & Charms",
    description: "Hand-wrapped mini crochet tulip bouquet keychain with ribbon bow.",
    images: ["/custom_tulip_keychain.jpg"]
  },
  {
    id: "cat-2",
    name: "Crochet Flower Pot Keychain",
    price: 249,
    category: "Keychains & Charms",
    description: "Mini yarn flower pot bouquet with delicate ribbon bow.",
    images: ["/custom_flowerpot_keychain.jpg"]
  },
  {
    id: "cat-3",
    name: "Handcrafted White Lily Stem",
    price: 299,
    category: "Yarn Flowers",
    description: "Crochet lily flower stem with leaf & golden stamen.",
    images: ["/custom_white_lily.jpg"]
  },
  {
    id: "cat-4",
    name: "Pastel Butterfly Charm",
    price: 149,
    category: "Keychains & Charms",
    description: "Woven butterfly keychain strap with metal keyring.",
    images: ["/custom_butterfly_keychain.jpg"]
  },
  {
    id: "cat-5",
    name: "Embroidered Handkerchief",
    price: 199,
    category: "Handkerchiefs",
    description: "Pure cotton hanky with personalized floral embroidery & monogram.",
    images: ["/rose.jpeg"]
  },
  {
    id: "cat-6",
    name: "Floral Embroidery Hairclip",
    price: 149,
    category: "Hair Accessories",
    description: "Hand-stitched floral hair accessories & snap clips.",
    images: ["/Butterflies.jpeg"]
  },
  {
    id: "cat-7",
    name: "Crochet Drawstring Potli Bag",
    price: 699,
    category: "Bags & Pouches",
    description: "Handcrafted woven yarn potli pouch with pearl/tassel ties.",
    images: ["/potli.jpeg"]
  }
];

// Color Swatch Hex Mapping for UI dots
const COLOR_CONFIGS: Record<string, { hex: string }> = {
  "Blush Pink": { hex: "#FF85A2" },
  "Red": { hex: "#E94D65" },
  "Yellow": { hex: "#F59E0B" },
  "Lavender": { hex: "#A78BFA" },
  "Sky Blue": { hex: "#60A5FA" },
  "White": { hex: "#FFFFFF" },
  "Cream White": { hex: "#FAF5ED" },
  "Pure White": { hex: "#FFFFFF" },
  "Sage Green": { hex: "#87A96B" },
  "Forest Green": { hex: "#16342E" },
  "Tan Yarn Wrap": { hex: "#D97706" },
  "Vintage Pink": { hex: "#FF85A2" },
  "Pink Pot": { hex: "#FF85A2" },
  "Silver Keyring": { hex: "#9CA3AF" },
  "Gold Keyring": { hex: "#C59B4E" }
};

export default function CustomOrderStudio() {
  const [customItems, setCustomItems] = useState<CustomItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<CustomItem | null>(null);
  const [selectedFlowerColor, setSelectedFlowerColor] = useState("");
  const [selectedWrapColor, setSelectedWrapColor] = useState("");
  const [monogramText, setMonogramText] = useState("");
  const [specialNote, setSpecialNote] = useState("");
  const [customerName, setCustomerName] = useState("");

  // Admin states
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminEditingItem, setAdminEditingItem] = useState<CustomItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [adminStep, setAdminStep] = useState<"SELECT_PRODUCT" | "CONFIGURE_COLORS">("SELECT_PRODUCT");
  const [shopCatalog, setShopCatalog] = useState<CatalogProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [adminSuccessMsg, setAdminSuccessMsg] = useState("");

  // Check auth for Admin privileges
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && isAdminUser(currentUser)) {
        setIsAdmin(true);
        setAdminUser(currentUser);
      } else {
        setIsAdmin(false);
        setAdminUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Load custom items from store
  useEffect(() => {
    setCustomItems(getCustomItems());
    const handleUpdate = () => {
      setCustomItems(getCustomItems());
    };
    window.addEventListener("custom_items_updated", handleUpdate);
    return () => window.removeEventListener("custom_items_updated", handleUpdate);
  }, []);

  // Fetch listed products from main shop database
  const fetchShopCatalog = async () => {
    setCatalogLoading(true);
    try {
      const response = await axios.get<CatalogProduct[]>('/api/products');
      if (Array.isArray(response.data) && response.data.length > 0) {
        setShopCatalog(response.data);
      } else {
        setShopCatalog(DEFAULT_SHOP_CATALOG);
      }
    } catch (err) {
      console.error("Failed to fetch shop products:", err);
      setShopCatalog(DEFAULT_SHOP_CATALOG);
    } finally {
      setCatalogLoading(false);
    }
  };

  const openCustomizer = (item: CustomItem) => {
    setSelectedItem(item);
    setSelectedFlowerColor(item.flowerColors[0] || "");
    setSelectedWrapColor(item.wrapColors[0] || "");
    setMonogramText("");
    setSpecialNote("");
  };

  const closeCustomizer = () => {
    setSelectedItem(null);
  };

  // Build WhatsApp Order Link
  const buildWhatsAppUrl = () => {
    if (!selectedItem) return "";

    const message = `Hello Vaishi! 🌸 I would like to place a Custom Order:

*Item:* ${selectedItem.name}
*Yarn Color Choice:* ${selectedFlowerColor}
*Wrap / Base Color:* ${selectedWrapColor}
${monogramText.trim() ? `*Embroidered Initial/Name:* "${monogramText}"\n` : ''}${specialNote.trim() ? `*Special Request:* "${specialNote}"\n` : ''}
*Total Price:* ₹${selectedItem.price + (monogramText.trim() ? 50 : 0)}
${customerName.trim() ? `*Customer Name:* ${customerName}` : ''}`;

    return `https://wa.me/917722893524?text=${encodeURIComponent(message)}`;
  };

  // Admin Actions
  const handleAdminStartAddProduct = () => {
    fetchShopCatalog();
    setAdminStep("SELECT_PRODUCT");
    setAdminEditingItem(null);
    setIsCreatingNew(true);
  };

  const handleSelectCatalogProduct = (product: CatalogProduct) => {
    const mainImg = product.images?.[0] || product.image || "/custom_tulip_keychain.jpg";
    const newItem: CustomItem = {
      id: "custom-item-" + Date.now(),
      name: product.name,
      price: product.price,
      category: product.category || "Keychains & Charms",
      description: product.desc || product.description || "Handcrafted custom crochet creation.",
      image: mainImg,
      flowerColors: ["Blush Pink", "Red", "Yellow", "Lavender", "Sky Blue", "White", "Sage Green"],
      wrapColors: ["Tan Yarn Wrap", "Cream White", "Sage Green"],
      colorImages: {
        "Blush Pink": mainImg
      }
    };
    setAdminEditingItem(newItem);
    setAdminStep("CONFIGURE_COLORS");
  };

  const handleCreateFromScratch = () => {
    const newItem: CustomItem = {
      id: "custom-item-" + Date.now(),
      name: "",
      price: 199,
      category: "Keychains & Charms",
      description: "",
      image: "/custom_tulip_keychain.jpg",
      flowerColors: ["Blush Pink", "Red", "Yellow", "Lavender"],
      wrapColors: ["Tan Yarn Wrap", "Cream White"],
      colorImages: {}
    };
    setAdminEditingItem(newItem);
    setAdminStep("CONFIGURE_COLORS");
  };

  const handleAdminEdit = (item: CustomItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAdminEditingItem(JSON.parse(JSON.stringify(item)));
    setIsCreatingNew(false);
    setAdminStep("CONFIGURE_COLORS");
  };

  const handleAdminDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm("Are you sure you want to remove this product from custom orders?")) {
      const updated = customItems.filter((item) => item.id !== id);
      setCustomItems(updated);
      saveCustomItems(updated);
      showAdminSuccess("Product removed from custom orders!");
    }
  };

  const handleAdminSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEditingItem || !adminEditingItem.name.trim()) {
      alert("Please enter a valid item name.");
      return;
    }

    let updatedList: CustomItem[];
    if (isCreatingNew) {
      updatedList = [...customItems, adminEditingItem];
    } else {
      updatedList = customItems.map((item) => (item.id === adminEditingItem.id ? adminEditingItem : item));
    }

    setCustomItems(updatedList);
    saveCustomItems(updatedList);
    setAdminEditingItem(null);
    showAdminSuccess(isCreatingNew ? `"${adminEditingItem.name}" added to Custom Orders!` : "Product colors updated!");
  };

  const setColorImage = (colorName: string, imageUrl: string) => {
    if (!adminEditingItem) return;
    setAdminEditingItem({
      ...adminEditingItem,
      colorImages: {
        ...(adminEditingItem.colorImages || {}),
        [colorName]: imageUrl
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, colorName?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (colorName) {
        setColorImage(colorName, base64Url);
      } else if (adminEditingItem) {
        setAdminEditingItem({ ...adminEditingItem, image: base64Url });
      }
    };
    reader.readAsDataURL(file);
  };

  const showAdminSuccess = (msg: string) => {
    setAdminSuccessMsg(msg);
    setTimeout(() => setAdminSuccessMsg(""), 3500);
  };

  const activeColorHex = COLOR_CONFIGS[selectedFlowerColor]?.hex || "#FF85A2";
  const activeDisplayImage = selectedItem?.colorImages?.[selectedFlowerColor] || selectedItem?.image || "";

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* ADMIN EXCLUSIVE CONTROL BANNER (ONLY VISIBLE WHEN LOGGED IN AS ADMIN) */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#132E27] text-white p-5 rounded-3xl border border-[#C59B4E]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#C59B4E]/20 text-[#C59B4E] rounded-2xl border border-[#C59B4E]/30">
                <ShieldCheck size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-bold text-white text-base sm:text-lg">
                    Admin Custom Order Controls
                  </h3>
                  <span className="bg-[#C59B4E] text-[#132E27] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Admin
                  </span>
                </div>
                <p className="text-xs text-white/70">
                  Select listed products from your shop catalog, assign available colors & color photos, and start offering custom orders!
                </p>
              </div>
            </div>

            <button
              onClick={handleAdminStartAddProduct}
              className="w-full sm:w-auto bg-[#C59B4E] hover:bg-[#b08840] text-[#132E27] px-6 py-3 rounded-full text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 hover:scale-105"
            >
              <Plus size={16} />
              Add Product for Custom Order
            </button>
          </motion.div>
        )}

        {/* Admin Success Message Toast */}
        {adminSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold px-4 py-3 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Check size={16} />
              {adminSuccessMsg}
            </div>
            <button onClick={() => setAdminSuccessMsg("")}><X size={14} /></button>
          </motion.div>
        )}

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#16342E]/10 border border-[#16342E]/20 text-[#16342E] text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} className="text-[#C59B4E]" /> Interactive Custom Studio
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#132E27]">
            Handcrafted <span className="text-[#C59B4E]">Custom Order Studio</span>
          </h1>

          <p className="text-[#132E27]/80 text-sm sm:text-base leading-relaxed">
            Select any handcrafted item below to choose your favorite yarn colors, wrap styles, embroidered monograms, and custom details before placing your order.
          </p>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {customItems.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl overflow-hidden border border-[#E8DFC8] shadow-md flex flex-col justify-between relative group"
            >
              {/* ADMIN EDIT / DELETE ACTION OVERLAY FOR THIS CARD */}
              {isAdmin && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-full border border-[#E8DFC8] shadow-sm">
                  <button
                    onClick={(e) => handleAdminEdit(item, e)}
                    className="p-1.5 rounded-full bg-[#16342E] text-white hover:bg-[#132E27] transition-colors"
                    title="Edit Item & Color Photos"
                  >
                    <Edit size={13} className="text-[#C59B4E]" />
                  </button>
                  <button
                    onClick={(e) => handleAdminDelete(item.id, e)}
                    className="p-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                    title="Remove from Custom Orders"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}

              {/* Product Photo */}
              <div className="relative w-full h-64 bg-[#FAF5ED] p-4 flex items-center justify-center">
                <Image
                  src={item.image || "/custom_tulip_keychain.jpg"}
                  alt={item.name}
                  width={300}
                  height={300}
                  className="object-contain max-h-full max-w-full drop-shadow-md"
                />
                {!isAdmin && (
                  <span className="absolute top-3 right-3 bg-[#16342E] text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                    ₹{item.price}
                  </span>
                )}
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-[#132E27] text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#E8DFC8]">
                  {item.category}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-[#132E27] text-lg">{item.name}</h3>
                    {isAdmin && (
                      <span className="bg-[#16342E]/10 text-[#16342E] text-xs font-bold px-2 py-0.5 rounded-full">
                        ₹{item.price}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#132E27]/70 mt-1 leading-relaxed">{item.description}</p>
                </div>

                {/* Customize Button */}
                <button
                  onClick={() => openCustomizer(item)}
                  className="w-full bg-[#16342E] hover:bg-[#132E27] text-white py-3 px-4 rounded-full font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 mt-4 hover:scale-[1.02]"
                >
                  <Palette size={15} className="text-[#C59B4E]" />
                  Customize Color & Monogram
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CUSTOMIZER MODAL FOR CUSTOMERS */}
        <AnimatePresence>
          {selectedItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-3xl border border-[#E8DFC8] shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative my-8"
              >
                {/* Close Button */}
                <button
                  onClick={closeCustomizer}
                  className="absolute top-4 right-4 p-2 rounded-full bg-[#FAF5ED] border border-[#E8DFC8] text-[#132E27] hover:bg-gray-200 transition-colors"
                >
                  <X size={18} />
                </button>

                {/* Modal Title */}
                <div className="flex items-center gap-3 border-b border-[#E8DFC8]/60 pb-4 mb-6">
                  <span className="text-2xl">🎨</span>
                  <div>
                    <h2 className="font-serif font-bold text-[#132E27] text-xl">
                      Customize {selectedItem.name}
                    </h2>
                    <p className="text-xs text-[#132E27]/70">Select your preferred yarn color, wrap style, & optional initials.</p>
                  </div>
                </div>

                {/* Modal Content Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  
                  {/* Left: Dynamic Specific Color Photo Preview */}
                  <div className="sm:col-span-5 space-y-3 text-center">
                    <div className="relative w-full h-56 sm:h-64 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC8] overflow-hidden flex items-center justify-center p-4 shadow-inner">
                      
                      <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                          key={activeDisplayImage}
                          src={activeDisplayImage || "/custom_tulip_keychain.jpg"}
                          alt={selectedItem.name}
                          fill
                          sizes="350px"
                          className="object-contain drop-shadow-md transition-all duration-300"
                        />
                      </div>

                      {/* Active Color Badge Tag on Top Left */}
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-[#132E27] border border-[#E8DFC8] shadow-sm flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: activeColorHex }} />
                        {selectedFlowerColor}
                      </div>
                    </div>

                    {/* Live Summary Pill */}
                    <div className="bg-[#FAF5ED] p-3 rounded-2xl border border-[#E8DFC8] text-left text-xs space-y-1">
                      <p className="font-bold text-[#132E27]">Selected Customization:</p>
                      <p className="text-[#132E27]/80">🌸 Color: <span className="font-semibold text-[#C59B4E]">{selectedFlowerColor}</span></p>
                      <p className="text-[#132E27]/80">📦 Base/Wrap: <span className="font-semibold text-[#C59B4E]">{selectedWrapColor}</span></p>
                      {monogramText.trim() && (
                        <p className="text-[#C59B4E] font-bold">✍️ Initials: &quot;{monogramText}&quot;</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Color Pickers & Monogram Input */}
                  <div className="sm:col-span-7 space-y-5">
                    
                    {/* 1. Flower / Yarn Color Selector */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-[#132E27] uppercase tracking-wider block">
                        1. Select Yarn Color:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {selectedItem.flowerColors.map((colorName) => {
                          const hex = COLOR_CONFIGS[colorName]?.hex || "#C59B4E";
                          const isSelected = selectedFlowerColor === colorName;
                          return (
                            <button
                              key={colorName}
                              onClick={() => setSelectedFlowerColor(colorName)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-[#16342E] text-white border-[#16342E] shadow-md font-bold scale-105 ring-2 ring-[#C59B4E]"
                                  : "bg-[#FAF5ED] text-[#132E27] border-[#E8DFC8] hover:border-[#C59B4E]"
                              }`}
                            >
                              <span className="w-3.5 h-3.5 rounded-full border border-black/20 flex-shrink-0" style={{ backgroundColor: hex }} />
                              {colorName}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Wrap / Base Color Selector */}
                    <div className="space-y-2 pt-2 border-t border-[#FAF5ED]">
                      <label className="text-xs font-bold text-[#132E27] uppercase tracking-wider block">
                        2. Select Wrap / Pot / Base Color:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {selectedItem.wrapColors.map((colorName) => {
                          const hex = COLOR_CONFIGS[colorName]?.hex || "#FAF5ED";
                          const isSelected = selectedWrapColor === colorName;
                          return (
                            <button
                              key={colorName}
                              onClick={() => setSelectedWrapColor(colorName)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-[#16342E] text-white border-[#16342E] shadow-sm font-bold scale-105"
                                  : "bg-[#FAF5ED] text-[#132E27] border-[#E8DFC8] hover:border-[#C59B4E]"
                              }`}
                            >
                              <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: hex }} />
                              {colorName}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Monogram / Initial Input */}
                    <div className="pt-2 border-t border-[#FAF5ED]">
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        3. Monogram / Name Embroidery (+₹50)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vaishnavi / V.Y."
                        value={monogramText}
                        onChange={(e) => setMonogramText(e.target.value)}
                        maxLength={15}
                        className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                      />
                    </div>

                    {/* 4. Special Requests */}
                    <div>
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        4. Special Instructions (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Specific ribbon color or gift message..."
                        value={specialNote}
                        onChange={(e) => setSpecialNote(e.target.value)}
                        className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                      />
                    </div>

                  </div>

                </div>

                {/* Price & Submit Order Footer */}
                <div className="mt-6 pt-4 border-t border-[#E8DFC8] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-[#132E27]/70 block">Total Calculated Price:</span>
                    <span className="text-2xl font-serif font-bold text-[#C59B4E]">
                      ₹{selectedItem.price + (monogramText.trim() ? 50 : 0)}
                    </span>
                  </div>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto bg-[#16342E] hover:bg-[#132E27] text-white px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={16} className="text-[#C59B4E]" />
                    Order This Color via WhatsApp
                  </a>
                </div>

              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ADMIN SELECT CATALOG PRODUCT OR CONFIGURE FORM MODAL */}
        <AnimatePresence>
          {isAdmin && (isCreatingNew || adminEditingItem) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-3xl border border-[#E8DFC8] shadow-2xl max-w-3xl w-full p-6 sm:p-8 relative my-8"
              >
                {/* Close Modal */}
                <button
                  onClick={() => {
                    setAdminEditingItem(null);
                    setIsCreatingNew(false);
                  }}
                  className="absolute top-4 right-4 p-2 rounded-full bg-[#FAF5ED] text-[#132E27] hover:bg-gray-200"
                >
                  <X size={18} />
                </button>

                {/* STEP 1: PICK FROM LISTED CATALOG PRODUCTS */}
                {adminStep === "SELECT_PRODUCT" && isCreatingNew && (
                  <div className="space-y-6">
                    <div className="border-b border-[#E8DFC8] pb-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#16342E]/10 text-[#16342E] text-xs font-bold uppercase tracking-wider mb-1">
                        Step 1 of 2
                      </div>
                      <h2 className="font-serif font-bold text-[#132E27] text-xl">
                        Select a Listed Shop Product to Enable Custom Orders
                      </h2>
                      <p className="text-xs text-[#132E27]/70">
                        Click any product listed in your store catalog below to configure its available yarn colors & color photos.
                      </p>
                    </div>

                    {catalogLoading ? (
                      <div className="py-12 text-center space-y-2">
                        <div className="w-8 h-8 border-3 border-[#16342E] border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-xs font-bold text-[#132E27]">Fetching your shop catalog...</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-1">
                          {shopCatalog.map((product) => {
                            const pImage = product.images?.[0] || product.image || "/custom_tulip_keychain.jpg";
                            return (
                              <div
                                key={product.id}
                                onClick={() => handleSelectCatalogProduct(product)}
                                className="bg-[#FAF5ED] hover:bg-white border border-[#E8DFC8] hover:border-[#C59B4E] p-4 rounded-2xl transition-all cursor-pointer shadow-sm hover:shadow-md flex items-center gap-3 group"
                              >
                                <div className="relative w-16 h-16 bg-white rounded-xl border border-[#E8DFC8] overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
                                  <Image
                                    src={pImage}
                                    alt={product.name}
                                    fill
                                    sizes="64px"
                                    className="object-contain"
                                  />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <span className="text-[10px] font-bold text-[#C59B4E] uppercase block">
                                    {product.category}
                                  </span>
                                  <h4 className="font-serif font-bold text-[#132E27] text-sm truncate group-hover:text-[#C59B4E] transition-colors">
                                    {product.name}
                                  </h4>
                                  <p className="text-xs font-bold text-[#16342E]">₹{product.price}</p>
                                </div>

                                <ChevronRight size={18} className="text-[#132E27]/40 group-hover:text-[#C59B4E] group-hover:translate-x-1 transition-all" />
                              </div>
                            );
                          })}
                        </div>

                        <div className="pt-3 border-t border-[#E8DFC8] flex items-center justify-between">
                          <span className="text-xs text-[#132E27]/60">Or create a custom product manually:</span>
                          <button
                            type="button"
                            onClick={handleCreateFromScratch}
                            className="text-xs font-bold text-[#16342E] underline flex items-center gap-1 hover:text-[#C59B4E]"
                          >
                            Create Item from Scratch <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 2: CONFIGURE COLORS & SPECIFIC PHOTOS */}
                {adminStep === "CONFIGURE_COLORS" && adminEditingItem && (
                  <div>
                    <div className="flex items-center justify-between border-b border-[#E8DFC8] pb-4 mb-6">
                      <div className="flex items-center gap-2">
                        {isCreatingNew && (
                          <button
                            type="button"
                            onClick={() => setAdminStep("SELECT_PRODUCT")}
                            className="p-1.5 rounded-full bg-[#FAF5ED] border border-[#E8DFC8] text-[#132E27] hover:bg-white"
                            title="Back to Product List"
                          >
                            <ArrowLeft size={16} />
                          </button>
                        )}
                        <div>
                          <h2 className="font-serif font-bold text-[#132E27] text-xl">
                            {isCreatingNew ? `Configure Custom Colors for "${adminEditingItem.name}"` : `Edit Product: ${adminEditingItem.name}`}
                          </h2>
                          <p className="text-xs text-[#132E27]/70">Add yarn colors, wrap styles, and assign specific color photos.</p>
                        </div>
                      </div>
                    </div>

                    <form onSubmit={handleAdminSaveForm} className="space-y-6">
                      
                      {/* Basic Details Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                            Product Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={adminEditingItem.name}
                            onChange={(e) => setAdminEditingItem({ ...adminEditingItem, name: e.target.value })}
                            placeholder="e.g. Crochet Lavender Bouquet"
                            className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                            Base Price (₹) *
                          </label>
                          <input
                            type="number"
                            required
                            value={adminEditingItem.price}
                            onChange={(e) => setAdminEditingItem({ ...adminEditingItem, price: Number(e.target.value) })}
                            className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                            Category
                          </label>
                          <input
                            type="text"
                            value={adminEditingItem.category}
                            onChange={(e) => setAdminEditingItem({ ...adminEditingItem, category: e.target.value })}
                            className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                            Main Default Image URL or Upload File
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={adminEditingItem.image}
                              onChange={(e) => setAdminEditingItem({ ...adminEditingItem, image: e.target.value })}
                              placeholder="/custom_tulip_keychain.jpg or https://..."
                              className="flex-1 px-3 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27]"
                            />
                            <label className="cursor-pointer bg-[#16342E] text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                              <Upload size={13} />
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e)} />
                            </label>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                          Product Description
                        </label>
                        <textarea
                          rows={2}
                          value={adminEditingItem.description}
                          onChange={(e) => setAdminEditingItem({ ...adminEditingItem, description: e.target.value })}
                          className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                        />
                      </div>

                      {/* Manage Available Yarn Colors */}
                      <div className="space-y-2 pt-4 border-t border-[#E8DFC8]">
                        <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider">
                          Available Yarn Colors (Comma Separated):
                        </label>
                        <input
                          type="text"
                          value={adminEditingItem.flowerColors.join(", ")}
                          onChange={(e) => {
                            const colors = e.target.value.split(",").map((c) => c.trim()).filter(Boolean);
                            setAdminEditingItem({ ...adminEditingItem, flowerColors: colors });
                          }}
                          placeholder="Blush Pink, Red, Yellow, Lavender, Sky Blue, White, Sage Green"
                          className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27]"
                        />
                      </div>

                      {/* DYNAMIC SPECIFIC COLOR IMAGES SECTION */}
                      <div className="space-y-4 pt-4 border-t border-[#E8DFC8]">
                        <div>
                          <h3 className="text-xs font-bold text-[#132E27] uppercase tracking-wider flex items-center gap-2">
                            <ImageIcon size={15} className="text-[#C59B4E]" />
                            Upload / Link Photo for Each Color Variant:
                          </h3>
                          <p className="text-[11px] text-[#132E27]/70 mt-1">
                            When a customer clicks a color swatch, if an image is provided below for that color, the customer will see that exact color photo!
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 border border-[#E8DFC8] rounded-2xl bg-[#FAF5ED]/50">
                          {adminEditingItem.flowerColors.map((colorName) => {
                            const currentColorImg = adminEditingItem.colorImages?.[colorName] || "";
                            return (
                              <div
                                key={colorName}
                                className="bg-white p-3 rounded-xl border border-[#E8DFC8] space-y-2 flex flex-col justify-between"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-[#132E27] flex items-center gap-1.5">
                                    🌸 {colorName}
                                  </span>
                                  {currentColorImg && (
                                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                                      Photo Set
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  <div className="relative w-12 h-12 bg-[#FAF5ED] rounded-lg border overflow-hidden flex-shrink-0 flex items-center justify-center">
                                    <Image
                                      src={currentColorImg || adminEditingItem.image || "/custom_tulip_keychain.jpg"}
                                      alt={colorName}
                                      fill
                                      sizes="48px"
                                      className="object-contain"
                                    />
                                  </div>

                                  <div className="flex-1 space-y-1">
                                    <input
                                      type="text"
                                      placeholder="Image URL or upload..."
                                      value={currentColorImg}
                                      onChange={(e) => setColorImage(colorName, e.target.value)}
                                      className="w-full px-2.5 py-1 text-[11px] border border-[#E8DFC8] rounded-lg bg-[#FAF5ED] text-[#132E27]"
                                    />
                                    <div className="flex items-center gap-2">
                                      <label className="cursor-pointer text-[10px] font-bold text-[#16342E] underline flex items-center gap-1">
                                        <Upload size={10} /> Upload File
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) => handleFileUpload(e, colorName)}
                                        />
                                      </label>
                                      {currentColorImg && (
                                        <button
                                          type="button"
                                          onClick={() => setColorImage(colorName, "")}
                                          className="text-[10px] text-red-600 underline"
                                        >
                                          Clear
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Form Footer Action Buttons */}
                      <div className="pt-4 border-t border-[#E8DFC8] flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setAdminEditingItem(null);
                            setIsCreatingNew(false);
                          }}
                          className="px-5 py-2.5 rounded-full border border-[#E8DFC8] text-xs font-bold text-[#132E27] hover:bg-[#FAF5ED]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-7 py-2.5 rounded-full bg-[#16342E] hover:bg-[#132E27] text-white text-xs font-bold shadow-md flex items-center gap-2 hover:scale-105 transition-all"
                        >
                          <Save size={15} className="text-[#C59B4E]" />
                          Save & Enable for Custom Studio
                        </button>
                      </div>

                    </form>
                  </div>
                )}

              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
