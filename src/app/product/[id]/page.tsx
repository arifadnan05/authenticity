"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Product, Review } from "@/types";
import ReviewForm from "@/components/ReviewForm";
import ReviewList from "@/components/ReviewList";
import {
  ArrowLeft,
  Star,
  TrendingUp,
  ExternalLink,
  MessageSquare,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import { getProductById } from "@/actions/product/productActions";
import {
  getAverageRating,
  getProductReviews,
} from "@/actions/review/reviewActions";

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const productId = params.id as string;

  useEffect(() => {
    async function fetchData() {
      setLoading(true);

      const productResult = await getProductById(productId);
      if (!productResult.success || !productResult.data) {
        alert("Product not found");
        router.push("/");
        return;
      }
      setProduct(productResult.data);

      const reviewsResult = await getProductReviews(productId);
      if (reviewsResult.success && reviewsResult.data) {
        setReviews(reviewsResult.data);
      }

      const ratingResult = await getAverageRating(productId);
      if (ratingResult.success && ratingResult.data) {
        setAverageRating(ratingResult.data.average);
        setReviewCount(ratingResult.data.count);
      }

      setLoading(false);
    }

    fetchData();
  }, [productId, router]);

  const handleReviewSuccess = async () => {
    const reviewsResult = await getProductReviews(productId);
    if (reviewsResult.success && reviewsResult.data) {
      setReviews(reviewsResult.data);
    }

    const ratingResult = await getAverageRating(productId);
    if (ratingResult.success && ratingResult.data) {
      setAverageRating(ratingResult.data.average);
      setReviewCount(ratingResult.data.count);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">
            Loading product reviews...
          </p>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-40 border-b-2 border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-bold transition-colors active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to home
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-12">
        {/* Product Details */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8 border-2 border-gray-100">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8 p-6 md:p-8">
            {/* Image */}
            <div className="relative aspect-square bg-linear-to-br from-gray-100 to-gray-200 rounded-3xl overflow-hidden">
              <Image
                src={product.imageUrl}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = product.thumbnail;
                }}
              />
            </div>

            {/* Info */}
            <div className="flex flex-col">
              <h1 className="text-2xl md:text-4xl font-black text-gray-800 mb-4 leading-tight">
                {product.title}
              </h1>

              {/* Rating */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-6 h-6 ${
                          i < Math.round(averageRating)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-2xl font-black text-gray-800">
                    {averageRating > 0 ? averageRating.toFixed(1) : "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {reviewCount} reviews
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {product.searchCount} searches
                  </span>
                </div>
              </div>

              {/* Trust Card */}
              <div className="bg-linear-to-br from-blue-50 to-purple-50 rounded-2xl p-4 mb-6 border-2 border-blue-100">
                <div className="flex items-center gap-2 text-blue-700">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-bold text-sm md:text-base">
                    {product.searchCount} people searched for this product
                  </span>
                </div>
              </div>

              {/* External Reference */}
              {product.contextUrl && (
                <a
                  href={product.contextUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-4 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/50 mb-6"
                >
                  View source online
                  <ExternalLink className="w-5 h-5" />
                </a>
              )}

              {/* Meta */}
              <div className="mt-auto text-xs text-gray-400 space-y-1 bg-gray-50 rounded-xl p-3">
                {product.addedAt && (
                  <p>
                    Added on:{" "}
                    {new Date(product.addedAt).toLocaleDateString("en-US")}
                  </p>
                )}
                <p className="font-mono">Product ID: {product.id}</p>
              </div>
            </div>
          </div>

          <div className="h-2 bg-linear-to-r from-blue-500 via-purple-500 to-pink-500" />
        </div>

        {/* Reviews */}
        <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
          <div>
            <ReviewForm productId={productId} onSuccess={handleReviewSuccess} />
          </div>

          <div>
            <h3 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
              💬 All Reviews ({reviewCount})
            </h3>
            <ReviewList reviews={reviews} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t-2 border-gray-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-600 text-sm">
            Authenticity is a review platform — not a marketplace.
          </p>
        </div>
      </footer>
    </div>
  );
}
