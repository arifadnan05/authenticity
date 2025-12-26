"use server";

import connectDB from "@/lib/mongodb";
import ReviewModel from "@/lib/models/Review";
import { Review, ApiResponse } from "@/types";
import { sanitizeInput, validateReview } from "@/utils/validation";

/**
 * Convert MongoDB document to plain object
 */
{
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
}
function toPlainObject(doc: any): any {
  if (!doc) return null;

  const plain = doc.toObject ? doc.toObject() : doc;

  return {
    ...plain,
    _id: plain._id?.toString(),
    timestamp:
      plain.timestamp instanceof Date
        ? plain.timestamp.toISOString()
        : plain.timestamp,
    createdAt:
      plain.createdAt instanceof Date
        ? plain.createdAt.toISOString()
        : plain.createdAt,
    updatedAt:
      plain.updatedAt instanceof Date
        ? plain.updatedAt.toISOString()
        : plain.updatedAt,
  };
}

/**
 * Upload image to ImgBB - FIXED for raw file upload
 */
async function uploadToImgBB(imageFile: File): Promise<string | null> {
  const IMGBB_API_KEY = process.env.IMGBB_API_KEY;

  if (!IMGBB_API_KEY) {
    console.error("ImgBB API key missing");
    return null;
  }

  try {
    // Convert File to base64
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64String = buffer.toString("base64");

    // Create form data
    const formData = new FormData();
    formData.append("key", IMGBB_API_KEY);
    formData.append("image", base64String);

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (data.success && data.data?.url) {
      return data.data.url;
    } else {
      console.error("ImgBB upload failed:", data);
      return null;
    }
  } catch (error) {
    console.error("Image upload error:", error);
    return null;
  }
}

/**
 * Submit a new review - FIXED image upload
 */
import { getCurrentIds } from "../tracking/userTrackingActions";

// ... (existing imports)

// Validate image file specifically
function validateImageFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  if (file.size > MAX_SIZE) {
    return { valid: false, error: "Image size must be less than 5MB" };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Only JPG, PNG, and WebP images are allowed",
    };
  }

  return { valid: true };
}

/**
 * Submit a new review - FIXED image upload & security
 */
export async function submitReview(
  formData: FormData
): Promise<ApiResponse<Review>> {
  try {
    const { userId } = await getCurrentIds();

    if (!userId) {
      return {
        success: false,
        error: "User session validation failed. Please refresh and try again.",
      };
    }

    await connectDB();

    // Extract form data
    const productId = formData.get("productId") as string;
    const userName = formData.get("userName") as string;
    const rating = parseInt(formData.get("rating") as string);
    const comment = formData.get("comment") as string;
    const imageFile = formData.get("image") as File;

    // Validate required fields
    if (!productId || !userName || !rating || !comment || !imageFile) {
      return {
        success: false,
        error: "সব ফিল্ড পূরণ করুন এবং ছবি আপলোড করুন",
      };
    }

    // Server-side Image Validation
    const imageValidation = validateImageFile(imageFile);
    if (!imageValidation.valid) {
      return {
        success: false,
        error: imageValidation.error,
      };
    }

    // Validate review data
    const validation = validateReview({
      userName: userName.trim(),
      rating,
      comment: comment.trim(),
    });

    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // Check if user already reviewed recently (spam prevention by USER ID)
    const recentReview = await ReviewModel.findOne({
      productId,
      userId, // STRICT CHECK
      timestamp: {
        $gte: new Date(Date.now() - 5 * 60 * 1000), // Last 5 minutes
      },
    });

    if (recentReview) {
      return {
        success: false,
        error:
          "আপনি সম্প্রতি এই প্রোডাক্টে রিভিউ দিয়েছেন। ৫ মিনিট পর আবার চেষ্টা করুন",
      };
    }

    // Upload image to ImgBB
    console.log("📤 Uploading image to ImgBB...");
    const imageUrl = await uploadToImgBB(imageFile);

    if (!imageUrl) {
      return {
        success: false,
        error: "ছবি আপলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন",
      };
    }

    // Create review
    const review: Review = {
      id: `review-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      productId,
      userId,
      userName: sanitizeInput(userName),
      rating,
      comment: sanitizeInput(comment),
      imageUrl,
      date: new Date().toLocaleDateString("bn-BD"),
      timestamp: new Date(),
      isVerified: false,
    };

    // Save to database
    const newReview = await ReviewModel.create(review);
    const plainReview = toPlainObject(newReview);

    return {
      success: true,
      data: plainReview,
      message: "Review Submitted successfully",
    };
  } catch (error) {
    console.error("Submit review error:", error);
    return {
      success: false,
      error: "Failed to submit review. Please try again.",
    };
  }
}

/**
 * Get all reviews for a product
 */
export async function getProductReviews(
  productId: string
): Promise<ApiResponse<Review[]>> {
  try {
    await connectDB();

    const reviews = await ReviewModel.find({ productId })
      .sort({ timestamp: -1 })
      .lean();

    const plainReviews = reviews.map(toPlainObject);

    return {
      success: true,
      data: plainReviews,
    };
  } catch (error) {
    console.error("Get product reviews error:", error);
    return {
      success: false,
      error: "রিভিউ লোড করতে সমস্যা হয়েছে",
    };
  }
}

/**
 * Calculate average rating for a product
 */
export async function getAverageRating(
  productId: string
): Promise<ApiResponse<{ average: number; count: number }>> {
  try {
    await connectDB();

    const reviews = await ReviewModel.find({ productId }).lean();

    if (reviews.length === 0) {
      return {
        success: true,
        data: { average: 0, count: 0 },
      };
    }

    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    const average = parseFloat((sum / reviews.length).toFixed(1));

    return {
      success: true,
      data: { average, count: reviews.length },
    };
  } catch (error) {
    console.error("Get average rating error:", error);
    return {
      success: false,
      error: "রেটিং লোড করতে সমস্যা হয়েছে",
    };
  }
}

/**
 * Delete a review (admin only - future feature)
 */
export async function deleteReview(
  reviewId: string
): Promise<ApiResponse<null>> {
  try {
    await connectDB();

    await ReviewModel.findOneAndDelete({ id: reviewId });

    return {
      success: true,
      message: "রিভিউ মুছে ফেলা হয়েছে",
    };
  } catch (error) {
    console.error("Delete review error:", error);
    return {
      success: false,
      error: "রিভিউ মুছতে সমস্যা হয়েছে",
    };
  }
}
