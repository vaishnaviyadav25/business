"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { 
  User, 
  Mail, 
  Phone, 
  MessageSquare, 
  Send, 
  ChevronRight, 
  MapPin, 
  Instagram, 
  Heart, 
  ShieldCheck, 
  Truck, 
  Gift, 
  Sparkles,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";

export function Contactpage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    try {
      const response = await axios.post<{ success?: boolean; error?: string }>("/api/contact", formData);
      if (response.data?.success) {
        setStatusMessage({
          type: "success",
          text: "🌸 Email sent successfully! A copy has been delivered to vaishnaviyadav25march@gmail.com.",
        });
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        setStatusMessage({
          type: "error",
          text: response.data?.error || "Failed to send email. Please try again.",
        });
      }
    } catch (error: any) {
      console.error("Error submitting contact form:", error);
      const errorText = error?.response?.data?.error
        || "Failed to send email. You can also message us directly on WhatsApp below.";
      setStatusMessage({
        type: "error",
        text: errorText,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openWhatsApp = () => {
    const whatsappNumber = "+917722893524";
    const message =
      `*New Contact Request from Vaishi Website*\n\n` +
      `*Name:* ${formData.name || "Customer"}\n` +
      `*Email:* ${formData.email || "N/A"}\n` +
      `*Phone:* ${formData.phone || "N/A"}\n` +
      `*Message:* ${formData.message || "Hello Vaishi!"}`;
    window.open(
      `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <div className="bg-[#FAF6F0] text-[#132E27] min-h-screen font-sans pb-16">
      
      {/* 🌸 HERO INTRO SECTION */}
      <section className="pt-6 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Hero Text Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 flex flex-col items-start space-y-6 text-left"
          >
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#132E27] tracking-tight leading-tight">
                Get In <span className="text-[#C59B4E] font-serif italic">Touch</span>
              </h1>
              
              {/* Botanical Divider */}
              <div className="flex items-center gap-2 text-[#C59B4E] my-3">
                <span className="h-[1px] w-12 bg-[#C59B4E]/40"></span>
                <span className="text-xs">🌿 ♡ 🌿</span>
                <span className="h-[1px] w-12 bg-[#C59B4E]/40"></span>
              </div>

              <p className="text-gray-600 text-base md:text-lg max-w-xl leading-relaxed mt-2">
                Ready to collaborate? Let&apos;s discuss how{" "}
                <span className="text-[#C59B4E] font-semibold">Vaishi</span> can help
                make your shopping experience magical ✨
              </p>
            </div>

            {/* Connect Sub-Heading */}
            <div className="pt-4 border-t border-[#EBE4D8] w-full max-w-xl">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132E27] flex items-center gap-2">
                Connect With <span className="text-[#C59B4E] italic font-serif">Vaishi</span>
                <span className="text-[#C59B4E] text-xl">~♡~</span>
              </h2>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-2">
                Love something from Vaishi? Have a question? Drop us a message — we&apos;d love to help you shop happily! ✉️ 🌸
              </p>
            </div>
          </motion.div>

          {/* Right Hero Image Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-white p-2.5 w-full max-w-md">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                <Image
                  src="/hero_crochet_flowers.jpg"
                  alt="Cozy Handcrafted Flowers"
                  fill
                  sizes="(max-width: 768px) 100vw, 450px"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                  priority
                />
              </div>
            </div>
          </motion.div>

        </div>
      </section>


      {/* 🎨 INTERACTIVE CUSTOM ORDER STUDIO BANNER */}
      <section className="px-4 md:px-8 max-w-7xl mx-auto mb-6">
        <div className="bg-[#16342E] rounded-3xl p-6 sm:p-8 border border-[#16342E] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#C59B4E]/20 border border-[#C59B4E]/40 flex items-center justify-center text-2xl flex-shrink-0">
              🎨
            </div>
            <div className="space-y-1 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C59B4E] block">
                Looking for Custom Crochet, Hankies or Hairclips?
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                Try Our Interactive Custom Order Studio
              </h3>
              <p className="text-[#FAF5ED]/80 text-xs sm:text-sm">
                Pick your items, choose flower motifs & thread colors, add monogram text, and see a live preview in real time!
              </p>
            </div>
          </div>

          <Link
            href="/custom-order"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C59B4E] hover:bg-[#B88E3D] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-105 flex-shrink-0"
          >
            Open Custom Studio ✨
          </Link>
        </div>
      </section>

      {/* 📩 MAIN FORM & OTHER WAYS TO CONNECT GRID */}
      <section className="py-4 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT FORM COLUMN: Dark Forest Green Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 bg-[#16342E] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#224A42]"
          >
            {/* Header with Icon */}
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-[#C59B4E]/20 text-[#C59B4E] flex items-center justify-center border border-[#C59B4E]/40">
                <Mail size={20} />
              </div>
              <h3 className="font-serif text-2xl font-bold text-white tracking-wide">
                Send Us a Message
              </h3>
            </div>

            {/* Small Flower Flourish */}
            <div className="flex items-center justify-center text-[#C59B4E] text-xs my-3 opacity-80">
              <span>❀ ─── ✿ ─── ❀</span>
            </div>

            {/* Contact Form */}
            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              
              {/* Name Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Name
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-gray-400">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#224740] border border-[#2E574F] text-white placeholder-gray-400 text-sm focus:outline-none focus:border-[#C59B4E] transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Email
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-gray-400">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#224740] border border-[#2E574F] text-white placeholder-gray-400 text-sm focus:outline-none focus:border-[#C59B4E] transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Phone Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Phone Number
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-gray-400">
                    <Phone size={18} />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#224740] border border-[#2E574F] text-white placeholder-gray-400 text-sm focus:outline-none focus:border-[#C59B4E] transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Message Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Message
                </label>
                <div className="relative flex items-start">
                  <span className="absolute left-3.5 top-3.5 text-gray-400">
                    <MessageSquare size={18} />
                  </span>
                  <textarea
                    name="message"
                    placeholder="Type your message..."
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#224740] border border-[#2E574F] text-white placeholder-gray-400 text-sm focus:outline-none focus:border-[#C59B4E] transition-colors resize-none"
                    required
                  ></textarea>
                </div>
              </div>

              {/* Status Message Alert */}
              {statusMessage && (
                <div
                  className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    statusMessage.type === "success"
                      ? "bg-emerald-950/80 border border-emerald-500/50 text-emerald-300"
                      : "bg-red-950/80 border border-red-500/50 text-red-300"
                  }`}
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />
                  ) : (
                    <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#C59B4E] hover:bg-[#b58c41] text-[#132E27] font-bold text-sm tracking-wide shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Sending Email via SMTP...
                    </>
                  ) : (
                    <>
                      Send Email Message
                      <Send size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="w-full py-3 px-6 rounded-xl bg-[#224740] hover:bg-[#2B574F] text-emerald-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2 border border-[#2E574F]"
                >
                  💬 Or Chat Directly on WhatsApp
                </button>
              </div>
            </form>
          </motion.div>


          {/* RIGHT COLUMN: Other Ways To Connect */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 space-y-6"
          >
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#132E27]">
                Other Ways To Connect
              </h3>
              <div className="text-[#C59B4E] text-xs mt-1">♡</div>
            </div>

            {/* 4 Cards */}
            <div className="space-y-4">
              
              {/* WhatsApp */}
              <a
                href="https://wa.me/917722893524?text=Hi!%20I%27d%20like%20to%20inquire%20about%20your%20handmade%20creations"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl p-4 border border-[#EBE4D8] shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">WhatsApp</h4>
                    <p className="text-xs text-emerald-600 font-medium">Chat with us</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/vaishi2059/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl p-4 border border-[#EBE4D8] shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 text-white flex items-center justify-center">
                    <Instagram size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">Instagram</h4>
                    <p className="text-xs text-rose-500 font-medium">@vaishi.handmade</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Email */}
              <a
                href="mailto:vaishnaviyadav25march@gmail.com"
                className="bg-white rounded-2xl p-4 border border-[#EBE4D8] shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#C59B4E]/15 text-[#C59B4E] flex items-center justify-center">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">Email</h4>
                    <p className="text-xs text-[#C59B4E] font-medium">vaishnaviyadav25march@gmail.com</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Location */}
              <div className="bg-white rounded-2xl p-4 border border-[#EBE4D8] shadow-sm flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#132E27]/10 text-[#132E27] flex items-center justify-center">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">Location</h4>
                    <p className="text-xs text-gray-600 font-medium">Indore, MP, India</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </div>

            </div>
          </motion.div>

        </div>
      </section>


      {/* 🎁 NEED SOMETHING CUSTOM? BANNER SECTION */}
      <section className="py-8 px-4 md:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="bg-[#16342E] text-white rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#224A42]"
        >
          {/* Left Text */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-4">
            <h3 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              Need Something <span className="text-[#C59B4E] italic font-serif">Custom</span>?
            </h3>
            
            <div className="flex items-center gap-2 text-[#C59B4E] text-xs">
              <span className="h-[1px] w-8 bg-[#C59B4E]/40"></span>
              <span>🌿 ♡ 🌿</span>
              <span className="h-[1px] w-8 bg-[#C59B4E]/40"></span>
            </div>

            <p className="text-gray-300 text-sm sm:text-base max-w-md leading-relaxed">
              We create personalized gifts just for you. Let&apos;s make something beautiful together!
            </p>

            <div className="pt-2">
              <a
                href="https://wa.me/917722893524?text=Hi!%20I%20want%20to%20order%20a%20customized%20handmade%20gift"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#132E27] font-bold text-sm hover:bg-gray-100 transition-colors shadow-md"
              >
                Let&apos;s Customize
                <span className="text-xs">→</span>
              </a>
            </div>
          </div>

          {/* Right Packaged Gift Image */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 shadow-lg w-full max-w-xs aspect-[4/3]">
              <Image
                src="/potli.jpeg"
                alt="Custom Gift Packaging"
                fill
                sizes="300px"
                className="object-cover"
              />
              <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-[#132E27] shadow">
                made with ♡
              </div>
            </div>
          </div>
        </motion.div>
      </section>


      {/* 🛡️ 4 TRUST FEATURES BAR */}
      <section className="py-8 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-[#F6F2EA] rounded-2xl p-6 border border-[#ECE4D6] grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          
          <div className="flex flex-col items-center justify-center p-2">
            <div className="w-10 h-10 rounded-full bg-[#132E27]/10 text-[#132E27] flex items-center justify-center mb-2">
              <Heart size={20} />
            </div>
            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">100% Handmade</h4>
            <p className="text-[11px] text-gray-500 mt-0.5">Made with love</p>
          </div>

          <div className="flex flex-col items-center justify-center p-2">
            <div className="w-10 h-10 rounded-full bg-[#132E27]/10 text-[#132E27] flex items-center justify-center mb-2">
              <Gift size={20} />
            </div>
            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Custom Orders</h4>
            <p className="text-[11px] text-gray-500 mt-0.5">Made just for you</p>
          </div>

          <div className="flex flex-col items-center justify-center p-2">
            <div className="w-10 h-10 rounded-full bg-[#132E27]/10 text-[#132E27] flex items-center justify-center mb-2">
              <Truck size={20} />
            </div>
            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">PAN India Delivery</h4>
            <p className="text-[11px] text-gray-500 mt-0.5">Fast &amp; reliable</p>
          </div>

          <div className="flex flex-col items-center justify-center p-2">
            <div className="w-10 h-10 rounded-full bg-[#132E27]/10 text-[#132E27] flex items-center justify-center mb-2">
              <ShieldCheck size={20} />
            </div>
            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">Secure Payments</h4>
            <p className="text-[11px] text-gray-500 mt-0.5">Safe &amp; trusted</p>
          </div>

        </div>
      </section>


      {/* 🌸 THANK YOU FOR SUPPORTING SMALL & HANDMADE */}
      <section className="py-10 px-4 text-center">
        <div className="max-w-md mx-auto space-y-2">
          <p className="font-serif italic text-2xl sm:text-3xl text-[#132E27]">
            Thank you for supporting
          </p>
          <p className="font-serif italic text-3xl sm:text-4xl text-[#C59B4E] font-bold">
            small &amp; handmade
          </p>
          <div className="text-rose-400 text-sm pt-1">♥</div>
        </div>
      </section>


      {/* 🌲 DARK FOOTER BAR */}
      <footer className="bg-[#132E27] text-white py-6 px-4 md:px-8 border-t border-[#1E453C]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-300">
          
          <div className="flex items-center gap-3">
            <Image
              src="/Mylogo.png"
              alt="Vaishi Logo"
              width={60}
              height={30}
              className="object-contain brightness-200"
            />
            <span>© {new Date().getFullYear()} Vaishi Handmade. All Rights Reserved.</span>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-4 text-gray-300">
            <a href="https://www.instagram.com/vaishi2059/" target="_blank" rel="noopener noreferrer" className="hover:text-[#C59B4E] transition-colors">
              <Instagram size={16} />
            </a>
            <a href="mailto:vaishnaviyadav25march@gmail.com" className="hover:text-[#C59B4E] transition-colors">
              <Mail size={16} />
            </a>
            <a href="https://wa.me/917722893524" target="_blank" rel="noopener noreferrer" className="hover:text-[#C59B4E] transition-colors">
              <Phone size={16} />
            </a>
          </div>

          {/* Bronze WhatsApp Chat Pill */}
          <a
            href="https://wa.me/917722893524?text=Hi!%20I%20want%20to%20chat%20regarding%20handmade%20products"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C59B4E] hover:bg-[#b58c41] text-[#132E27] font-bold text-xs shadow-md transition-colors"
          >
            <span>💬</span> Chat on WhatsApp
          </a>

        </div>
      </footer>

    </div>
  );
}
