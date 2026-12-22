export const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const LIMITS = {
  fullNameMin: 2,
  fullNameMax: 50,
  usernameMin: 3,
  usernameMax: 30,
  passwordMin: 8,
  bioMax: 150,
  captionMax: 2200,
  locationMax: 100,
  altTextMax: 300,
  commentMax: 1000,
  searchMax: 50
};

export function validateImageFile(file) {
  if (!file) {
    return "Please select an image file.";
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image size must not exceed 5 MB.";
  }
  return "";
}

