/**
 * Validate review data
 */
export function validateReview(data: {
  userName: string;
  rating: number;
  comment: string;
}): { valid: boolean; error?: string } {
  const { userName, rating, comment } = data;

  if (!userName || userName.trim().length < 2) {
    return { valid: false, error: "নাম কমপক্ষে ২ অক্ষরের হতে হবে" };
  }

  if (userName.trim().length > 50) {
    return { valid: false, error: "নাম সর্বোচ্চ ৫০ অক্ষরের হতে পারবে" };
  }

  if (!rating || rating < 1 || rating > 5) {
    return { valid: false, error: "রেটিং ১-৫ এর মধ্যে হতে হবে" };
  }

  if (!comment || comment.trim().length < 10) {
    return { valid: false, error: "রিভিউ কমপক্ষে ১০ অক্ষরের হতে হবে" };
  }

  if (comment.trim().length > 1000) {
    return { valid: false, error: "রিভিউ সর্বোচ্চ ১০০০ অক্ষরের হতে পারবে" };
  }

  // Check for spam patterns
  if (isSpamContent(comment)) {
    return { valid: false, error: "স্প্যাম কন্টেন্ট সনাক্ত হয়েছে" };
  }

  return { valid: true };
}

/**
 * Check for spam content
 */
function isSpamContent(text: string): boolean {
  const lowerText = text.toLowerCase();

  // Spam keywords
  const spamKeywords = [
    "buy now",
    "click here",
    "free money",
    "guaranteed",
    "limited time",
    "act now",
    "call now",
    "discount",
    "prize",
    "winner",
    "congratulations",
  ];

  // Check for excessive spam keywords
  const spamCount = spamKeywords.filter((keyword) =>
    lowerText.includes(keyword)
  ).length;

  if (spamCount >= 3) return true;

  // Check for excessive repeated characters
  if (/(.)\1{5,}/.test(text)) return true;

  // Check for excessive caps
  const capsRatio = (text.match(/[A-Z]/g) || []).length / (text.length || 1);
  if (capsRatio > 0.5 && text.length > 20) return true;

  // Check for excessive URLs
  const urlCount = (text.match(/https?:\/\//g) || []).length;
  if (urlCount > 2) return true;

  return false;
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove HTML tags
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Validate search query
 */
export function validateSearchQuery(query: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = query.trim();

  if (!trimmed) {
    return { valid: false, error: "সার্চ ফিল্ড খালি রাখা যাবে না" };
  }

  if (trimmed.length < 2) {
    return { valid: false, error: "কমপক্ষে ২ অক্ষর লিখুন" };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: "সর্বোচ্চ ১০০ অক্ষর লেখা যাবে" };
  }

  return { valid: true };
}

/**
 * Escape special characters for regex
 */
export function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
