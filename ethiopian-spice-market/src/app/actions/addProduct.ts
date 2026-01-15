"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function addProduct(productData: {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stockQuantity: number;
  unitType: string;
  isPerishable: boolean;
  discountPrice: number | null;
}) {
  try {
    const newProduct = await prisma.product.create({
      data: productData,
    });
    revalidatePath("/admin"); // Optional: revalidate a path to show the new product
    return { success: true, data: newProduct };
  } catch (error) {
    console.error("Error adding product:", error);
    return { success: false, error: "Failed to add product" };
  }
}
