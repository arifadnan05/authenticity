"use client";

import { Review } from "@/types";
import { Star, CheckCircle } from "lucide-react";
import Image from "next/image";

interface ReviewListProps {
  reviews: Review[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="bg-linear-to-br from-gray-50 to-gray-100 rounded-3xl p-12 text-center">
        <div className="text-6xl mb-4">😊</div>
        <p className="text-xl font-bold text-gray-700 mb-2">
          এখনো কোন রিভিউ নেই
        </p>
        <p className="text-gray-500">প্রথম রিভিউ দিয়ে অন্যদের সাহায্য করুন!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 border-gray-100"
        >
          <div className="p-6">
            {/* User Info */}
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-xl shrink-0">
                {review.userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-gray-800 text-lg">
                    {review.userName}
                  </h4>
                  {review.isVerified && (
                    <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500" />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-400">{review.date}</span>
                </div>
              </div>
            </div>

            {/* Comment */}
            <p className="text-gray-700 leading-relaxed mb-4">
              {review.comment}
            </p>

            {/* Review Image */}
            {review.imageUrl && (
              <div className="relative rounded-2xl overflow-hidden border-2 border-gray-200 aspect-video">
                <Image
                  src={review.imageUrl}
                  alt={`Review by ${review.userName}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          {/* Bottom Gradient */}
          <div className="h-1 bg-linear-to-r from-blue-500 via-purple-500 to-pink-500" />
        </div>
      ))}
    </div>
  );
}
