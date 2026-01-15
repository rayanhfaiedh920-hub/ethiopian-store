"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { v4 as uuidv4 } from 'uuid';

export default function ProductUploader() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [category, setCategory] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [unitType, setUnitType] = useState("Standard");
  const [isPerishable, setIsPerishable] = useState(false);
  const [discountPrice, setDiscountPrice] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const supabase = createClient();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!image) {
      alert("Please select an image to upload.");
      return;
    }

    setIsUploading(true);

    // 1. Upload image to Supabase Storage
    const fileExt = image.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, image);

    if (uploadError) {
      alert("Error uploading image: " + uploadError.message);
      setIsUploading(false);
      return;
    }

    // 2. Get the public URL of the uploaded image
    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    const imageUrl = urlData.publicUrl;

    // 3. Save product data to the database using the server action
    const productData = {
      name,
      description,
      price: parseFloat(price),
      imageUrl,
      category,
      stockQuantity: parseInt(stockQuantity),
      unitType,
      isPerishable,
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
    };

    const { addProduct } = await import("@/app/actions/addProduct");
    const result = await addProduct(productData);

    if (result.success) {
      alert("Product uploaded successfully!");
    } else {
      alert("Error uploading product: " + result.error);
    }

    // Reset form
    setName("");
    setDescription("");
    setPrice("");
    setImage(null);
    setCategory("");
    setStockQuantity("");
    setUnitType("Standard");
    setIsPerishable(false);
    setDiscountPrice("");
    setIsUploading(false);
  };

  return (
    <div className="max-w-2xl p-6 mx-auto mt-10 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold">Upload New Product</h2>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Form fields will go here */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Product Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="block w-full mt-1 border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required className="block w-full mt-1 border-gray-300 rounded-md shadow-sm"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Price</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required className="block w-full mt-1 border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Discount Price (Optional)</label>
            <input type="number" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} className="block w-full mt-1 border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required className="block w-full mt-1 border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
          <input type="number" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required className="block w-full mt-1 border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Unit Type</label>
            <select value={unitType} onChange={(e) => setUnitType(e.target.value)} className="block w-full mt-1 border-gray-300 rounded-md shadow-sm">
                <option value="Standard">Standard</option>
                <option value="Weight">Weight-based</option>
            </select>
        </div>
        <div className="flex items-center">
            <input type="checkbox" checked={isPerishable} onChange={(e) => setIsPerishable(e.target.checked)} className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
            <label className="block ml-2 text-sm text-gray-900">Perishable</label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Product Image</label>
          <input type="file" onChange={handleImageChange} required className="block w-full mt-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
        </div>
        <button type="submit" disabled={isUploading} className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-700 disabled:bg-gray-400">
          {isUploading ? "Uploading..." : "Upload Product"}
        </button>
      </form>
    </div>
  );
}
