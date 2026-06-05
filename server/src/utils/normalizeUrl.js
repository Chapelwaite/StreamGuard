// Normalizes a stream URL: trims whitespace and ensures a protocol is present.
export function normalizeUrl(input) {
  if (!input || typeof input !== 'string') return input;
  let url = input.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = `http://${url}`;
  }
  return url;
}

// Returns true when the value parses as a valid http/https URL.
export function isValidHttpUrl(input) {
  if (!input || typeof input !== 'string') return false;
  try {
    const parsed = new URL(normalizeUrl(input));
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default normalizeUrl;
