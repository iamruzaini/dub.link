import { beforeEach, describe, expect, test, vi } from "vitest";
import * as z from "zod/v4";

vi.mock("@/lib/upstash", () => ({
  redis: {
    set: vi.fn(),
    getdel: vi.fn(),
  },
}));

import { OAuthProvider } from "@/lib/integrations/oauth-provider";
import { redis } from "@/lib/upstash";

const provider = new OAuthProvider({
  name: "Test",
  clientId: "client_id",
  clientSecret: "client_secret",
  authUrl: "https://auth.example.test/authorize",
  tokenUrl: "https://auth.example.test/token",
  redirectUri: "https://app.example.test/callback",
  redisStatePrefix: "test:oauth:state",
  tokenSchema: z.object({ access_token: z.string() }),
  bodyFormat: "form",
  authorizationMethod: "body",
});

const callbackRequest = new Request(
  "https://app.example.test/callback?code=abc&state=st_1",
);

describe("OAuthProvider initiator binding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("stores the initiator alongside the state", async () => {
    vi.mocked(redis.set).mockResolvedValue("OK" as never);

    await provider.generateAuthUrl("ws_1", "user_a");

    expect(redis.set).toHaveBeenCalledWith(
      expect.stringMatching(/^test:oauth:state:/),
      "ws_1",
      { ex: 1800 },
    );
    expect(redis.set).toHaveBeenCalledWith(
      expect.stringMatching(/^test:oauth:state:.+:initiator$/),
      "user_a",
      { ex: 1800 },
    );
  });

  test("returns the initiator from the exchange", async () => {
    vi.mocked(redis.getdel)
      .mockResolvedValueOnce("ws_1" as never)
      .mockResolvedValueOnce("user_a" as never);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ access_token: "tok" }))),
    );

    const result = await provider.exchangeCodeForToken<string>(callbackRequest);

    expect(result.contextId).toBe("ws_1");
    expect(result.initiatorId).toBe("user_a");
    expect(result.token.access_token).toBe("tok");

    vi.unstubAllGlobals();
  });

  test("rejects a state that has no initiator", async () => {
    vi.mocked(redis.getdel)
      .mockResolvedValueOnce("ws_1" as never)
      .mockResolvedValueOnce(null as never);

    await expect(
      provider.exchangeCodeForToken<string>(callbackRequest),
    ).rejects.toThrow("Invalid or expired state");
  });
});
