import type { NextApiRequest, NextApiResponse } from "next";
import clientPromise from "@/lib/mongodb";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const client = await clientPromise;
    const db = client.db("business");
    const collection = db.collection("best-sellers");

    if (req.method === "GET") {
      try {
        // Fetch only visible best seller products
        const bestSellerProducts = await collection.find({ visible: { $ne: false } }).toArray();
        const formattedProducts = bestSellerProducts.map((p) => ({
          id: p._id.toString(),
          title: p.title,
          subtitle: p.subtitle,
          description: p.description,
          image: p.image,
          gradient: p.gradient,
          link: p.link,
          badge: p.badge,
          visible: p.visible !== false,
        }));
        return res.status(200).json(formattedProducts);
      } catch (error) {
        return res.status(500).json({ message: "Error fetching best seller products", error });
      }
    }

    if (req.method === "POST") {
      try {
        const { title, subtitle, description, image, gradient, link, badge, visible } = req.body;
        const existing = await collection.findOne({ title });
        if (existing) {
          return res.status(400).json({ message: "Product already exists in best sellers" });
        }
        const result = await collection.insertOne({
          title,
          subtitle,
          description,
          image,
          gradient,
          link,
          badge,
          visible: visible !== false,
          createdAt: new Date(),
        });
        return res.status(201).json({ message: "Best seller product added", id: result.insertedId });
      } catch (error) {
        return res.status(500).json({ message: "Error adding best seller product", error });
      }
    }

    if (req.method === "DELETE") {
      try {
        const { title } = req.body;
        const result = await collection.deleteOne({ title });
        if (result.deletedCount === 0) {
          return res.status(404).json({ message: "Product not found in best sellers" });
        }
        return res.status(200).json({ message: "Product removed from best sellers" });
      } catch (error) {
        return res.status(500).json({ message: "Error removing best seller product", error });
      }
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    return res.status(500).json({ message: "Database connection error", error });
  }
}
