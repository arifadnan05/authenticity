"use server";

import connectDB from "@/lib/mongodb";
import ProductModel from "@/lib/models/Product";
import SearchHistoryModel from "@/lib/models/SearchHistory";
import { Suggestion, ApiResponse } from "@/types";
import { normalizeText } from "@/utils/duplicateChecker";
import { escapeRegex } from "@/utils/validation";

/**
 * Get search suggestions from Google
 */
async function getGoogleSuggestions(query: string): Promise<string[]> {
  if (!query || query.length < 2) return [];

  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(
      query
    )}&gl=bd&hl=bn`;

    const response = await fetch(url);
    const data = await response.json();

    return Array.isArray(data[1]) ? data[1] : [];
  } catch (error) {
    console.error("Google suggestions error:", error);
    return [];
  }
}

/**
 * Get suggestions from search history
 */
async function getHistorySuggestions(query: string): Promise<string[]> {
  try {
    await connectDB();

    const normalized = normalizeText(query);
    const safeRegex = escapeRegex(normalized);

    const history = await SearchHistoryModel.find({
      query: { $regex: safeRegex, $options: "i" },
    })
      .sort({ searchCount: -1, lastSearched: -1 })
      .limit(3)
      .lean();

    return history.map((h) => h.query);
  } catch (error) {
    console.error("History suggestions error:", error);
    return [];
  }
}

/**
 * Get suggestions from database products
 */
async function getDatabaseSuggestions(query: string): Promise<string[]> {
  try {
    await connectDB();

    const normalized = normalizeText(query);

    const products = await ProductModel.find({
      title: { $regex: normalized, $options: "i" },
    })
      .sort({ searchCount: -1 })
      .limit(3)
      .lean();

    return products.map((p) => p.title);
  } catch (error) {
    console.error("Database suggestions error:", error);
    return [];
  }
}

/**
 * Get all suggestions combined
 */
export async function getSuggestions(
  query: string
): Promise<ApiResponse<Suggestion[]>> {
  if (!query || query.length < 2) {
    return { success: true, data: [] };
  }

  try {
    // Run all in parallel
    const [historySuggestions, dbSuggestions, googleSuggestions] =
      await Promise.all([
        getHistorySuggestions(query),
        getDatabaseSuggestions(query),
        getGoogleSuggestions(query),
      ]);

    // Combine with type labels
    const combined: Suggestion[] = [
      ...historySuggestions.map((text) => ({ text, type: "history" as const })),
      ...dbSuggestions.map((text) => ({ text, type: "database" as const })),
      ...googleSuggestions.map((text) => ({ text, type: "ai" as const })),
    ];

    // Remove duplicates (case-insensitive)
    const uniqueSuggestions = combined.filter(
      (item, index, self) =>
        self.findIndex(
          (s) => s.text.toLowerCase() === item.text.toLowerCase()
        ) === index
    );

    // Limit to 8 suggestions
    const limitedSuggestions = uniqueSuggestions.slice(0, 8);

    return {
      success: true,
      data: limitedSuggestions,
    };
  } catch (error) {
    console.error("Get suggestions error:", error);
    return {
      success: false,
      error: "Failed to get suggestions",
    };
  }
}
