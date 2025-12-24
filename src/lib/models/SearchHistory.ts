import mongoose, { Schema, Model } from "mongoose";
import { SearchHistory } from "@/types";

const SearchHistorySchema = new Schema<SearchHistory>(
  {
    query: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    searchCount: {
      type: Number,
      default: 1,
      index: true,
    },
    lastSearched: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for trending searches
SearchHistorySchema.index({ searchCount: -1, lastSearched: -1 });

const SearchHistoryModel: Model<SearchHistory> =
  mongoose.models.SearchHistory ||
  mongoose.model<SearchHistory>("SearchHistory", SearchHistorySchema);

export default SearchHistoryModel;
