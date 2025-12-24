/**
 * Upload image to ImgBB
 */
export async function uploadImageToImgBB(
  imageFile: File
): Promise<string | null> {
  const IMGBB_API_KEY = process.env.IMGBB_API_KEY;

  if (!IMGBB_API_KEY) {
    console.error("ImgBB API key missing");
    return null;
  }

  try {
    // Convert file to base64
    const base64 = await fileToBase64(imageFile);

    // Upload to ImgBB
    const formData = new FormData();
    formData.append("image", base64.split(",")[1]); // Remove data:image/...;base64, prefix
    formData.append("key", IMGBB_API_KEY);

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (data.success) {
      return data.data.url; // ImgBB image URL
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
 * Convert File to Base64
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Validate image file
 */
export function validateImage(file: File): {
  valid: boolean;
  error?: string;
} {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "শুধুমাত্র JPG, PNG, WEBP ফাইল আপলোড করুন",
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: "ছবির সাইজ ৫MB এর কম হতে হবে",
    };
  }

  return { valid: true };
}
