import mongoose, { Schema, Model } from "mongoose";
import { Product } from "@/types";

const ProductSchema = new Schema<Product>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    contextUrl: {
      type: String,
    },
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    searchCount: {
      type: Number,
      default: 1,
      index: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    lastSearchedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text search index for title
ProductSchema.index({ title: "text" });

// Compound index for trending products
ProductSchema.index({ searchCount: -1, lastSearchedAt: -1 });

const ProductModel: Model<Product> =
  mongoose.models.Product || mongoose.model<Product>("Product", ProductSchema);

export default ProductModel;
