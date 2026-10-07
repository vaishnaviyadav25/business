"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { isAdminUser } from "@/utils/admin";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getCustomItems,
  saveCustomItems,
  resetCustomItemsToDefault,
  CustomItem
} from "@/utils/customOrderStore";
import {
  Palette,
  Plus,
  Trash2,
  Edit,
  Save,
  RotateCcw,
  Package,
  Image as ImageIcon,
  Check,
  X,
  ArrowLeft,
  Sparkles,
  Upload
} from "lucide-react";

export default function AdminCustomItemsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<CustomItem[]>([]);
  const [editingItem, setEditingItem] = useState<CustomItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");

  const router = useRouter();

  // Auth protection
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser || !isAdminUser(currentUser)) {
        router.push("/login");
      } else {
        setUser(currentUser);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  // Load custom items
  useEffect(() => {
    setItems(getCustomItems());
    const handleUpdate = () => {
      setItems(getCustomItems());
    };
    window.addEventListener("custom_items_updated", handleUpdate);
    return () => window.removeEventListener("custom_items_updated", handleUpdate);
  }, []);

  const handleCreateNew = () => {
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
    setEditingItem(newItem);
    setIsCreatingNew(true);
  };

  const handleEdit = (item: CustomItem) => {
    setEditingItem(JSON.parse(JSON.stringify(item)));
    setIsCreatingNew(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this custom item?")) {
      const updated = items.filter((item) => item.id !== id);
      setItems(updated);
      saveCustomItems(updated);
      showSuccess("Item deleted successfully!");
    }
  };

  const handleResetDefaults = () => {
    if (confirm("Reset custom items to default product catalog?")) {
      const restored = resetCustomItemsToDefault();
      setItems(restored);
      showSuccess("Catalog reset to defaults!");
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) {
      alert("Please provide an item name.");
      return;
    }

    let updatedList: CustomItem[];
    if (isCreatingNew) {
      updatedList = [...items, editingItem];
    } else {
      updatedList = items.map((item) => (item.id === editingItem.id ? editingItem : item));
    }

    setItems(updatedList);
    saveCustomItems(updatedList);
    setEditingItem(null);
    showSuccess(isCreatingNew ? "New custom item added!" : "Custom item updated!");
  };

  const showSuccess = (msg: string) => {
    setSaveSuccessMsg(msg);
    setTimeout(() => setSaveSuccessMsg(""), 3000);
  };

  // Helper to update color specific image
  const setColorImage = (colorName: string, imageUrl: string) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      colorImages: {
        ...(editingItem.colorImages || {}),
        [colorName]: imageUrl
      }
    });
  };

  // Helper for image upload (File to Base64 data URL)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, colorName?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (colorName) {
        setColorImage(colorName, base64Url);
      } else if (editingItem) {
        setEditingItem({ ...editingItem, image: base64Url });
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#132E27] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#132E27]">Loading Admin Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Top Admin Header Bar */}
        <div className="bg-white rounded-3xl p-6 border border-[#E8DFC8] shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16342E]/10 border border-[#16342E]/20 text-[#16342E] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles size={14} className="text-[#C59B4E]" /> Admin Control Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#132E27]">
              Manage Custom Products & Color Images
            </h1>
            <p className="text-xs sm:text-sm text-[#132E27]/70">
              Add new items, configure available colors, and set specific images for each color option.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/orders"
              className="px-4 py-2.5 rounded-full border border-[#E8DFC8] bg-[#FAF5ED] text-[#132E27] text-xs font-bold hover:bg-white transition-all flex items-center gap-2"
            >
              <Package size={15} />
              Orders Dashboard
            </Link>

            <button
              onClick={handleCreateNew}
              className="px-5 py-2.5 rounded-full bg-[#16342E] text-white text-xs font-bold shadow-md hover:bg-[#132E27] transition-all flex items-center gap-2"
            >
              <Plus size={15} className="text-[#C59B4E]" />
              Add New Custom Item
            </button>

            <button
              onClick={handleResetDefaults}
              className="px-3.5 py-2.5 rounded-full border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 transition-all flex items-center gap-1.5"
              title="Reset Catalog to Defaults"
            >
              <RotateCcw size={14} />
              Reset Defaults
            </button>
          </div>
        </div>

        {/* Success Alert Banner */}
        {saveSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold px-4 py-3 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Check size={16} />
              {saveSuccessMsg}
            </div>
            <button onClick={() => setSaveSuccessMsg("")}><X size={14} /></button>
          </motion.div>
        )}

        {/* Custom Items Grid Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-[#E8DFC8] shadow-md p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Product Photo & Badge */}
                <div className="relative w-full h-48 bg-[#FAF5ED] rounded-2xl overflow-hidden border border-[#E8DFC8] flex items-center justify-center p-3">
                  <Image
                    src={item.image || "/custom_tulip_keychain.jpg"}
                    alt={item.name}
                    width={200}
                    height={200}
                    className="object-contain max-h-full drop-shadow"
                  />
                  <span className="absolute top-2.5 right-2.5 bg-[#16342E] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                    ₹{item.price}
                  </span>
                  <span className="absolute top-2.5 left-2.5 bg-white/90 text-[#132E27] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#E8DFC8]">
                    {item.category}
                  </span>
                </div>

                {/* Info */}
                <div>
                  <h3 className="font-serif font-bold text-[#132E27] text-lg">{item.name}</h3>
                  <p className="text-xs text-[#132E27]/70 mt-1 line-clamp-2">{item.description}</p>
                </div>

                {/* Available Colors Summary */}
                <div className="space-y-1.5 pt-2 border-t border-[#FAF5ED]">
                  <p className="text-[11px] font-bold text-[#132E27] uppercase tracking-wider">
                    Yarn Colors ({item.flowerColors.length}):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {item.flowerColors.map((color) => {
                      const hasSpecificImg = !!item.colorImages?.[color];
                      return (
                        <span
                          key={color}
                          className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 font-medium ${
                            hasSpecificImg
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-[#FAF5ED] border-[#E8DFC8] text-[#132E27]"
                          }`}
                        >
                          {color} {hasSpecificImg && "📷"}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-[#E8DFC8]">
                <button
                  onClick={() => handleEdit(item)}
                  className="flex-1 bg-[#16342E] hover:bg-[#132E27] text-white py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Edit size={14} className="text-[#C59B4E]" /> Edit Colors & Images
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete Item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* EDIT / CREATE ITEM MODAL */}
        <AnimatePresence>
          {editingItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-3xl border border-[#E8DFC8] shadow-2xl max-w-3xl w-full p-6 sm:p-8 relative my-8"
              >
                <button
                  onClick={() => setEditingItem(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-[#FAF5ED] text-[#132E27] hover:bg-gray-200"
                >
                  <X size={18} />
                </button>

                <div className="flex items-center gap-2 border-b border-[#E8DFC8] pb-4 mb-6">
                  <Palette size={22} className="text-[#C59B4E]" />
                  <h2 className="font-serif font-bold text-[#132E27] text-xl">
                    {isCreatingNew ? "Add New Custom Item" : `Edit Custom Product: ${editingItem.name}`}
                  </h2>
                </div>

                <form onSubmit={handleSaveForm} className="space-y-6">
                  
                  {/* Basic Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingItem.name}
                        onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                        placeholder="e.g. Crochet Lavender Keychain"
                        className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        value={editingItem.price}
                        onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                        className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        Category
                      </label>
                      <select
                        value={editingItem.category}
                        onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                        className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E]"
                      >
                        <option value="Keychains & Charms">Keychains & Charms</option>
                        <option value="Yarn Flowers">Yarn Flowers</option>
                        <option value="Handkerchiefs">Handkerchiefs</option>
                        <option value="Hair Accessories">Hair Accessories</option>
                        <option value="Bags & Pouches">Bags & Pouches</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#132E27] uppercase tracking-wider mb-1">
                        Default Main Image URL or Upload File
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingItem.image}
                          onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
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
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={editingItem.description}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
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
                      value={editingItem.flowerColors.join(", ")}
                      onChange={(e) => {
                        const colors = e.target.value.split(",").map((c) => c.trim()).filter(Boolean);
                        setEditingItem({ ...editingItem, flowerColors: colors });
                      }}
                      placeholder="Blush Pink, Red, Yellow, Lavender, Sky Blue, White, Sage Green"
                      className="w-full px-3.5 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27]"
                    />
                    <p className="text-[11px] text-[#132E27]/60">Separate color names with commas.</p>
                  </div>

                  {/* DYNAMIC SPECIFIC COLOR IMAGES SECTION */}
                  <div className="space-y-4 pt-4 border-t border-[#E8DFC8]">
                    <div>
                      <h3 className="text-xs font-bold text-[#132E27] uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon size={15} className="text-[#C59B4E]" />
                        Upload / Add Specific Photo for Each Yarn Color (Dynamic Preview):
                      </h3>
                      <p className="text-[11px] text-[#132E27]/70 mt-1">
                        When a customer selects a yarn color in the studio, if a specific image URL is added below for that color, the customer will see that exact color photo!
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 border border-[#E8DFC8] rounded-2xl bg-[#FAF5ED]/50">
                      {editingItem.flowerColors.map((colorName) => {
                        const currentColorImg = editingItem.colorImages?.[colorName] || "";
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
                                  Custom Image Set
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="relative w-12 h-12 bg-[#FAF5ED] rounded-lg border overflow-hidden flex-shrink-0 flex items-center justify-center">
                                <Image
                                  src={currentColorImg || editingItem.image || "/custom_tulip_keychain.jpg"}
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
                      onClick={() => setEditingItem(null)}
                      className="px-5 py-2.5 rounded-full border border-[#E8DFC8] text-xs font-bold text-[#132E27] hover:bg-[#FAF5ED]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-7 py-2.5 rounded-full bg-[#16342E] hover:bg-[#132E27] text-white text-xs font-bold shadow-md flex items-center gap-2"
                    >
                      <Save size={15} className="text-[#C59B4E]" />
                      Save Product & Color Images
                    </button>
                  </div>

                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
