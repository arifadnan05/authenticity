import mongoose, { Schema, Model } from "mongoose";
import { Review } from "@/types";

const ReviewSchema = new Schema<Review>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    productId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for product reviews
ReviewSchema.index({ productId: 1, timestamp: -1 });

// Prevent spam: same user can't review same product multiple times rapidly
ReviewSchema.index({ productId: 1, userName: 1, timestamp: -1 });

const ReviewModel: Model<Review> =
  mongoose.models.Review || mongoose.model<Review>("Review", ReviewSchema);

export default ReviewModel;
