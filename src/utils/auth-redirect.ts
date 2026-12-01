const SESSION_EXPIRED_ERRORS = new Set([
  "Authentication required",
  "Invalid or expired token",
  "Member portal session required",
]);

export function handleActionError(
  error: string | undefined,
  fallback: string = "An unexpected error occurred",
): string {
  if (error !== undefined && SESSION_EXPIRED_ERRORS.has(error)) {
    // A full page load is intended here: it drops all client state for the
    // expired session. Called from event handlers outside React, so no router.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/unauthorized";
    return "";
  }
  return error ?? fallback;
}
