"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ReviewModal from "@/components/ReviewModal";
import axios from "axios";

function OrderSuccessContent() {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const orderIdParam = searchParams?.get('orderId');
    if (orderIdParam) {
      setOrderId(orderIdParam);
    }
  }, [searchParams]);

  const handleReviewSubmit = async (rating: number, comment: string) => {
    if (!orderId) return;

    try {
      await axios.post('/api/review', {
        orderId,
        rating,
        comment
      });
      alert('Thank you for your review!');
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF5ED] px-6 py-12">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-[#E8DFC8]">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-serif font-bold text-[#132E27] mb-3">
          Order Placed Successfully!
        </h1>
        <p className="text-[#132E27]/80 text-base mb-6 leading-relaxed">
          Thank you for placing your handcrafted order. We&apos;ve received your details and will contact you soon.
        </p>

        <div className="flex flex-col gap-3 items-center">
          <Link
            href="/"
            className="w-full bg-[#16342E] text-white px-6 py-3 rounded-full hover:bg-[#132E27] shadow-md transition-all duration-300 font-medium"
          >
            Go Back to Home
          </Link>

          {orderId && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="w-full bg-[#C59B4E] hover:bg-[#B88E3D] text-white px-6 py-3 rounded-full shadow-md transition-all duration-300 font-medium"
            >
              ⭐ Leave a Review
            </button>
          )}

          <p className="text-[#132E27]/70 text-sm mt-4">
            Want to know about your delivery?{" "}
            <a
              href="/contact"
              className="text-[#C59B4E] font-semibold hover:underline"
            >
              Contact us on WhatsApp
            </a>
          </p>
        </div>
      </div>

      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        orderId={orderId || ''}
        onSubmitReview={handleReviewSubmit}
      />
    </div>
  );
}

export default function OrderSuccess() {
  return (
    <Suspense fallback={<div className="text-center py-20">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}

