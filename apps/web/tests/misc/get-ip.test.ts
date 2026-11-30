import { beforeEach, describe, expect, test, vi } from "vitest";

let requestHeaders = new Headers();

vi.mock("next/headers", () => ({
  headers: async () => requestHeaders,
}));

import { getIP } from "@/lib/api/utils/get-ip";

describe("getIP", () => {
  beforeEach(() => {
    requestHeaders = new Headers();
  });

  test("ignores the client-supplied first x-forwarded-for entry", async () => {
    requestHeaders = new Headers({
      "x-forwarded-for": "203.0.113.99, 198.51.100.7",
    });

    expect(await getIP()).toBe("198.51.100.7");
  });

  test("prefers x-real-ip when the platform sets it", async () => {
    requestHeaders = new Headers({
      "x-real-ip": "198.51.100.7",
      "x-forwarded-for": "203.0.113.99, 198.51.100.7",
    });

    expect(await getIP()).toBe("198.51.100.7");
  });

  test("falls back to 0.0.0.0 when no address header is present", async () => {
    expect(await getIP()).toBe("0.0.0.0");
  });
});
