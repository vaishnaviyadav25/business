"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function CardPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const amount = searchParams?.get("amount") || "0";
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // Get order data from localStorage
      const storedOrder = localStorage.getItem("pendingOrder");
      if (!storedOrder) {
        alert("No order data found. Please try again.");
        setProcessing(false);
        return;
      }

      const orderData = JSON.parse(storedOrder);

      // Create order in database
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error('Failed to create order');
      }

      const result = await response.json();

      // Simulate payment processing
      setTimeout(() => {
        alert(`Payment of ₹${amount} successful!`);

        // Clear pending order and cart
        localStorage.removeItem("pendingOrder");
        localStorage.removeItem("cart");

        // Redirect to success page with orderId
        router.push(`/order-success?orderId=${result.orderId}`);
      }, 2000);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-12 px-4 sm:px-6">
      <div className="max-w-md mx-auto">
        <div className="bg-white border border-[#E8DFC8] shadow-xl rounded-3xl p-8">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-center text-[#132E27] mb-6">
            Card Payment 💳
          </h1>

          <div className="mb-6 p-4 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC8]">
            <p className="text-center text-[#132E27] font-bold text-lg">
              Amount to Pay: <span className="text-[#C59B4E]">₹{amount}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#132E27] uppercase tracking-wider mb-2">
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                placeholder="1234 5678 9012 3456"
                className="w-full px-4 py-3 border border-[#E8DFC8] rounded-xl focus:ring-2 focus:ring-[#C59B4E] focus:border-transparent transition-all outline-none bg-white text-[#132E27]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#132E27] uppercase tracking-wider mb-2">
                  Expiry Date
                </label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="MMYY"
                  className="w-full px-4 py-3 border border-[#E8DFC8] rounded-xl focus:ring-2 focus:ring-[#C59B4E] focus:border-transparent transition-all outline-none bg-white text-[#132E27]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#132E27] uppercase tracking-wider mb-2">
                  CVV
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="123"
                  className="w-full px-4 py-3 border border-[#E8DFC8] rounded-xl focus:ring-2 focus:ring-[#C59B4E] focus:border-transparent transition-all outline-none bg-white text-[#132E27]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#132E27] uppercase tracking-wider mb-2">
                Cardholder Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-[#E8DFC8] rounded-xl focus:ring-2 focus:ring-[#C59B4E] focus:border-transparent transition-all outline-none bg-white text-[#132E27]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={processing}
              className={`w-full py-3.5 px-6 rounded-full font-semibold text-white transition-all duration-300 ${
                processing
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#16342E] hover:bg-[#132E27] hover:scale-105 shadow-md"
              }`}
            >
              {processing ? "Processing Payment..." : `Pay ₹${amount}`}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/payment"
              className="text-[#132E27] hover:text-[#C59B4E] font-medium text-sm transition-colors"
            >
              ← Back to Payment Options
            </Link>
          </div>

          <p className="text-center text-[#132E27]/60 text-xs mt-4">
            Your payment is secure and encrypted 🔒
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CardPaymentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CardPaymentContent />
    </Suspense>
  );
}
