import type { NextApiRequest, NextApiResponse } from "next";
import clientPromise from "@/lib/mongodb";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const client = await clientPromise;
    const db = client.db("business");
    const collection = db.collection("home-settings");

    if (req.method === "GET") {
      const doc = await collection.findOne({ _id: "homepage" as any });
      return res.status(200).json({
        hiddenCategories: doc?.hiddenCategories || [],
        categoryCovers: doc?.categoryCovers || {},
      });
    }

    if (req.method === "POST") {
      const { hiddenCategories, categoryCovers } = req.body;
      const update: Record<string, unknown> = {};
      if (Array.isArray(hiddenCategories)) update.hiddenCategories = hiddenCategories;
      if (categoryCovers && typeof categoryCovers === "object") update.categoryCovers = categoryCovers;

      await collection.updateOne(
        { _id: "homepage" as any },
        { $set: update },
        { upsert: true }
      );
      return res.status(200).json({ message: "Home settings updated" });
    }

    return res.status(405).json({ message: "Method not allowed" });
  } catch (error) {
    return res.status(500).json({ message: "Database error", error });
  }
}
