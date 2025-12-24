"use server";

import connectDB from "@/lib/mongodb";
import ReviewModel from "@/lib/models/Review";
import { Review, ApiResponse } from "@/types";
import { sanitizeInput, validateReview } from "@/utils/validation";
import { uploadImageToImgBB } from "@/utils/imageUpload";

/**
 * Submit a new review
 */
export async function submitReview(
  formData: FormData
): Promise<ApiResponse<Review>> {
  try {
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

    // Check if user already reviewed recently (spam prevention)
    const recentReview = await ReviewModel.findOne({
      productId,
      userName: sanitizeInput(userName),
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
    const imageUrl = await uploadImageToImgBB(imageFile);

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

    return {
      success: true,
      data: newReview.toObject() as Review,
      message: "রিভিউ সফলভাবে সাবমিট হয়েছে!",
    };
  } catch (error) {
    console.error("Submit review error:", error);
    return {
      success: false,
      error: "রিভিউ সাবমিট করতে সমস্যা হয়েছে",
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

    return {
      success: true,
      data: reviews as Review[],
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
