/**
 * Validate image file (Client-side only)
 */
export function validateImage(file: File): {
  valid: boolean;
  error?: string;
} {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'শুধুমাত্র JPG, PNG, WEBP ফাইল আপলোড করুন',
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'ছবির সাইজ ৫MB এর কম হতে হবে',
    };
  }

  return { valid: true };
}