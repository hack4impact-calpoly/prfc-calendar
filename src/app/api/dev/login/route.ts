import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, generateToken } from "@/lib/dal";
import { isDevLoginEnabled } from "@/lib/dev-login";

// Mints a session for a mock member. See isDevLoginEnabled for when it's on.

const DEV_USERS = {
  admin: { ownerid: 100001, isAdmin: true },
  member: { ownerid: 100003, isAdmin: false },
} as const;

export function GET(req: NextRequest) {
  if (!isDevLoginEnabled()) {
    return new NextResponse(null, { status: 404 });
  }

  const as = req.nextUrl.searchParams.get("as") ?? "admin";
  if (as !== "admin" && as !== "member") {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Use ?as=admin or ?as=member" } },
      { status: 400 },
    );
  }

  const user = DEV_USERS[as];
  const response = NextResponse.redirect(new URL("/home", req.url), 303);
  response.cookies.set(AUTH_COOKIE, generateToken(user.ownerid, user.isAdmin), {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 3600,
    path: "/",
  });
  return response;
}
