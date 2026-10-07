import type { Metadata } from "next";
import CustomOrderStudio from "@/components/CustomOrderStudio";
import Footerpage from "@/components/Footerpage";

export const metadata: Metadata = {
  title: "Custom Order Studio – Design Hairclips, Hankies & Crochet Flowers | Vaishi",
  description:
    "Customize your own handcrafted crochet flowers, embroidered handkerchiefs, floral hairclips, and pouches with your choice of colors, motifs, and monogram initials.",
  keywords: [
    "custom crochet order",
    "personalized handkerchief embroidery",
    "embroidery hairclips",
    "custom hair accessories",
    "handcrafted gifts",
    "Vaishi custom studio",
  ],
};

export default function CustomOrderPage() {
  return (
    <main className="min-h-screen bg-[#FAF5ED]">
      <CustomOrderStudio />
      <Footerpage />
    </main>
  );
}
