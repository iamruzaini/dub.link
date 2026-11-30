import { headers } from "next/headers";

// Returns the caller's IP address, for rate limits and IP allowlists.
// The leftmost x-forwarded-for entry is supplied by the client, so it is never
// trusted. The platform appends the address it observed to the end of the list,
// and x-real-ip carries that same observed address.
export const getIP = async () => {
  const FALLBACK_IP_ADDRESS = "0.0.0.0";
  const headersList = await headers();

  const realIp = headersList.get("x-real-ip")?.trim();

  if (realIp) {
    return realIp;
  }

  const forwardedFor = headersList.get("x-forwarded-for");

  if (forwardedFor) {
    const hops = forwardedFor
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean);

    return hops[hops.length - 1] ?? FALLBACK_IP_ADDRESS;
  }

  return FALLBACK_IP_ADDRESS;
};
