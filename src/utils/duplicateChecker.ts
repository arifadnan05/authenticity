import { Product } from "@/types";

/**
 * Normalize text for comparison
 */
export const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ");
};

/**
 * Check if two product titles are similar
 */
export const isSimilarProduct = (title1: string, title2: string): boolean => {
  const norm1 = normalizeText(title1);
  const norm2 = normalizeText(title2);

  // Exact match
  if (norm1 === norm2) return true;

  // Word-based similarity
  const words1 = norm1.split(" ").filter((w) => w.length > 2);
  const words2 = norm2.split(" ").filter((w) => w.length > 2);

  if (words1.length === 0 || words2.length === 0) return false;

  const matchingWords = words1.filter((w) => words2.includes(w)).length;
  const totalWords = Math.min(words1.length, words2.length);

  const matchPercentage = (matchingWords / totalWords) * 100;

  // 70% similarity threshold
  return matchPercentage >= 70;
};

/**
 * Check if two products are duplicates
 */
export const isDuplicateProduct = (
  newProduct: Partial<Product>,
  existingProduct: Partial<Product>
): boolean => {
  // Image URL match
  if (newProduct.imageUrl === existingProduct.imageUrl) return true;

  // Thumbnail match
  if (newProduct.thumbnail === existingProduct.thumbnail) return true;

  // Title similarity
  if (
    newProduct.title &&
    existingProduct.title &&
    isSimilarProduct(newProduct.title, existingProduct.title)
  ) {
    return true;
  }

  return false;
};

/**
 * Remove duplicates from array
 */
export const removeDuplicates = (products: Product[]): Product[] => {
  const unique: Product[] = [];

  for (const product of products) {
    const isDuplicate = unique.some((existing) =>
      isDuplicateProduct(product, existing)
    );

    if (!isDuplicate) {
      unique.push(product);
    }
  }

  return unique;
};

/**
 * Find duplicate in database array
 */
export const findDuplicateInArray = (
  newProduct: Partial<Product>,
  existingProducts: Product[]
): Product | null => {
  for (const existing of existingProducts) {
    if (isDuplicateProduct(newProduct, existing)) {
      return existing;
    }
  }
  return null;
};
