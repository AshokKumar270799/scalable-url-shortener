const VALID_PROTOCOLS = new Set(["http:", "https:"]);

export const normalizeUrl = (input: string): string => {
  const trimmed = input.trim();

  if (!trimmed) {
    throw new TypeError("URL is required.");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new TypeError("Invalid URL format.");
  }

  if (!VALID_PROTOCOLS.has(parsed.protocol)) {
    throw new TypeError("Only HTTP and HTTPS URLs are supported.");
  }

  parsed.hash = "";

  return parsed.toString();
};
