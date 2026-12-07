// Image helpers used before uploading and for local previews.
//
// Phone photos are often 4000px / 5-12 MB. Uploading those goes
// browser -> our server -> Cloudinary, which is what made uploads slow.
// We resize to `maxSize` px on the longest side and re-encode as WebP
// (JPEG fallback) in the browser first, so a 10 MB photo becomes ~100-300 KB.

const DEFAULTS = { maxSize: 1600, quality: 0.85 };

// Formats we leave alone (animation / vector / already tiny).
const SKIP_TYPES = ["image/gif", "image/svg+xml"];

async function decode(file) {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to <img> decoding (e.g. older Safari, HEIC)
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image file."));
    };
    img.src = url;
  });
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// Returns a smaller File ready to upload. Non-images, GIFs and SVGs, or
// files the browser cannot decode, are returned unchanged.
export async function compressImage(file, options = {}) {
  const { maxSize, quality } = { ...DEFAULTS, ...options };

  if (!file?.type?.startsWith("image/") || SKIP_TYPES.includes(file.type)) {
    return file;
  }

  let source;
  try {
    source = await decode(file);
  } catch {
    return file; // let the server decide (it may still accept it)
  }

  const scale = Math.min(1, maxSize / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close?.();

  let blob = await toBlob(canvas, "image/webp", quality);
  let ext = "webp";
  // Browsers without WebP encoding return PNG (or null) - use JPEG instead.
  if (!blob || blob.type !== "image/webp") {
    blob = await toBlob(canvas, "image/jpeg", quality);
    ext = "jpg";
  }

  // Already small? keep the original.
  if (!blob || blob.size >= file.size) return file;

  const base = (file.name || "image").replace(/\.[^.]+$/, "");
  return new File([blob], `${base}.${ext}`, { type: blob.type, lastModified: Date.now() });
}

export function compressImages(files, options) {
  return Promise.all([...files].map((file) => compressImage(file, options)));
}

// One stable preview URL per File. Calling URL.createObjectURL() inside JSX
// made a new URL (and a full re-decode of the photo) on every render,
// e.g. on each keystroke in the custom order form.
const previewCache = new WeakMap();

export function previewUrl(file) {
  if (!file) return "";
  if (typeof file === "string") return file;
  if (!previewCache.has(file)) previewCache.set(file, URL.createObjectURL(file));
  return previewCache.get(file);
}

export function slugify(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
