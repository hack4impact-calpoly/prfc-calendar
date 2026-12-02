import type { Metadata } from "next";
import Link from "next/link";
import { getPortalLoginUrl } from "@/lib/portal";
import { isDevLoginEnabled } from "@/lib/dev-login";

export const metadata: Metadata = {
  title: "Sign In Required | PRFC Outreach",
};

export default function UnauthorizedPage() {
  const portalUrl = getPortalLoginUrl();
  const showDevLogin = isDevLoginEnabled();
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center px-4 text-center">
      <h1 className="font-angkor text-3xl text-prfc-brown sm:text-4xl">Sign in required</h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Paso Robles Food Co-op Outreach requires authentication. Sign in through the member portal to continue.
      </p>
      <Link
        href={portalUrl}
        className="mt-8 rounded-lg bg-prfc-red px-8 py-3 text-lg font-medium text-white hover:bg-prfc-red/90"
      >
        Sign in with Member Portal
      </Link>
      {showDevLogin && (
        <div className="mt-6 flex flex-col items-center gap-2 text-sm text-muted-foreground">
          <span>Local dev only</span>
          <div className="flex gap-3">
            {/* Plain <a> so Next doesn't prefetch the route, which would set the cookie. */}
            <a href="/api/dev/login?as=admin" className="rounded-md border px-4 py-2 hover:bg-muted">
              Sign in as admin
            </a>
            <a href="/api/dev/login?as=member" className="rounded-md border px-4 py-2 hover:bg-muted">
              Sign in as member
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
