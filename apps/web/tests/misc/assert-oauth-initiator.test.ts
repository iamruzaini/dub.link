import { assertOAuthInitiator } from "@/lib/integrations/assert-oauth-initiator";
import { describe, expect, test } from "vitest";

describe("assertOAuthInitiator", () => {
  test("accepts a flow completed by the user who started it", () => {
    expect(() =>
      assertOAuthInitiator({ initiatorId: "user_a", sessionUserId: "user_a" }),
    ).not.toThrow();
  });

  test("rejects a flow started by a different user", () => {
    expect(() =>
      assertOAuthInitiator({
        initiatorId: "user_attacker",
        sessionUserId: "user_owner",
      }),
    ).toThrow("oauth_initiator_mismatch");
  });

  test("rejects a flow with no recorded initiator", () => {
    expect(() =>
      assertOAuthInitiator({ initiatorId: null, sessionUserId: "user_a" }),
    ).toThrow("oauth_initiator_mismatch");
    expect(() =>
      assertOAuthInitiator({ initiatorId: undefined, sessionUserId: "user_a" }),
    ).toThrow("oauth_initiator_mismatch");
  });
});
