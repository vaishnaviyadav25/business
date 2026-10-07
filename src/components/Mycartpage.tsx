"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Heart, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  images: string[];
}

interface Product {
  id: number;
  category: string;
  name: string;
  price: number;
  images: string[];
  desc: string;
  material: string;
  size: string;
  care: string;
}

const Mycartpage: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [likedProducts, setLikedProducts] = useState<number[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const liked = JSON.parse(localStorage.getItem("likedProducts") || "[]");
      setCart(storedCart);
      setLikedProducts(liked);
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    if (isLoaded) fetchProducts();
  }, [isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart, isLoaded]);

  const removeItem = (id: number) => {
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const updateQuantity = (id: number, change: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  };

  const handleCheckout = () => {
    const productNames = cart.map((item) => item.name).join(", ");
    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    window.location.href = `/order?product=${encodeURIComponent(
      productNames
    )}&price=${encodeURIComponent(totalPrice)}`;
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen text-[#132E27] font-semibold text-lg bg-[#FAF5ED]">
        Loading your cart...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED] text-[#132E27] py-12 px-4 sm:px-8">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="font-serif text-3xl sm:text-4xl font-bold text-center text-[#132E27] mb-10"
      >
        My Cart 🛍️
      </motion.h1>

      {/* Cart Section */}
      {cart.length > 0 && (
        <div className="max-w-4xl mx-auto bg-white border border-[#E8DFC8] shadow-sm rounded-3xl p-6 sm:p-10 mb-8">
          <h2 className="font-serif text-2xl font-bold text-[#132E27] mb-6 border-b border-[#E8DFC8] pb-3">
            Your Cart Items
          </h2>
          <AnimatePresence>
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-100 py-4 gap-4"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative w-20 h-20 bg-[#FAF5ED] rounded-2xl overflow-hidden p-1 flex-shrink-0">
                    <Image
                      src={item.images[0]}
                      alt={item.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#132E27]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-500">₹{item.price}</p>

                    <div className="flex items-center mt-2 border rounded-lg bg-[#FAF5ED] w-max">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="px-2.5 py-0.5 text-sm font-bold text-[#132E27]"
                      >
                        −
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, +1)}
                        className="px-2.5 py-0.5 text-sm font-bold text-[#132E27]"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-[#C59B4E] font-bold text-sm mt-1">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-rose-500 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 size={16} /> Remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="flex justify-between items-center mt-8 text-lg font-bold text-[#132E27] border-t border-[#E8DFC8] pt-4">
            <span>Total:</span>
            <span className="text-[#C59B4E] text-2xl">₹{total}</span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 mt-8">
            <button
              onClick={clearCart}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 text-xs font-bold rounded-full hover:bg-gray-200 transition"
            >
              Clear Cart
            </button>

            <button
              onClick={handleCheckout}
              className="px-8 py-3 bg-[#16342E] text-white text-sm font-bold rounded-full hover:bg-[#102722] transition shadow-md flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Liked Items Section */}
      {likedProducts.length > 0 && (
        <div className="max-w-4xl mx-auto bg-white border border-[#E8DFC8] shadow-sm rounded-3xl p-6 sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-[#132E27] mb-6 flex items-center gap-2 border-b border-[#E8DFC8] pb-3">
            <Heart className="text-rose-500 fill-rose-500" size={22} /> Liked Items
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {products
              .filter((product) => likedProducts.includes(product.id as number))
              .map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-[#FAF5ED] border border-[#E8DFC8] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="relative w-full h-32 bg-white rounded-xl overflow-hidden mb-3 p-2">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <h3 className="text-sm font-bold text-[#132E27] mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-[#C59B4E] font-bold text-sm mb-3">₹{product.price}</p>
                  <div className="flex justify-between items-center">
                    <button
                      onClick={() => {
                        const cartItem = { ...product, id: Number(product.id), quantity: 1 };
                        const updatedCart = [...cart];
                        const existingIndex = updatedCart.findIndex((item) => item.id === Number(product.id));
                        if (existingIndex !== -1) {
                          updatedCart[existingIndex].quantity += 1;
                        } else {
                          updatedCart.push(cartItem);
                        }
                        setCart(updatedCart);
                      }}
                      className="bg-[#16342E] text-white px-4 py-1.5 rounded-full hover:bg-[#102722] transition text-xs font-semibold"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        const updatedLiked = likedProducts.filter((id) => id !== product.id);
                        setLikedProducts(updatedLiked);
                        localStorage.setItem("likedProducts", JSON.stringify(updatedLiked));
                      }}
                      className="text-rose-500 hover:text-rose-600 p-1"
                    >
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
      )}

      {cart.length === 0 && likedProducts.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F2E8D8] flex items-center justify-center text-2xl text-[#132E27] mb-2">
            🛍️
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#132E27]">
            Your cart is empty
          </h2>
          <p className="text-gray-500 text-sm max-w-sm">
            Add something special to your cart or browse our collections!
          </p>
          <Link
            href="/product"
            className="mt-4 bg-[#16342E] text-white px-8 py-3 rounded-full hover:bg-[#102722] transition font-bold text-xs shadow-md"
          >
            Explore Collections
          </Link>
        </div>
      )}
    </div>
  );
};

export default Mycartpage;
