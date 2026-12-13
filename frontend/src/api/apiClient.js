import { getToken } from "../utils/storage";

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(
  endpoint,
  options = {}
) {
  const {
    method = "GET",
    body,
    auth = true,
    headers: customHeaders,
    signal,
  } = options;

  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  if (body !== undefined) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  if (auth) {
    const token = getToken();

    if (token) {
      headers.set(
        "Authorization",
        `Bearer ${token}`
      );
    }
  }

  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  let response;

  try {
    response = await fetch(
      `${BASE_URL}${path}`,
      {
        method,
        headers,
        body:
          body !== undefined
            ? JSON.stringify(body)
            : undefined,
        signal,
      }
    );
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      "Unable to connect to the server"
    );
  }

  const text = await response.text();

  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(
        "Invalid response from server",
        response.status
      );
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message ||
        `Request failed (${response.status})`,
      response.status,
      data
    );
  }

  return data;
}