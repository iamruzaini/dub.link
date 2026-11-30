import { describe, expect, test, vi } from "vitest";
import { R2_URL } from "@dub/utils";

// `server-only` is a Next.js build guard. It is not a runtime module under Vitest.
vi.mock("server-only", () => ({}));

import { isStored } from "@/lib/storage";

describe("isStored", () => {
  test("accepts objects under the storage base", () => {
    expect(isStored(`${R2_URL}/customers/cus_1/avatar_abc1234`)).toBe(true);
  });

  test("rejects a host that only starts with the storage base", () => {
    expect(isStored(`${R2_URL}.attacker.example/logo.png`)).toBe(false);
  });

  test("rejects a userinfo trick after the storage base", () => {
    expect(isStored(`${R2_URL}@attacker.example/logo.png`)).toBe(false);
  });

  test("rejects external URLs", () => {
    expect(isStored("https://attacker.example/logo.png")).toBe(false);
  });
});
