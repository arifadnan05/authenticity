"use server";

import connectDB from "@/lib/mongodb";
import ProductModel from "@/lib/models/Product";
import SearchHistoryModel from "@/lib/models/SearchHistory";
import { Product, GoogleSearchItem, ApiResponse } from "@/types";
import {
  findDuplicateInArray,
  normalizeText,
  removeDuplicates,
} from "@/utils/duplicateChecker";
import { validateSearchQuery, escapeRegex } from "@/utils/validation";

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
    addedAt:
      plain.addedAt instanceof Date
        ? plain.addedAt.toISOString()
        : plain.addedAt,
    lastSearchedAt:
      plain.lastSearchedAt instanceof Date
        ? plain.lastSearchedAt.toISOString()
        : plain.lastSearchedAt,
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
 * Search products in database - FIXED with better search logic
 */
export async function searchInDatabase(
  query: string
): Promise<ApiResponse<Product[]>> {
  try {
    await connectDB();

    const normalized = normalizeText(query);
    const keywords = normalized.split(" ").filter((w) => w.length > 2);

    if (keywords.length === 0) {
      return { success: true, data: [], message: "No valid keywords" };
    }

    // Build better regex pattern with sanitization
    const regexPattern = keywords
      .map((k) => `(?=.*${escapeRegex(k)})`)
      .join("");

    const products = await ProductModel.find({
      title: { $regex: regexPattern, $options: "i" },
    })
      .sort({ searchCount: -1, lastSearchedAt: -1 })
      .limit(50)
      .lean();

    // Convert to plain objects
    const plainProducts = products.map(toPlainObject);

    return {
      success: true,
      data: plainProducts,
      message: `${plainProducts.length} products found in database`,
    };
  } catch (error) {
    console.error("Database search error:", error);
    return {
      success: false,
      error: "Database search failed",
    };
  }
}

/**
 * Search products from Google
 */
export async function searchFromGoogle(
  query: string
): Promise<ApiResponse<Product[]>> {
  try {
    const API_KEY = process.env.GOOGLE_API_KEY;
    const SEARCH_ENGINE_ID = process.env.GOOGLE_SEARCH_ENGINE_ID;

    if (!API_KEY || !SEARCH_ENGINE_ID) {
      return {
        success: false,
        error: "Google API credentials missing",
      };
    }

    const response = await fetch(
      `https://www.googleapis.com/customsearch/v1?` +
        `key=${API_KEY}&cx=${SEARCH_ENGINE_ID}` +
        `&q=${encodeURIComponent(query + " Bangladesh")}` +
        `&searchType=image&num=10` +
        `&imgSize=large&cr=countryBD&gl=bd`
    );

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return {
        success: true,
        data: [],
        message: "No products found on Google",
      };
    }

    const formattedProducts: Product[] = data.items.map(
      (item: GoogleSearchItem) => ({
        id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: item.title || "Product",
        imageUrl: item.link,
        thumbnail: item.image.thumbnailLink,
        contextUrl: item.image.contextLink,
        width: item.image.width,
        height: item.image.height,
        searchCount: 1,
        addedAt: new Date(),
        lastSearchedAt: new Date(),
      })
    );

    // Remove duplicates
    const uniqueProducts = removeDuplicates(formattedProducts);

    return {
      success: true,
      data: uniqueProducts,
      message: `${uniqueProducts.length} unique products found`,
    };
  } catch (error) {
    console.error("Google search error:", error);
    return {
      success: false,
      error: "Google search failed",
    };
  }
}

/**
 * Save products to database with duplicate check
 */
