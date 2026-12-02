// Local-only login switch. The real login goes through the co-op portal, which
// isn't reachable in local dev. Only on under `next dev` with the mock member API.
export function isDevLoginEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.USE_MOCK_MEMBER_API !== "false";
}
