import type { NextApiRequest, NextApiResponse } from "next";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { INITIAL_PRODUCTS } from "@/data/defaultProducts";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const client = await clientPromise;
      const db = client.db("business");
      const { userId } = req.query;
      const query = userId ? { $or: [{ userId }, { userId: { $exists: false } }] } : { userId: { $exists: false } };
      const dbProducts = await db.collection("products").find(query).toArray();
      
      const formattedDbProducts = dbProducts.map((p) => ({
        id: p._id.toString(),
        category: p.category,
        name: p.name,
        price: p.price,
        images: p.images,
        desc: p.desc,
        material: p.material,
        size: p.size,
        care: p.care,
      }));

      // Merge DB products with initial default products (DB products take precedence if same name)
      const dbNames = new Set(formattedDbProducts.map((p) => p.name.toLowerCase()));
      const filteredInitial = INITIAL_PRODUCTS.filter((p) => !dbNames.has(p.name.toLowerCase()));
      const allProducts = [...formattedDbProducts, ...filteredInitial];

      res.status(200).json(allProducts);
    } catch (error) {
      console.warn("MongoDB connection failed or empty, using initial products fallback:", error);
      res.status(200).json(INITIAL_PRODUCTS);
    }
  } else if (req.method === "POST") {
    try {
      const client = await clientPromise;
      const db = client.db("business");
      const { category, name, price, images, desc, material, size, care, userId } = req.body;
      const result = await db.collection("products").insertOne({
        category,
        name,
        price: Number(price),
        images,
        desc,
        material,
        size,
        care,
        ...(userId && { userId }),
        createdAt: new Date(),
      });
      res.status(201).json({ message: "Product added", id: result.insertedId });
    } catch (error) {
      res.status(500).json({ message: "Error adding product", error });
    }
  } else if (req.method === "PUT") {
    try {
      const client = await clientPromise;
      const db = client.db("business");
      const { id, category, name, price, images, desc, material, size, care } = req.body;
      const result = await db.collection("products").updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            category,
            name,
            price: Number(price),
            images,
            desc,
            material,
            size,
            care,
            updatedAt: new Date(),
          },
        }
      );
      if (result.matchedCount === 0) {
        res.status(404).json({ message: "Product not found" });
      } else {
        res.status(200).json({ message: "Product updated" });
      }
    } catch (error) {
      res.status(500).json({ message: "Error updating product", error });
    }
  } else if (req.method === "DELETE") {
    try {
      const client = await clientPromise;
      const db = client.db("business");
      const { id } = req.query;
      const result = await db.collection("products").deleteOne({ _id: new ObjectId(id as string) });
      if (result.deletedCount === 0) {
        res.status(404).json({ message: "Product not found" });
      } else {
        res.status(200).json({ message: "Product deleted" });
      }
    } catch (error) {
      res.status(500).json({ message: "Error deleting product", error });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
