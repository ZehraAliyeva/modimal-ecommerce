export const API_ORIGIN = 'http://localhost:5000';

export function resolveApiMediaUrl(rawPath) {
  if (!rawPath) return '';
  const pathStr =
    typeof rawPath === 'string'
      ? rawPath
      : rawPath.url || rawPath.path || rawPath.src || '';

  if (!pathStr || typeof pathStr !== 'string') return '';
  if (pathStr.startsWith('http://') || pathStr.startsWith('https://')) {
    return pathStr;
  }

  const normalized = pathStr.startsWith('/') ? pathStr : `/${pathStr}`;
  try {
    return new URL(normalized, API_ORIGIN).toString();
  } catch {
    return `${API_ORIGIN}${normalized}`;
  }
}

export function getProductImages(product) {
  const candidates = [];

  if (Array.isArray(product?.images)) {
    candidates.push(...product.images);
  }
  if (Array.isArray(product?.productImages)) {
    candidates.push(...product.productImages);
  }
  if (Array.isArray(product?.colorVariants)) {
    for (const variant of product.colorVariants) {
      if (Array.isArray(variant?.images)) {
        candidates.push(...variant.images);
      }
    }
  }
  if (product?.image) {
    candidates.push(product.image);
  }

  const resolved = [...new Set(candidates.map(resolveApiMediaUrl).filter(Boolean))];
  const nonSvg = resolved.filter((u) => !u.toLowerCase().endsWith('.svg'));
  return nonSvg.length > 0 ? nonSvg : resolved;
}

export function hideBrokenImage(e) {
  e.currentTarget.style.display = 'none';
}