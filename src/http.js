import { SocialstatsAPIError, SocialstatsTransportError } from "./errors.js";

const DEFAULT_BASE_URL = "https://api.socialstats.com";
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_RETRY_AFTER_MS = 30_000;
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryDelay(response, attempt) {
  const backoff = 200 * 2 ** attempt;
  const retryAfter = response.headers.get("retry-after")?.trim();
  if (!retryAfter) return backoff;

  const delay = /^\d+$/.test(retryAfter)
    ? Number(retryAfter) * 1_000
    : Date.parse(retryAfter) - Date.now();
  if (Number.isNaN(delay)) return backoff;
  if (delay > MAX_RETRY_AFTER_MS) return null;

  return Math.max(delay, backoff);
}

function normalizeValue(value) {
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(",");
  }

  return value;
}

function serializeParams(params) {
  if (!params) {
    return "";
  }

  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) {
      continue;
    }
    query.set(key, String(normalizeValue(value)));
  }

  const serialized = query.toString();
  return serialized.length ? `?${serialized}` : "";
}

function toHeadersObject(headers) {
  const result = {};
  for (const [key, value] of headers.entries()) {
    result[key] = value;
  }
  return result;
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();

  if (!text.length) {
    return null;
  }

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      return { raw: text };
    }
  }

  return { raw: text };
}

export class SocialstatsHTTPClient {
  constructor({
    apiKey,
    baseUrl = DEFAULT_BASE_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    maxRetries = 2,
    fetchImpl,
    userAgent = "socialstats-node-sdk/0.3.0",
  } = {}) {
    if (!apiKey) {
      throw new Error("apiKey is required");
    }

    if (!Number.isSafeInteger(maxRetries) || maxRetries < 0) {
      throw new RangeError("maxRetries must be a nonnegative safe integer");
    }

    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.timeoutMs = timeoutMs;
    this.maxRetries = maxRetries;
    this.fetchImpl = fetchImpl || globalThis.fetch;
    this.userAgent = userAgent;
    this.apiKey = apiKey;

    if (!this.fetchImpl) {
      throw new Error("No fetch implementation found. Pass fetchImpl in constructor.");
    }
  }

  async request(method, path, { params, json, headers } = {}) {
    const endpoint = `/enterprise/v1/${path.replace(/^\/+/, "")}`;
    const url = `${this.baseUrl}${endpoint}${serializeParams(params)}`;
    const retries = ["GET", "HEAD"].includes(method.toUpperCase()) ? this.maxRetries : 0;
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      let response;
      let payload;
      let transportFailed = false;
      let retryDelayMs = null;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      const requestHeaders = {
        accept: "application/json",
        "user-agent": this.userAgent,
        apikey: this.apiKey,
        ...headers,
      };

      if (json) {
        requestHeaders["content-type"] = "application/json";
      }

      try {
        response = await this.fetchImpl(url, {
          method,
          redirect: "error",
          signal: controller.signal,
          headers: requestHeaders,
          body: json ? JSON.stringify(json) : undefined,
        });

        if (RETRYABLE_STATUS_CODES.has(response.status) && attempt < retries) {
          retryDelayMs = retryDelay(response, attempt);
          if (retryDelayMs === null) {
            // A server-requested wait above the retry budget still surfaces as an API error.
            payload = await parseResponse(response).catch(() => null);
          } else {
            await response.body?.cancel().catch(() => {});
          }
        } else {
          payload = await parseResponse(response);
        }
      } catch (error) {
        transportFailed = true;
        lastError = error;
      } finally {
        clearTimeout(timeoutId);
      }

      if (transportFailed) {
        if (attempt < retries) {
          await sleep(200 * 2 ** attempt);
          continue;
        }

        throw new SocialstatsTransportError(String(lastError?.message || lastError), lastError);
      }

      if (retryDelayMs !== null) {
        await sleep(retryDelayMs);
        continue;
      }

      if (response.status >= 200 && response.status <= 299) {
        return payload;
      }

      const message =
        payload && typeof payload === "object"
          ? payload.message || payload.error || response.statusText
          : response.statusText;

      throw new SocialstatsAPIError(
        String(message || "Request failed"),
        response.status,
        payload,
        toHeadersObject(response.headers),
      );
    }

    throw new SocialstatsTransportError(
      String(lastError?.message || "Request failed without response"),
      lastError,
    );
  }

  async close() {
    return undefined;
  }
}
