/** Shared accept string for phone camera + gallery (iOS HEIC/HEIF, Android JPEG, etc.) */
export const IMAGE_ACCEPT =
  "image/*,image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif,image/avif,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif";

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/avif",
  "image/gif",
];

export function isAllowedImage(file: File) {
  if (!file || file.size === 0) return false;
  if (file.type && IMAGE_MIME_TYPES.includes(file.type.toLowerCase())) return true;
  if (file.type.startsWith("image/")) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ["jpg", "jpeg", "png", "webp", "heic", "heif", "avif", "gif"].includes(ext || "");
}

export function fileExtension(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/heic": "heic",
    "image/heif": "heif",
    "image/avif": "avif",
    "image/gif": "gif",
  };
  return map[file.type] || "jpg";
}
