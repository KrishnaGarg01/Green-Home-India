// Returns a clean list of image URLs for a product.
// Works with the new `images` array and with old products that only have `image`.
export function getImages(product) {
  if (!product) return [];
  const list = Array.isArray(product.images) && product.images.length
    ? product.images
    : [product.image];
  return [...new Set(list.filter(Boolean))];
}

export const FALLBACK_IMG =
  "https://placehold.co/500x500/111e14/5e7d63?text=No+Image";
