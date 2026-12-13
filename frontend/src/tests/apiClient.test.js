import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import { apiRequest } from "../api/apiClient";

describe("API Client", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("should return successful JSON responses", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ success: true }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
    );

    const result = await apiRequest("/health");

    expect(result).toEqual({
      success: true,
    });
  });

  it("should attach the JWT authorization header", async () => {
    localStorage.setItem(
      "eventhub_token",
      "sample-jwt-token"
    );

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ success: true }),
        { status: 200 }
      )
    );

    await apiRequest("/events");

    const [, options] = fetchMock.mock.calls[0];

    expect(
      options.headers.get("Authorization")
    ).toBe("Bearer sample-jwt-token");
  });

  it("should send JSON request bodies", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ success: true }),
        { status: 201 }
      )
    );

    await apiRequest("/auth/register", {
      method: "POST",
      body: {
        name: "Test User",
      },
    });

    const [, options] = fetchMock.mock.calls[0];

    expect(options.method).toBe("POST");

    expect(options.body).toBe(
      JSON.stringify({ name: "Test User" })
    );

    expect(
      options.headers.get("Content-Type")
    ).toBe("application/json");
  });

  it("should throw backend error messages", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          message: "Event not found",
        }),
        { status: 404 }
      )
    );

    await expect(
      apiRequest("/events/invalid")
    ).rejects.toMatchObject({
      message: "Event not found",
      status: 404,
    });
  });

  it("should handle network failures", async () => {
    fetchMock.mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    await expect(
      apiRequest("/events")
    ).rejects.toThrow(
      "Unable to connect to the server"
    );
  });

  it("should not attach a token to public requests", async () => {
    localStorage.setItem(
      "eventhub_token",
      "sample-token"
    );

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ success: true }),
        { status: 200 }
      )
    );

    await apiRequest("/auth/login", {
      method: "POST",
      auth: false,
      body: {
        email: "test@example.com",
        password: "Password123",
      },
    });

    const [, options] = fetchMock.mock.calls[0];

    expect(
      options.headers.has("Authorization")
    ).toBe(false);
  });
});