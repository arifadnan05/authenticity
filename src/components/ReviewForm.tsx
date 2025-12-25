"use client";

import { useState, useRef } from "react";
import { Star, Send, Image as ImageIcon, X, Loader2 } from "lucide-react";
import Image from "next/image";
import { validateImage } from "@/utils/imageUpload";
import { submitReview } from "@/actions/review/reviewActions";

interface ReviewFormProps {
  productId: string;
  onSuccess: () => void;
}

export default function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImage(file);
    if (!validation.valid) {
      setError(validation.error || "Invalid image");
      return;
    }

    setImageFile(file);
    setError("");

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    setError("");

    if (!userName.trim()) {
      setError("Please enter your name");
      return;
    }

    if (!comment.trim()) {
      setError("Please write your honest review");
      return;
    }

    if (!imageFile) {
      setError("Please upload a product image as proof");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("productId", productId);
      formData.append("userName", userName);
      formData.append("rating", rating.toString());
      formData.append("comment", comment);
      formData.append("image", imageFile);

      const result = await submitReview(formData);

      if (result.success) {
        setUserName("");
        setRating(5);
        setComment("");
        removeImage();
        onSuccess();
        alert("✅ Review submitted successfully!");
      } else {
        setError(result.error || "Failed to submit review");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 rounded-3xl p-6 md:p-8 shadow-xl border-2 border-white/50">
      <h3 className="text-2xl font-black text-gray-800 mb-2">
        ✍️ Share Your Honest Review
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        We don’t sell products — just authentic reviews from real users.
      </p>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border-2 border-red-300 text-red-700 px-4 py-3 rounded-2xl mb-4 flex items-center gap-2">
          <X className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Name Input */}
      <div className="mb-4">
        <label className="block text-gray-700 font-bold mb-2 text-sm">
          Your Name *
        </label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Enter your name..."
          className="w-full px-4 py-3 bg-white rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all"
          disabled={loading}
        />
      </div>

      {/* Rating */}
      <div className="mb-4">
        <label className="block text-gray-700 font-bold mb-2 text-sm">
          Rate the Product *
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              disabled={loading}
              className="transition-transform hover:scale-125 active:scale-95 disabled:opacity-50"
            >
              <Star
                className={`w-10 h-10 ${
                  star <= rating
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-2xl font-black text-gray-700">
            {rating}/5
          </span>
        </div>
      </div>

      {/* Comment */}
      <div className="mb-4">
        <label className="block text-gray-700 font-bold mb-2 text-sm">
          Your Experience *
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your honest opinion about this product..."
          className="w-full px-4 py-3 bg-white rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all resize-none"
          rows={5}
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">
          {comment.length}/1000 characters
        </p>
      </div>

      {/* Image Upload */}
      <div className="mb-6">
        <label className="block text-gray-700 font-bold mb-2 text-sm">
          Upload Product Image *
        </label>

        {!imagePreview ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-4 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-all"
          >
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 font-semibold">Click to upload image</p>
            <p className="text-xs text-gray-400 mt-1">
              JPG, PNG, WEBP (max 5MB)
            </p>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border-4 border-blue-500">
            <Image
              src={imagePreview}
              alt="Preview"
              width={400}
              height={400}
              className="w-full h-64 object-cover"
            />
            <button
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleImageSelect}
          className="hidden"
          disabled={loading}
        />
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full bg-linear-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-6 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-blue-500/50"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Submit Review
          </>
        )}
      </button>

      <p className="text-xs text-center text-gray-500 mt-4">
        ⚠️ Do not post spam or fake reviews
      </p>
    </div>
  );
}
