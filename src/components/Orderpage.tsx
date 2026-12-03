"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

type CartItem = {
  name: string;
  price: number;
  quantity: number;
  images?: string[];
};

export default function OrderPage() {
  const searchParams = useSearchParams();
  const urlProduct = searchParams?.get("product") || "";
  const urlPrice = parseFloat(searchParams?.get("price") || "0");

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [singleQuantity, setSingleQuantity] = useState(1);
  const [status, setStatus] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = localStorage.getItem("cart");
    if (stored) {
      try {
        const parsed: unknown = JSON.parse(stored);

        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = (parsed as Partial<CartItem>[]).map(
            (p: Partial<CartItem>) => ({
              name: p.name ?? "",
              price: Number(p.price) || 0,
              quantity: Number(p.quantity) || 1,
              images: p.images || [],
            })
          );
          setCartItems(normalized);
          return;
        }
      } catch (err) {
        console.error("Error parsing cart:", err);
      }
    }

    if (urlProduct && urlPrice > 0) {
      setCartItems([
        {
          name: urlProduct,
          price: urlPrice,
          quantity: 1,
        },
      ]);
      setSingleQuantity(1);
    } else {
      setCartItems([]);
    }
  }, [urlProduct, urlPrice]);

  const itemsToShow: CartItem[] =
    urlProduct && cartItems?.length === 1
      ? [{ ...cartItems[0], quantity: Math.max(1, singleQuantity) }]
      : cartItems;

  const totalQuantity = itemsToShow.reduce((sum, item) => sum + item.quantity, 0);
  const grandTotal = itemsToShow.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();
          if (data?.display_name) {
            setAddress(data.display_name);
          } else {
            setAddress(`Lat: ${latitude}, Lon: ${longitude}`);
          }
        } catch {
          setAddress(`Lat: ${latitude}, Lon: ${longitude}`);
        } finally {
          setLoadingLocation(false);
        }
      },
      (err) => {
        alert("Failed to get location: " + err.message);
        setLoadingLocation(false);
      }
    );
  };

  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const rawPhone = String(formData.get("phone") || "").trim();
    const cleanPhone = rawPhone.replace(/[\s\-()]/g, "").replace(/^\+91/, "");
    const addr = String(formData.get("address") || "").trim();

    if (!/^[a-zA-Z\s.'-]{2,}$/.test(name)) {
      setValidationError("Please enter a valid full name (letters only, at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidationError("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setValidationError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (addr.length < 10) {
      setValidationError("Please enter a complete delivery address (at least 10 characters).");
      return;
    }

    setStatus("loading");

    if (!itemsToShow?.length) {
      setStatus("error");
      return;
    }

    try {
      const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
      const form = e.currentTarget;
      const formData = new FormData(form);

      const orderData = {
        orderId,
        customer: {
          name,
          email,
          phone: cleanPhone,
          address: addr,
        },
        payment: {
          method: paymentMethod,
          amount: grandTotal,
        },
        specialInstructions: formData.get("message"),
        products: itemsToShow.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity
        })),
        grandTotal,
        totalQuantity,
        orderDate: new Date().toISOString(),
        orderStatus: paymentMethod === "Online" ? "Payment Pending" : "Pending"
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error("Failed to save order to database");
      }

      try {
        const productSummary = itemsToShow
          .map(
            (item) =>
              `${item.name} (Qty: ${item.quantity}, Price: ₹${item.price})`
          )
          .join(" | ");

        formData.append("products", productSummary);
        formData.append("grandTotal", `₹${grandTotal}`);
        formData.append("totalQuantity", String(totalQuantity));
        formData.append("paymentMethod", paymentMethod);
        formData.append("orderId", orderId);

        await fetch("https://formspree.io/f/manledon", {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
      } catch (formspreeError) {
        console.warn("Formspree submission failed:", formspreeError);
      }

      if (paymentMethod === "Online") {
        localStorage.setItem("pendingOrder", JSON.stringify(orderData));
        window.location.href = "/payment";
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.removeItem("cart");
      }
      setStatus("success");

    } catch (error) {
      console.error("Order submission failed:", error);
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF5ED] text-[#132E27] px-4 py-12">
      <div className="max-w-lg w-full bg-white border border-[#E8DFC8] rounded-3xl shadow-xl p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-bold text-center text-[#132E27] mb-6">
          Place Your Order 🛍️
        </h1>

        {itemsToShow.length === 0 ? (
          <p className="text-center text-gray-600 mb-4 text-sm">Your cart is empty 🛒</p>
        ) : (
          <>
            <div className="mb-6 border border-[#E8DFC8] rounded-2xl p-4 bg-[#FAF5ED]">
              <h2 className="font-serif text-lg font-bold text-[#132E27] mb-3 border-b border-[#E8DFC8] pb-2">
                Order Summary
              </h2>

              <ul className="space-y-3 text-gray-700 text-sm">
                {itemsToShow.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between border-b border-gray-200/60 pb-3 gap-3"
                  >
                    {item.images?.[0] && (
                      <div className="relative w-12 h-12 bg-white rounded-xl overflow-hidden p-1 flex-shrink-0 border border-[#E8DFC8]">
                        <Image
                          src={item.images[0]}
                          alt={item.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                    )}

                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 w-full">
                      <div className="flex-1">
                        <div className="font-bold text-[#132E27]">{item.name}</div>
                        <div className="text-xs text-gray-500">₹{item.price}</div>
                      </div>

                      <div className="flex items-center gap-3 text-center">
                        {urlProduct && cartItems.length === 1 ? (
                          <div className="flex items-center gap-1">
                            <label className="text-xs text-gray-600">Qty</label>
                            <input
                              type="number"
                              min={1}
                              value={singleQuantity}
                              onChange={(e) =>
                                setSingleQuantity(
                                  Math.max(1, Number(e.target.value) || 1)
                                )
                              }
                              className="w-14 border border-[#E8DFC8] rounded-lg px-2 py-1 text-xs bg-white"
                            />
                          </div>
                        ) : (
                          <div className="text-xs font-semibold">
                            Qty: {item.quantity}
                          </div>
                        )}

                        <div className="font-bold text-[#C59B4E] text-sm">
                          ₹{item.price * item.quantity}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between text-gray-700 text-xs mt-3 pt-2 border-t border-[#E8DFC8]">
                <div className="font-semibold">Total items</div>
                <div className="font-bold">{totalQuantity}</div>
              </div>

              <div className="flex justify-between text-[#132E27] font-bold text-base mt-2">
                <div>Grand Total</div>
                <div className="text-[#C59B4E] text-xl">₹{grandTotal}</div>
              </div>
            </div>
          </>
        )}

        {status === "success" ? (
          <div className="text-center space-y-4">
            <div className="text-emerald-700 font-bold text-lg bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              ✅ Thank you! Your order has been placed successfully.
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/"
                className="flex-1 bg-[#16342E] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#102722] transition text-center"
              >
                Go Back to Home
              </Link>
              <Link
                href="/my-orders"
                className="flex-1 bg-[#C59B4E] text-[#132E27] px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#b0873a] transition text-center"
              >
                View My Orders
              </Link>
            </div>

            <p className="text-xs text-gray-600 pt-2">
              Questions about delivery?{" "}
              <Link
                href="/contact"
                className="text-[#C59B4E] font-bold hover:underline"
              >
                Contact us on WhatsApp
              </Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              name="name"
              required
              minLength={2}
              placeholder="Full name"
              className="w-full border border-[#E0D4BB] rounded-xl p-3 text-sm focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED]"
            />

            <input
              type="email"
              name="email"
              required
              placeholder="Email address"
              className="w-full border border-[#E0D4BB] rounded-xl p-3 text-sm focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED]"
            />

            <input
              type="tel"
              name="phone"
              required
              maxLength={15}
              placeholder="10-digit phone number"
              className="w-full border border-[#E0D4BB] rounded-xl p-3 text-sm focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED]"
            />

            <div>
              <textarea
                name="address"
                required
                minLength={10}
                rows={3}
                placeholder="Delivery address (house no, street, city, pincode)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-[#E0D4BB] rounded-xl p-3 text-sm focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED] resize-none"
              />
              {validationError && (
                <p className="mt-2 text-xs text-rose-600 font-semibold">{validationError}</p>
              )}
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={loadingLocation}
                className="mt-1 text-xs text-[#C59B4E] hover:underline font-bold"
              >
                {loadingLocation
                  ? "Fetching location..."
                  : "📍 Use My Current Location"}
              </button>
            </div>

            <textarea
              name="message"
              rows={2}
              placeholder="Any special instructions — e.g., mention color preference"
              className="w-full border border-[#E0D4BB] rounded-xl p-3 text-sm focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED] resize-none"
            />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="flex gap-4 text-xs font-medium">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-[#C59B4E]"
                  />
                  Cash on Delivery (COD)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Online"
                    checked={paymentMethod === "Online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-[#C59B4E]"
                  />
                  Online Payment
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full bg-[#16342E] text-white font-bold py-3 rounded-xl hover:bg-[#102722] transition shadow-md text-sm"
              >
                {status === "loading" ? "Sending Order..." : "Place Order"}
              </button>
            </div>
          </form>
        )}

        {status === "error" && (
          <p className="text-rose-600 text-center text-xs mt-4 font-semibold">
            ❌ Something went wrong. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
