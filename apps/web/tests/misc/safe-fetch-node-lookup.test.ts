import { describe, expect, test, vi } from "vitest";
import { safeLookup } from "@/lib/api/safe-fetch-node";

// `server-only` is a Next.js build guard. It is not a runtime module under Vitest.
// vi.mock is hoisted above the imports, so this applies before the module loads.
vi.mock("server-only", () => ({}));

// Resolve a hostname the way undici does, and report the error or the address.
const lookup = (hostname: string) =>
  new Promise<{ err: Error | null; address?: string }>((resolve) => {
    safeLookup(hostname, {}, ((err: Error | null, address: string) => {
      resolve({ err, address });
    }) as never);
  });

describe("safeLookup (connect-time SSRF guard)", () => {
  test("rejects a loopback IP literal", async () => {
    const { err } = await lookup("127.0.0.1");
    expect(err).toBeTruthy();
  });

  test("rejects a hostname that resolves to loopback", async () => {
    const { err } = await lookup("localhost");
    expect(err).toBeTruthy();
  });

  test("rejects a link-local cloud metadata address", async () => {
    const { err } = await lookup("169.254.169.254");
    expect(err).toBeTruthy();
  });
});
