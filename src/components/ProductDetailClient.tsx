"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import axios from "axios";

interface Product {
  id: number | string;
  category: string;
  name: string;
  price: number;
  images: string[];
  desc: string;
  material: string;
  size: string;
  care: string;
}

// Helper function to create SEO-friendly URLs from product names
const createProductSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim();
};

export default function ProductDetailClient() {
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!params?.slug) {
          router.push('/product');
          return;
        }
        
        const slug = params.slug as string;
        // Safe parsing of slug to extract product ID
        const slugParts = slug.split('-');
        const productId = slugParts[0];
        
        // Validate product ID exists
        if (!productId) {
          router.push('/product');
          return;
        }

        const response = await axios.get<Product[]>('/api/products');
        // Handle both string and numeric IDs
        const foundProduct = response.data.find(p => 
          String(p.id) === productId || p.id === Number(productId)
        );
        
        if (!foundProduct) {
          router.push('/product');
          return;
        }

        // Verify the slug matches the product name for SEO consistency
        const expectedSlug = `${foundProduct.id}-${createProductSlug(foundProduct.name)}`;
        if (slug !== expectedSlug) {
          // Redirect to correct canonical URL
          router.replace(`/product/${expectedSlug}`);
          return;
        }

        setProduct(foundProduct);
      } catch (error) {
        console.error('Error fetching product:', error);
        router.push('/product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params, router]);

  const addToCart = (product: Product) => {
    const cart: (Product & { quantity: number })[] = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );
    const existingIndex = cart.findIndex((item) => String(item.id) === String(product.id));

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    router.push("/cart");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#C59B4E] mx-auto"></div>
          <p className="mt-4 text-[#132E27] font-medium">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-3xl border border-[#E8DFC8]">
          <h1 className="text-2xl font-serif font-bold text-[#132E27] mb-4">Product not found</h1>
          <Link 
            href="/product" 
            className="bg-[#16342E] text-white px-6 py-3 rounded-full hover:bg-[#132E27] transition-all duration-300 inline-block font-medium"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-10">
      <div className="container mx-auto px-4">
        {/* Breadcrumb Navigation */}
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-[#132E27]/70">
            <Link href="/" className="hover:text-[#C59B4E] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/product" className="hover:text-[#C59B4E] transition-colors">Products</Link>
            <span>/</span>
            <span className="text-[#C59B4E] font-medium">{product.name}</span>
          </div>
        </nav>

        <motion.div
          className="bg-white border border-[#E8DFC8] shadow-xl rounded-3xl max-w-6xl mx-auto p-6 sm:p-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Product Images */}
            <div className="flex-1">
              <motion.div
                key={product.images[activeImage]}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="relative rounded-3xl overflow-hidden w-full h-96 lg:h-[480px] flex items-center justify-center bg-[#FAF5ED] shadow-inner border border-[#E8DFC8]"
              >
                <Image
                  src={product.images[activeImage]}
                  alt={product.name}
                  width={600}
                  height={600}
                  className="object-contain max-h-full max-w-full drop-shadow-md"
                  priority
                />
              </motion.div>

              {/* Thumbnail Images */}
              <div className="flex justify-center mt-6 gap-3 flex-wrap">
                {product.images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-xl cursor-pointer transition-all duration-300 border-2 overflow-hidden relative bg-[#FAF5ED] flex items-center justify-center ${
                      activeImage === i
                        ? "border-[#C59B4E] scale-105 shadow-md"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${i + 1}`}
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Details */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="inline-block bg-[#16342E]/10 text-[#16342E] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>

                <h1 className="text-3xl lg:text-4xl font-serif font-bold text-[#132E27] mb-4">
                  {product.name}
                </h1>

                <p className="text-[#132E27]/80 mb-6 text-lg leading-relaxed">
                  {product.desc}
                </p>

                {/* Product Specifications */}
                <div className="bg-[#FAF5ED] rounded-2xl p-6 border border-[#E8DFC8] mb-6">
                  <h3 className="font-serif font-bold text-[#132E27] mb-3 text-lg">Product Details</h3>
                  <ul className="text-[#132E27]/80 space-y-2 text-sm">
                    <li className="flex justify-between border-b border-[#E8DFC8]/50 pb-2">
                      <strong className="text-[#132E27]">Material:</strong> 
                      <span>{product.material}</span>
                    </li>
                    <li className="flex justify-between border-b border-[#E8DFC8]/50 pb-2">
                      <strong className="text-[#132E27]">Size:</strong> 
                      <span>{product.size}</span>
                    </li>
                    <li className="flex justify-between pt-1">
                      <strong className="text-[#132E27]">Care:</strong> 
                      <span>{product.care}</span>
                    </li>
                  </ul>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="font-medium text-[#132E27]">Quantity:</span>
                  <div className="flex items-center border border-[#E8DFC8] rounded-xl bg-white">
                    <button
                      onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                      className="px-4 py-2 text-lg font-bold text-[#132E27] hover:bg-[#FAF5ED] rounded-l-xl transition-colors"
                    >
                      −
                    </button>
                    <span className="px-6 py-2 font-semibold border-x border-[#E8DFC8] text-[#132E27]">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-4 py-2 text-lg font-bold text-[#132E27] hover:bg-[#FAF5ED] rounded-r-xl transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[#C59B4E]">
                      ₹{product.price * quantity}
                    </span>
                    {quantity > 1 && (
                      <span className="text-gray-500 text-sm">
                        (₹{product.price} each)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <Link
                  href={`/order?product=${encodeURIComponent(
                    product.name
                  )}&price=${product.price}&qty=${quantity}&image=${encodeURIComponent(
                    product.images[0]
                  )}&productUrl=${encodeURIComponent(`/product/${product.id}-${createProductSlug(product.name)}`)}`}
                  className="bg-[#C59B4E] hover:bg-[#B88E3D] text-white px-8 py-4 rounded-full hover:scale-105 shadow-md transition-all duration-300 text-center flex-1 font-medium text-lg"
                >
                  Buy Now
                </Link>

                <button
                  onClick={() => addToCart(product)}
                  className="border-2 border-[#16342E] text-[#16342E] px-8 py-4 rounded-full hover:bg-[#16342E] hover:text-white hover:scale-105 transition-all duration-300 flex-1 font-medium text-lg"
                >
                  Add to Cart
                </button>
              </div>

              {/* Back to Products Link */}
              <div className="mt-6 text-center">
                <Link
                  href="/product"
                  className="text-[#132E27] hover:text-[#C59B4E] font-medium inline-flex items-center gap-2 transition-colors text-sm"
                >
                  ← Back to All Products
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}