import { assertPaypalOAuthContextMatchesSession } from "@/lib/paypal/assert-oauth-context";
import { describe, expect, test } from "vitest";

describe("assertPaypalOAuthContextMatchesSession", () => {
  test("accepts a state issued to the signed-in user", () => {
    expect(() =>
      assertPaypalOAuthContextMatchesSession({
        contextId: "user_partner_a",
        sessionUserId: "user_partner_a",
      }),
    ).not.toThrow();
  });

  test("rejects a state issued to a different user", () => {
    expect(() =>
      assertPaypalOAuthContextMatchesSession({
        contextId: "user_attacker",
        sessionUserId: "user_victim",
      }),
    ).toThrow("paypal_state_mismatch");
  });

  test("rejects an empty state context", () => {
    expect(() =>
      assertPaypalOAuthContextMatchesSession({
        contextId: "",
        sessionUserId: "user_partner_a",
      }),
    ).toThrow("paypal_state_mismatch");
  });
});
