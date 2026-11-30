import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("@/lib/upstash", () => ({
  redis: { get: vi.fn(), set: vi.fn(), del: vi.fn(), pipeline: vi.fn() },
}));

import { tokenCache } from "@/lib/auth/token-cache";
import { redis } from "@/lib/upstash";

const cachedToken = {
  id: "tok_1",
  expires: "2020-01-01T00:00:00.000Z",
  user: { id: "user_1", name: null, email: null, isMachine: false },
  scopes: "links.read",
  projectId: "ws_1",
};

describe("tokenCache.get", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns expires as a Date, so an expired token is recognized", async () => {
    vi.mocked(redis.get).mockResolvedValue(cachedToken);

    const item = await tokenCache.get({ hashedKey: "abc" });

    expect(item?.expires).toBeInstanceOf(Date);
    expect((item?.expires as Date) < new Date()).toBe(true);
  });

  test("treats a malformed cache entry as a miss", async () => {
    vi.mocked(redis.get).mockResolvedValue({ user: "not-an-object" });

    expect(await tokenCache.get({ hashedKey: "abc" })).toBeNull();
  });

  test("returns null when nothing is cached", async () => {
    vi.mocked(redis.get).mockResolvedValue(null);

    expect(await tokenCache.get({ hashedKey: "abc" })).toBeNull();
  });
});
