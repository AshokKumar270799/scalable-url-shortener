"use client";

import { FormEvent, useMemo, useState } from "react";

type ShortenResponse = {
  id: string;
  shortCode: string;
  originalUrl: string;
  shortUrl: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

const normalizeUrlPreview = (value: string) => {
  try {
    return new URL(value).toString();
  } catch {
    return value.trim();
  }
};

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ShortenResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const preview = useMemo(() => normalizeUrlPreview(url), [url]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch(`${apiBaseUrl}/shorten`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Request failed.");
      }

      const payload = (await response.json()) as ShortenResponse;
      setResult(payload);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unexpected error.";
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const onCopy = async () => {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
  };

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">Scalable URL Shortener</p>
        <h1>Compress long links into stable, fast aliases.</h1>
        <p className="subtitle">
          Redis-backed lookups for speed, Postgres for durability, and clean aliases generated from
          BigInt IDs.
        </p>

        <form onSubmit={onSubmit} className="url-form">
          <label htmlFor="url-input">Enter a destination URL</label>
          <div className="input-row">
            <input
              id="url-input"
              name="url"
              type="url"
              required
              placeholder="https://example.com/some/very/long/path"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? "Shortening..." : "Shorten URL"}
            </button>
          </div>
        </form>

        {preview && (
          <p className="preview" title={preview}>
            Preview: {preview}
          </p>
        )}

        {error && <p className="error">{error}</p>}

        {result && (
          <article className="result-card">
            <p className="result-label">Your short link is ready</p>
            <a href={result.shortUrl} target="_blank" rel="noreferrer">
              {result.shortUrl}
            </a>
            <p className="result-meta">Original: {result.originalUrl}</p>

            <div className="result-actions">
              <button type="button" onClick={onCopy}>
                {copied ? "Copied" : "Copy URL"}
              </button>
              <a href={result.shortUrl} target="_blank" rel="noreferrer">
                Open link
              </a>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}
