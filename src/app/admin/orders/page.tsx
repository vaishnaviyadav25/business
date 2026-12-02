"use client";

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { auth } from "@/context/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { isAdminUser } from "@/utils/admin";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import {
  Search,
  Printer,
  Filter,
  ChevronDown,
  ChevronUp,
  Package,
  DollarSign,
  Clock,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Star
} from "lucide-react";

interface Order {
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
}

export default function AdminOrdersPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!isAdminUser(user)) {
        router.push("/");
        return;
      }
      fetchOrders();
    });

    return () => unsubscribe();
  }, [router]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/admin/orders');
      setOrders((response.data as { orders: Order[] }).orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await axios.patch(
        `/api/admin/update-order-status?isAdmin=true&email=${encodeURIComponent(currentUser!.email || '')}`,
        {
          orderId,
          newStatus,
        }
      );

      if ((response.data as { success: boolean }).success) {
        setOrders(orders.map(order =>
          order._id === orderId
            ? { ...order, orderStatus: newStatus as Order['orderStatus'] }
            : order
        ));
      } else {
        alert('Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  const updatePaymentStatus = async (orderId: string, newPaymentStatus: string) => {
    try {
      const response = await axios.patch(
        `/api/admin/update-order-status?isAdmin=true&email=${encodeURIComponent(currentUser!.email || '')}`,
        {
          orderId,
          newPaymentStatus,
        }
      );

      if ((response.data as { success: boolean }).success) {
        setOrders(orders.map(order =>
          order._id === orderId
            ? { ...order, payment: { ...order.payment, status: newPaymentStatus as Order['payment']['status'] } }
            : order
        ));
      } else {
        alert('Failed to update payment status');
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Failed to update payment status');
    }
  };

  const printOrder = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const orderDate = new Date(order.orderDate).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Order #${order.orderId} - Vaishi Handmade</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 30px; color: #132E27; }
            .header { border-bottom: 2px solid #C59B4E; padding-bottom: 15px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 24px; font-weight: bold; color: #132E27; }
            .section { margin-bottom: 25px; background: #FAF5ED; padding: 15px; border-radius: 12px; border: 1px solid #E8DFC8; }
            .section h3 { margin-top: 0; color: #132E27; border-bottom: 1px solid #E8DFC8; padding-bottom: 8px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #E8DFC8; padding: 10px; text-align: left; }
            th { background-color: #16342E; color: white; }
            .total { font-weight: bold; font-size: 20px; text-align: right; margin-top: 15px; color: #C59B4E; }
            .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-weight: bold; font-size: 12px; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">🌸 Vaishi Handmade Creations</div>
              <p style="margin: 4px 0 0 0; font-size: 14px; color: #666;">Invoice / Order Summary</p>
            </div>
            <div style="text-align: right;">
              <h2 style="margin: 0; color: #132E27;">Order #${order.orderId}</h2>
              <p style="margin: 4px 0 0 0; font-size: 13px;">Date: ${orderDate}</p>
            </div>
          </div>

          <div class="grid">
            <div class="section">
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${order.customer.name}</p>
              <p><strong>Email:</strong> ${order.customer.email}</p>
              <p><strong>Phone:</strong> ${order.customer.phone}</p>
              <p><strong>Address:</strong> ${order.customer.address}</p>
            </div>

            <div class="section">
              <h3>Order Status & Payment</h3>
              <p><strong>Order Status:</strong> <span class="status-badge" style="background: #16342E; color: #fff;">${order.orderStatus}</span></p>
              <p><strong>Payment Status:</strong> ${order.payment.status}</p>
              <p><strong>Payment Method:</strong> ${order.payment.method}</p>
              ${order.payment.paymentId ? `<p><strong>Payment ID:</strong> ${order.payment.paymentId}</p>` : ''}
              ${order.message ? `<p><strong>Custom Note:</strong> ${order.message}</p>` : ''}
            </div>
          </div>

          <div class="section">
            <h3>Items Ordered</h3>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${order.products.map(product => `
                  <tr>
                    <td>${product.name}</td>
                    <td>₹${product.price}</td>
                    <td>${product.quantity}</td>
                    <td>₹${product.price * product.quantity}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="total">Total Paid: ₹${order.payment.amount}</div>
          </div>

          ${order.review ? `
            <div class="section">
              <h3>Customer Feedback</h3>
              <p><strong>Rating:</strong> ${order.review.rating}/5 ⭐</p>
              ${order.review.comment ? `<p><strong>Comment:</strong> "${order.review.comment}"</p>` : ''}
            </div>
          ` : ''}
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  // Filtered orders list based on search and status filters
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch =
        order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.phone.includes(searchTerm);

      const matchesStatus =
        statusFilter === "all" || order.orderStatus.toLowerCase() === statusFilter.toLowerCase();

      const matchesPayment =
        paymentFilter === "all" || order.payment.status.toLowerCase() === paymentFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, searchTerm, statusFilter, paymentFilter]);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + (order.payment.amount || 0), 0);
    const pendingCount = orders.filter(o => o.orderStatus === 'pending').length;
    const confirmedCount = orders.filter(o => o.orderStatus === 'confirmed' || o.orderStatus === 'processing').length;
    const completedCount = orders.filter(o => o.orderStatus === 'delivered').length;
    return { totalRevenue, pendingCount, confirmedCount, completedCount };
  }, [orders]);

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'shipped':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'processing':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'confirmed':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'pending':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getPaymentBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'failed':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (!isAdminUser(currentUser)) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center p-4">
        <div className="text-center p-8 bg-white rounded-3xl border border-[#E8DFC8] shadow-md max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-serif font-bold text-[#132E27] mb-2">Access Denied</h1>
          <p className="text-[#132E27]/70 mb-6">You don&apos;t have permission to view this page.</p>
          <button
            onClick={() => router.push("/")}
            className="bg-[#16342E] text-white px-6 py-2.5 rounded-full font-medium text-sm hover:bg-[#132E27] transition-all"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4 text-[#C59B4E]">🌿</div>
          <p className="text-[#132E27] font-medium">Loading orders dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5ED] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E8DFC8] shadow-sm">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-serif font-bold text-[#132E27]">
                Orders Management
              </h1>
              <span className="bg-[#16342E] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Admin
              </span>
            </div>
            <p className="text-[#132E27]/70 text-sm">
              Overview, track customer orders, and manage fulfillment
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/custom-items"
              className="inline-flex items-center gap-2 bg-[#16342E] text-white px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-[#132E27] transition-all shadow-sm"
            >
              🎨 Custom Studio Items
            </Link>

            <button
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 bg-[#FAF5ED] text-[#132E27] border border-[#E8DFC8] px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-[#E8DFC8]/50 transition-all shadow-sm"
            >
              🔄 Refresh Orders
            </button>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFC8] shadow-sm flex items-center gap-4">
            <div className="p-3 bg-[#FAF5ED] text-[#132E27] rounded-xl border border-[#E8DFC8]">
              <Package size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#132E27]/60 uppercase tracking-wider">Total Orders</p>
              <p className="text-2xl font-serif font-bold text-[#132E27]">{orders.length}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8DFC8] shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-[#C59B4E] rounded-xl border border-amber-200">
              <DollarSign size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#132E27]/60 uppercase tracking-wider">Total Revenue</p>
              <p className="text-2xl font-serif font-bold text-[#C59B4E]">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8DFC8] shadow-sm flex items-center gap-4">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-xl border border-orange-200">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#132E27]/60 uppercase tracking-wider">Pending Fulfillment</p>
              <p className="text-2xl font-serif font-bold text-orange-600">{stats.pendingCount}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8DFC8] shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#132E27]/60 uppercase tracking-wider">Completed Orders</p>
              <p className="text-2xl font-serif font-bold text-emerald-700">{stats.completedCount}</p>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8DFC8] shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#132E27]/50" />
            <input
              type="text"
              placeholder="Search by Order ID, Name, Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-[#E8DFC8] rounded-full text-xs text-[#132E27] focus:outline-none focus:border-[#C59B4E] bg-[#FAF5ED]"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-[#132E27]/60" />
              <span className="text-xs font-semibold text-[#132E27]/70">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E] font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#132E27]/70">Payment:</span>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="px-3 py-2 border border-[#E8DFC8] rounded-xl text-xs bg-[#FAF5ED] text-[#132E27] focus:outline-none focus:border-[#C59B4E] font-medium"
              >
                <option value="all">All Payments</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Professional Orders Data Table */}
        <div className="bg-white rounded-3xl border border-[#E8DFC8] shadow-sm overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="text-5xl mb-3 text-gray-400">🔍</div>
              <h3 className="text-lg font-serif font-bold text-[#132E27] mb-1">No Matching Orders Found</h3>
              <p className="text-xs text-[#132E27]/60 max-w-sm mx-auto">
                Try adjusting your search criteria or status filters to view orders.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#16342E] text-white text-xs uppercase tracking-wider">
                    <th className="py-4 px-6 font-semibold">Order ID & Date</th>
                    <th className="py-4 px-6 font-semibold">Customer</th>
                    <th className="py-4 px-6 font-semibold">Products</th>
                    <th className="py-4 px-6 font-semibold">Total & Payment</th>
                    <th className="py-4 px-6 font-semibold">Fulfillment Status</th>
                    <th className="py-4 px-6 font-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFC8]/60 text-xs text-[#132E27]">
                  {filteredOrders.map((order) => {
                    const isExpanded = expandedOrderId === order._id;
                    const orderDateStr = new Date(order.orderDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <React.Fragment key={order._id}>
                        <tr
                          className={`hover:bg-[#FAF5ED]/60 transition-colors ${
                            isExpanded ? "bg-[#FAF5ED]/80 font-medium" : ""
                          }`}
                        >
                          {/* Order ID & Date */}
                          <td className="py-4 px-6 align-top">
                            <div className="font-serif font-bold text-[#132E27] text-sm">
                              #{order.orderId}
                            </div>
                            <div className="text-[11px] text-[#132E27]/60 mt-1">
                              {orderDateStr}
                            </div>
                          </td>

                          {/* Customer Details */}
                          <td className="py-4 px-6 align-top">
                            <div className="font-bold text-[#132E27]">
                              {order.customer.name}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-[#132E27]/70 mt-1">
                              <Phone size={11} className="text-[#C59B4E]" />
                              <a href={`tel:${order.customer.phone}`} className="hover:underline">
                                {order.customer.phone}
                              </a>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-[#132E27]/70 mt-0.5 truncate max-w-[180px]">
                              <Mail size={11} className="text-[#C59B4E]" />
                              <span title={order.customer.email}>{order.customer.email}</span>
                            </div>
                          </td>

                          {/* Products Summary */}
                          <td className="py-4 px-6 align-top">
                            <div className="space-y-1.5 max-w-xs">
                              {order.products.map((p, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  {p.images && p.images[0] ? (
                                    <Image
                                      src={p.images[0]}
                                      alt={p.name}
                                      width={28}
                                      height={28}
                                      className="w-7 h-7 object-contain bg-[#FAF5ED] rounded-md border border-[#E8DFC8] flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="w-7 h-7 bg-gray-100 rounded-md border flex items-center justify-center text-[10px]">
                                      🛍️
                                    </div>
                                  )}
                                  <div className="truncate text-xs">
                                    <span className="font-semibold text-[#132E27]">{p.name}</span>
                                    <span className="text-[#132E27]/60 ml-1">(x{p.quantity})</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>

                          {/* Total & Payment */}
                          <td className="py-4 px-6 align-top">
                            <div className="font-bold text-[#C59B4E] text-sm">
                              ₹{order.payment.amount}
                            </div>
                            <div className="text-[11px] text-[#132E27]/70 capitalize mt-0.5">
                              Method: {order.payment.method}
                            </div>
                            <div className="mt-1">
                              <select
                                value={order.payment.status}
                                onChange={(e) => updatePaymentStatus(order._id, e.target.value)}
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border outline-none cursor-pointer ${getPaymentBadge(order.payment.status)}`}
                              >
                                <option value="pending">Payment: Pending</option>
                                <option value="completed">Payment: Completed</option>
                                <option value="failed">Payment: Failed</option>
                              </select>
                            </div>
                          </td>

                          {/* Fulfillment Status */}
                          <td className="py-4 px-6 align-top">
                            <div className="space-y-1">
                              <select
                                value={order.orderStatus}
                                onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                                className={`text-xs font-bold px-3 py-1 rounded-full border outline-none cursor-pointer ${getStatusBadge(order.orderStatus)}`}
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-6 align-top text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => setExpandedOrderId(isExpanded ? null : order._id)}
                                className="p-2 bg-[#FAF5ED] text-[#132E27] border border-[#E8DFC8] rounded-xl hover:bg-[#E8DFC8]/60 transition-colors"
                                title="Expand Details"
                              >
                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                              </button>

                              <button
                                onClick={() => printOrder(order)}
                                className="p-2 bg-[#16342E] text-white rounded-xl hover:bg-[#132E27] transition-colors"
                                title="Print Invoice"
                              >
                                <Printer size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expanded Order Detail Drawer */}
                        {isExpanded && (
                          <tr className="bg-[#FAF5ED]/90">
                            <td colSpan={6} className="p-6 border-b border-[#E8DFC8]">
                              <div className="bg-white rounded-2xl p-6 border border-[#E8DFC8] shadow-inner space-y-4">
                                <div className="flex justify-between items-center border-b border-[#E8DFC8]/60 pb-3">
                                  <h4 className="font-serif font-bold text-[#132E27] text-sm">
                                    Full Details for Order #{order.orderId}
                                  </h4>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => printOrder(order)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16342E] text-white rounded-lg text-xs font-semibold hover:bg-[#132E27]"
                                    >
                                      <Printer size={13} /> Print Invoice
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#132E27]">
                                  {/* Delivery Address */}
                                  <div className="space-y-1 bg-[#FAF5ED] p-4 rounded-xl border border-[#E8DFC8]">
                                    <div className="flex items-center gap-1.5 font-bold text-[#132E27] mb-1">
                                      <MapPin size={14} className="text-[#C59B4E]" />
                                      Delivery Address
                                    </div>
                                    <p className="leading-relaxed text-[#132E27]/80">{order.customer.address}</p>
                                  </div>

                                  {/* Payment Details */}
                                  <div className="space-y-1 bg-[#FAF5ED] p-4 rounded-xl border border-[#E8DFC8]">
                                    <div className="flex items-center gap-1.5 font-bold text-[#132E27] mb-1">
                                      <DollarSign size={14} className="text-[#C59B4E]" />
                                      Payment Metadata
                                    </div>
                                    <p><strong>Method:</strong> {order.payment.method}</p>
                                    <p><strong>Status:</strong> {order.payment.status}</p>
                                    {order.payment.paymentId && (
                                      <p className="truncate"><strong>Payment ID:</strong> {order.payment.paymentId}</p>
                                    )}
                                  </div>

                                  {/* Special Message / Review */}
                                  <div className="space-y-1 bg-[#FAF5ED] p-4 rounded-xl border border-[#E8DFC8]">
                                    <div className="flex items-center gap-1.5 font-bold text-[#132E27] mb-1">
                                      <MessageSquare size={14} className="text-[#C59B4E]" />
                                      Notes & Feedback
                                    </div>
                                    {order.message && (
                                      <p className="italic text-[#132E27]/80">&quot;{order.message}&quot;</p>
                                    )}
                                    {order.review ? (
                                      <div className="mt-2 pt-2 border-t border-[#E8DFC8]">
                                        <div className="flex items-center gap-1 font-bold text-[#C59B4E]">
                                          <Star size={13} fill="#C59B4E" />
                                          {order.review.rating} / 5
                                        </div>
                                        {order.review.comment && (
                                          <p className="italic text-[#132E27]/80 mt-1">&quot;{order.review.comment}&quot;</p>
                                        )}
                                      </div>
                                    ) : (
                                      !order.message && <p className="text-gray-400">No custom notes or review attached.</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
