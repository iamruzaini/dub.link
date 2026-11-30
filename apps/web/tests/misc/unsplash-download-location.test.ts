import { describe, expect, test } from "vitest";
import { isUnsplashDownloadLocation } from "../../app/api/unsplash/is-download-location";

describe("isUnsplashDownloadLocation", () => {
  test("accepts a photo's download endpoint", () => {
    expect(
      isUnsplashDownloadLocation(
        "https://api.unsplash.com/photos/Dwu85P9SOIk/download?ixid=abc",
      ),
    ).toBe(true);
  });

  test("rejects other Unsplash API paths that the operator key could reach", () => {
    expect(
      isUnsplashDownloadLocation(
        "https://api.unsplash.com/search/photos?query=a",
      ),
    ).toBe(false);
    expect(
      isUnsplashDownloadLocation("https://api.unsplash.com/users/someone"),
    ).toBe(false);
    expect(
      isUnsplashDownloadLocation("https://api.unsplash.com/photos/random"),
    ).toBe(false);
  });

  test("rejects other hosts, schemes, and non-strings", () => {
    expect(
      isUnsplashDownloadLocation(
        "https://attacker.example/photos/abc/download",
      ),
    ).toBe(false);
    expect(
      isUnsplashDownloadLocation(
        "https://api.unsplash.com.attacker.example/photos/abc/download",
      ),
    ).toBe(false);
    expect(
      isUnsplashDownloadLocation("http://api.unsplash.com/photos/abc/download"),
    ).toBe(false);
    expect(isUnsplashDownloadLocation("not a url")).toBe(false);
    expect(isUnsplashDownloadLocation(undefined)).toBe(false);
    expect(
      isUnsplashDownloadLocation({
        href: "https://api.unsplash.com/photos/a/download",
      }),
    ).toBe(false);
  });
});
