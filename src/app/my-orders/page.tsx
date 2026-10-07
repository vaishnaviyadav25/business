"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import axios from "axios";
import ReviewModal from "@/components/ReviewModal";

type Order = {
  _id: string;
  orderId: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  products: Array<{
    name: string;
    price: number;
    quantity: number;
    images?: string[];
  }>;
  payment: {
    method: string;
    status: 'pending' | 'completed' | 'failed';
    paymentId?: string;
    amount: number;
  };
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderDate: string;
  deliveryDate?: string;
  review?: {
    rating: number;
    comment: string;
    date: string;
  };
  message?: string;
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchOrders(user);
      } else {
        setOrders([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchOrders = async (user: User) => {
    try {
      const response = await axios.get(`/api/my-orders?email=${encodeURIComponent(user.email!)}`);
      setOrders((response.data as { orders: Order[] }).orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleAddReview = (orderId: string) => {
    setSelectedOrderId(orderId);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (rating: number, comment: string) => {
    try {
      await axios.post('/api/review', {
        orderId: selectedOrderId,
        rating,
        comment
      });
      // Refresh orders to show the new review
      if (currentUser) {
        await fetchOrders(currentUser);
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'shipped': return 'text-blue-600 bg-blue-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      case 'confirmed': return 'text-purple-600 bg-purple-100';
      case 'pending': return 'text-orange-600 bg-orange-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-orange-600 bg-orange-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] py-20 px-4 sm:px-6 flex items-center justify-center">
        <div className="text-center max-w-md bg-white p-8 rounded-3xl shadow-lg border border-[#E8DFC8]">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-serif font-bold text-[#132E27] mb-2">Please Login</h1>
          <p className="text-[#132E27]/70 mb-6">You need to be logged in to view your orders.</p>
          <Link
            href="/login"
            className="bg-[#C59B4E] hover:bg-[#B88E3D] text-white px-8 py-3 rounded-full hover:scale-105 shadow-md transition-all duration-300 font-medium inline-block"
          >
            Login 🌸
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] py-20 px-4 sm:px-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4 text-[#C59B4E]">🌿</div>
          <p className="text-[#132E27]/80 font-medium">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold text-[#132E27] mb-3">My Orders</h1>
          <p className="text-[#132E27]/70">Track and manage your handcrafted orders</p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#E8DFC8] shadow-sm max-w-xl mx-auto p-8">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-serif font-bold text-[#132E27] mb-2">No Orders Yet</h2>
            <p className="text-[#132E27]/70 mb-6">You haven&apos;t placed any handcrafted orders yet.</p>
            <Link
              href="/product"
              className="bg-[#16342E] text-white px-8 py-3 rounded-full hover:bg-[#132E27] shadow-md hover:scale-105 transition-all duration-300 font-medium inline-block"
            >
              Start Shopping ✨
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 p-6 border border-[#E8DFC8] flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap justify-between items-start mb-4 gap-2 border-b border-[#FAF5ED] pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#132E27] font-serif">Order #{order.orderId}</h3>
                      <p className="text-xs text-gray-500">{new Date(order.orderDate).toLocaleDateString()}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#132E27]/70">Payment:</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getPaymentStatusColor(order.payment.status)}`}>
                        {order.payment.status}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm items-center">
                      <span className="text-[#132E27]/70">Total:</span>
                      <span className="font-bold text-[#C59B4E] text-lg">₹{order.payment.amount}</span>
                    </div>

                    <div className="pt-3 border-t border-[#E8DFC8]/60">
                      <h4 className="text-xs font-semibold text-[#132E27]/80 uppercase tracking-wider mb-2">Products:</h4>
                      <div className="space-y-1.5">
                        {order.products.map((product, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-[#132E27]/80">{product.name} (x{product.quantity})</span>
                            <span className="font-medium text-[#132E27]">₹{product.price * product.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.deliveryDate && (
                      <div className="flex justify-between text-sm pt-2">
                        <span className="text-[#132E27]/70">Delivery:</span>
                        <span className="font-medium text-green-700">{new Date(order.deliveryDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Review Section */}
                {order.orderStatus === 'delivered' && (
                  <div className="pt-4 border-t border-[#E8DFC8]/60 mt-4">
                    {order.review ? (
                      <div className="space-y-1 bg-[#FAF5ED] p-3 rounded-xl">
                        <h4 className="text-xs font-semibold text-[#132E27]">Your Review:</h4>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-sm ${i < order.review!.rating ? 'text-[#C59B4E]' : 'text-gray-300'}`}>
                              ★
                            </span>
                          ))}
                          <span className="text-xs text-gray-500 ml-2">
                            {new Date(order.review!.date).toLocaleDateString()}
                          </span>
                        </div>
                        {order.review!.comment && (
                          <p className="text-xs text-[#132E27]/80 italic">&quot;{order.review!.comment}&quot;</p>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddReview(order._id)}
                        className="w-full bg-[#16342E] text-white py-2.5 px-4 rounded-xl hover:bg-[#132E27] transition-colors text-sm font-medium shadow-sm"
                      >
                        ⭐ Add Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        <ReviewModal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          orderId={selectedOrderId}
          onSubmitReview={handleSubmitReview}
        />
      </div>
    </div>
  );
}
