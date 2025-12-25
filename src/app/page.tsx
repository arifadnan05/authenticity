"use client";

import { useState, useEffect } from "react";
import { Product } from "@/types";
import SearchBar from "@/components/SearchBar";
import ProductCard from "@/components/ProductCard";
import TrendingProducts from "@/components/TrendingProducts";
import { Database, Globe, Sparkles, ShieldCheck } from "lucide-react";
import {
  getTotalProductsCount,
  searchProducts,
} from "@/actions/product/productActions";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchSource, setSearchSource] = useState<string>("");
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    async function fetchCount() {
      const count = await getTotalProductsCount();
      setTotalProducts(count);
    }
    fetchCount();
  }, [products]);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setSearchSource("");
    setProducts([]);

    try {
      const result = await searchProducts(query);

      if (result.success && result.data) {
        setProducts(result.data);
        setSearchSource(result.message || "");
      } else {
        alert(result.error || "No reviews found");
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("Something went wrong while searching reviews");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-40 border-b-2 border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-linear-to-br from-blue-500 to-purple-600 p-2.5 rounded-2xl shadow-lg">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Authenticity
                </h1>
                <p className="text-xs text-gray-600 hidden md:block">
                  Real reviews from real users
                </p>
              </div>
            </div>
            <div className="bg-linear-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full">
              <p className="text-xs md:text-sm font-bold text-gray-700">
                {totalProducts} Reviewed Products
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-12">
        {/* Hero */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-block bg-linear-to-r from-blue-500 via-purple-500 to-pink-500 p-1 rounded-3xl mb-6 shadow-2xl">
            <div className="bg-white px-6 py-3 rounded-3xl">
              <div className="flex items-center gap-2 text-sm md:text-base font-bold">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <span className="bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Honest & Verified Reviews
                </span>
              </div>
            </div>
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-gray-800 mb-4 leading-tight">
            Discover Honest Product Reviews 🔍
          </h2>

          <p className="text-gray-600 text-sm md:text-lg max-w-2xl mx-auto">
            Read authentic reviews from real users before making any buying
            decision. We don’t sell products — we help you choose wisely.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-3xl mx-auto mb-8">
          <SearchBar onSearch={handleSearch} loading={loading} />
        </div>

        {/* Review Source */}
        {searchSource && (
          <div className="max-w-3xl mx-auto mb-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-4 flex items-center gap-3 border-2 border-gray-200">
              {searchSource === "database" ? (
                <>
                  <div className="bg-green-100 p-2 rounded-xl">
                    <Database className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-green-600 text-sm">
                      ✅ Reviews found in our database
                    </p>
                    <p className="text-xs text-gray-500">
                      Verified reviews from real users
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-blue-100 p-2 rounded-xl">
                    <Globe className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-blue-600 text-sm">
                      🌐 Reviews collected & verified
                    </p>
                    <p className="text-xs text-gray-500">
                      Stored for future transparency
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Results */}
        {products.length > 0 && (
          <div className="mb-12">
            <h3 className="text-2xl md:text-3xl font-black text-gray-800 mb-6">
              {products.length} Products With Reviews
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Empty */}
        {!loading && products.length === 0 && searchSource && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">😢</div>
            <p className="text-xl font-bold text-gray-700 mb-2">
              No reviews found
            </p>
            <p className="text-gray-500">
              Be the first to explore and help build honest insights
            </p>
          </div>
        )}

        {/* Trending */}
        {products.length === 0 && !searchSource && <TrendingProducts />}

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4 md:gap-6 mt-12">
          <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-gray-100">
            <Database className="w-6 h-6 text-blue-600 mb-4" />
            <h4 className="font-black text-gray-800 mb-2">
              Authentic Review Database
            </h4>
            <p className="text-sm text-gray-600">
              Reviews are stored, verified, and protected from fake ratings or
              promotions.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-gray-100">
            <Sparkles className="w-6 h-6 text-purple-600 mb-4" />
            <h4 className="font-black text-gray-800 mb-2">
              Smart Review Analysis
            </h4>
            <p className="text-sm text-gray-600">
              AI helps organize reviews so you get clear, honest insights.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-gray-100">
            <ShieldCheck className="w-6 h-6 text-green-600 mb-4" />
            <h4 className="font-black text-gray-800 mb-2">
              No Selling. No Bias.
            </h4>
            <p className="text-sm text-gray-600">
              We never sell products or take commissions. Trust comes first.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t-2 border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-600 text-sm">
            Authenticity is a review platform — not a marketplace.
          </p>
        </div>
      </footer>
    </div>
  );
}
