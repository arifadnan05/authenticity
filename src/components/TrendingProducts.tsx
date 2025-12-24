"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types";
import ProductCard from "./ProductCard";
import { TrendingUp, Flame } from "lucide-react";
import { getTrendingProducts } from "@/actions/product/productActions";

export default function TrendingProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrending() {
      const result = await getTrendingProducts(12);
      if (result.success && result.data) {
        setProducts(result.data);
      }
      setLoading(false);
    }

    fetchTrending();
  }, []);

  if (loading) {
    return (
      <div className="py-12">
        <div className="flex items-center justify-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" />
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]" />
          <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce [animation-delay:0.4s]" />
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="mb-12">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-linear-to-r from-orange-500 to-red-500 p-3 rounded-2xl shadow-lg">
          <Flame className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-800 flex items-center gap-2">
            ট্রেন্ডিং প্রোডাক্ট
            <TrendingUp className="w-6 h-6 text-orange-500" />
          </h2>
          <p className="text-sm text-gray-600">সবচেয়ে বেশি খোঁজা হচ্ছে</p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
