const UNSPLASH_API_HOST = "api.unsplash.com";
const UNSPLASH_DOWNLOAD_PATH = /^\/photos\/[A-Za-z0-9_-]+\/download$/;

// The Unsplash SDK sends the path of the URL to Unsplash with the operator's API key.
// Only the download endpoint of a photo may be reached this way.
export const isUnsplashDownloadLocation = (value: unknown): value is string => {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      url.hostname === UNSPLASH_API_HOST &&
      UNSPLASH_DOWNLOAD_PATH.test(url.pathname)
    );
  } catch {
    return false;
  }
};