export async function saveProductsToDatabase(
  products: Product[]
): Promise<ApiResponse<Product[]>> {
  try {
    await connectDB();

    const savedProducts: Product[] = [];

    for (const product of products) {
      // Check for duplicates in database
      const existingProducts = await ProductModel.find({
        $or: [
          { imageUrl: product.imageUrl },
          { thumbnail: product.thumbnail },
          { title: { $regex: normalizeText(product.title), $options: "i" } },
        ],
      }).lean();

      // Double check with strict duplicate logic
      const duplicate = findDuplicateInArray(
        product,
        existingProducts as Product[]
      );

      if (duplicate) {
        // Update search count
        const updated = await ProductModel.findOneAndUpdate(
          { _id: duplicate._id },
          {
            $inc: { searchCount: 1 },
            $set: { lastSearchedAt: new Date() },
          },
          { new: true }
        ).lean();

        savedProducts.push(updated as Product);
      } else {
        // Save new product
        const newProduct = await ProductModel.create(product);
        const plainProduct = toPlainObject(newProduct);
        savedProducts.push(plainProduct);
      }
    }

    return {
      success: true,
      data: savedProducts,
      message: `${savedProducts.length} products saved`,
    };
  } catch (error) {
    console.error("Save products error:", error);
    return {
      success: false,
      error: "Failed to save products",
    };
  }
}

/**
 * Main search function - orchestrates everything
 */
export async function searchProducts(
  query: string
): Promise<ApiResponse<Product[]>> {
  // Validate query
  const validation = validateSearchQuery(query);
  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
    };
  }

  try {
    // Save search history
    await saveSearchHistory(query);

    // Step 1: Search in database first
    console.log("🔍 Searching in database...");
    const dbResult = await searchInDatabase(query);

    if (dbResult.success && dbResult.data && dbResult.data.length > 0) {
      console.log(`✅ Found ${dbResult.data.length} products in database`);

      // Update lastSearchedAt for these products
      const productIds = dbResult.data
        .map((p) => p._id)
        .filter((id): id is string => id !== undefined);

      await ProductModel.updateMany(
        { _id: { $in: productIds } },
        { $set: { lastSearchedAt: new Date() }, $inc: { searchCount: 1 } }
      );

      return {
        success: true,
        data: dbResult.data,
        message: "database",
      };
    }

    // Step 2: Search from Google
    console.log("🌐 Searching from Google...");
    const googleResult = await searchFromGoogle(query);

    if (
      !googleResult.success ||
      !googleResult.data ||
      googleResult.data.length === 0
    ) {
      return {
        success: true,
        data: [],
        message: "No products found",
      };
    }

    // Step 3: Save to database with duplicate check
    console.log("💾 Saving to database...");
    const saveResult = await saveProductsToDatabase(googleResult.data);

    if (!saveResult.success) {
      return googleResult; // Return Google results even if save fails
    }

    return {
      success: true,
      data: saveResult.data,
      message: "google",
    };
  } catch (error) {
    console.error("Search products error:", error);
    return {
      success: false,
      error: "Search failed",
    };
  }
}

/**
 * Save search history
 */
async function saveSearchHistory(query: string): Promise<void> {
  try {
    await connectDB();

    const normalized = query.toLowerCase().trim();

    await SearchHistoryModel.findOneAndUpdate(
      { query: normalized },
      {
        $inc: { searchCount: 1 },
        $set: { lastSearched: new Date() },
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error("Save search history error:", error);
  }
}

/**
 * Get trending products
 */
export async function getTrendingProducts(
  limit: number = 12
): Promise<ApiResponse<Product[]>> {
  try {
    await connectDB();

    const products = await ProductModel.find()
      .sort({ searchCount: -1, lastSearchedAt: -1 })
      .limit(limit)
      .lean();

    const plainProducts = products.map(toPlainObject);

    return {
      success: true,
      data: plainProducts,
    };
  } catch (error) {
    console.error("Get trending products error:", error);
    return {
      success: false,
      error: "Failed to get trending products",
    };
  }
}

/**
 * Get product by ID
 */
export async function getProductById(
  id: string
): Promise<ApiResponse<Product>> {
  try {
    await connectDB();

    const product = await ProductModel.findOne({ id }).lean();

    if (!product) {
      return {
        success: false,
        error: "Product not found",
      };
    }

    const plainProduct = toPlainObject(product);

    return {
      success: true,
      data: plainProduct,
    };
  } catch (error) {
    console.error("Get product by ID error:", error);
    return {
      success: false,
      error: "Failed to get product",
    };
  }
}

/**
 * Get total products count
 */
export async function getTotalProductsCount(): Promise<number> {
  try {
    await connectDB();
    return await ProductModel.countDocuments();
  } catch (error) {
    console.error("Get total products count error:", error);
    return 0;
  }
}
