"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type OrderData = {
  orderId: string;
  products: Array<{
    name: string;
    price: number;
    quantity: number;
  }>;
  payment: {
    method: string;
    status: string;
    amount: number;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  message?: string;
};

export default function PaymentPage() {
  const router = useRouter();
  const [orderData, setOrderData] = useState<OrderData | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedOrder = localStorage.getItem("pendingOrder");
    if (storedOrder) {
      try {
        const parsedOrder: OrderData = JSON.parse(storedOrder);
        setOrderData(parsedOrder);
      } catch (err) {
        console.error("Error parsing pending order:", err);
        router.push("/order");
      }
    } else {
      router.push("/order");
    }
  }, [router]);



  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF5ED]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C59B4E] mx-auto"></div>
          <p className="mt-4 text-[#132E27]">Loading payment details...</p>
        </div>
      </div>
    );
  }

  // Calculate total quantity from products
  const totalQuantity = orderData.products.reduce((sum, product) => sum + product.quantity, 0);

  // Create WhatsApp message with payment details
  const whatsappMessage = encodeURIComponent(
    `Hello! I have placed an order and need to make payment.\n\nCustomer Name: ${orderData.customer.name}\nOrder ID: ${orderData.orderId}\nTotal Amount: ₹${orderData.payment.amount}\n\nPlease share your QR code for payment.`
  );

  const whatsappUrl = `https://wa.me/917722893524?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-[#E8DFC8] shadow-xl rounded-3xl p-8">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-center text-[#132E27] mb-6">
            Complete Your Payment 💳
          </h1>

          {/* Order Summary */}
          <div className="mb-8 p-6 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC8]">
            <h2 className="text-lg font-serif font-bold text-[#132E27] mb-3 border-b border-[#E8DFC8]/60 pb-2">Order Summary</h2>
            <div className="space-y-2 text-sm text-[#132E27]">
              <p><strong>Order ID:</strong> {orderData.orderId}</p>
              <p><strong>Customer:</strong> {orderData.customer.name}</p>
              <p><strong>Phone:</strong> {orderData.customer.phone}</p>
              <div className="mt-3">
                <p className="font-semibold mb-1">Products:</p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-[#132E27]/80">
                  {orderData.products.map((product, index) => (
                    <li key={index}>
                      {product.name} - ₹{product.price} × {product.quantity} = ₹{product.price * product.quantity}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="pt-2"><strong>Total Quantity:</strong> {totalQuantity}</p>
              <p className="text-[#C59B4E] font-bold text-xl mt-3 border-t border-[#E8DFC8]/60 pt-3"><strong>Total Amount:</strong> ₹{orderData.payment.amount}</p>
            </div>
          </div>

          {/* Payment Instructions */}
          <div className="mb-8 p-6 bg-[#16342E]/5 rounded-2xl border border-[#16342E]/20">
            <h2 className="text-xl font-serif font-bold text-[#16342E] mb-3">Payment Instructions 📱</h2>
            <div className="space-y-2 text-sm text-[#132E27]/80">
              <p>1. Click the WhatsApp button below to contact our payment team.</p>
              <p>2. Our team will share a QR code for payment.</p>
              <p>3. Complete your payment of <strong className="text-[#C59B4E]">₹{orderData.payment.amount}</strong> using any UPI app.</p>
              <p>4. Once payment is received, we&apos;ll update your order status to Completed.</p>
            </div>
          </div>

          {/* WhatsApp Payment Button */}
          <div className="mb-6">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#16342E] hover:bg-[#132E27] text-white font-bold py-4 px-6 rounded-full transition-all duration-300 flex items-center justify-center space-x-3 text-lg shadow-md hover:scale-105"
            >
              <span>💬</span>
              <span>Contact on WhatsApp for Payment</span>
            </a>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/order"
              className="flex-1 py-3 px-6 rounded-full font-semibold text-[#132E27] bg-[#FAF5ED] border border-[#E8DFC8] hover:bg-[#E8DFC8]/50 transition-all duration-300 text-center"
            >
              Back to Order
            </Link>
          </div>

          <p className="text-center text-[#132E27]/60 text-xs mt-4">
            Secure payment processing via WhatsApp QR 🔒
          </p>
        </div>
      </div>
    </div>
  );
}
