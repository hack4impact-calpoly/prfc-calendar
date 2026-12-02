import { NextRequest } from "next/server";
import { GET } from "@/app/api/dev/login/route";
import { AUTH_COOKIE, validateToken, getSecret } from "@/lib/dal";

const env = process.env as Record<string, string | undefined>;
const original = { NODE_ENV: env.NODE_ENV, USE_MOCK_MEMBER_API: env.USE_MOCK_MEMBER_API };

function request(query = "") {
  return new NextRequest(`http://localhost:3000/api/dev/login${query}`);
}

describe("GET /api/dev/login", () => {
  beforeEach(() => {
    env.NODE_ENV = "development";
    env.USE_MOCK_MEMBER_API = "true";
  });

  afterEach(() => {
    env.NODE_ENV = original.NODE_ENV;
    env.USE_MOCK_MEMBER_API = original.USE_MOCK_MEMBER_API;
  });

  it("returns 404 in production", () => {
    env.NODE_ENV = "production";
    const res = GET(request("?as=admin"));
    expect(res.status).toBe(404);
    expect(res.cookies.get(AUTH_COOKIE)).toBeUndefined();
  });

  it("returns 404 when the real member API is in use", () => {
    env.USE_MOCK_MEMBER_API = "false";
    const res = GET(request("?as=admin"));
    expect(res.status).toBe(404);
    expect(res.cookies.get(AUTH_COOKIE)).toBeUndefined();
  });

  it("signs in as the mock admin and redirects home", () => {
    const res = GET(request("?as=admin"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost:3000/home");
    const session = validateToken(res.cookies.get(AUTH_COOKIE)!.value, getSecret());
    expect(session).toMatchObject({ ownerid: 100001, isAdmin: true });
  });

  it("signs in as a regular member", () => {
    const res = GET(request("?as=member"));
    const session = validateToken(res.cookies.get(AUTH_COOKIE)!.value, getSecret());
    expect(session).toMatchObject({ ownerid: 100003, isAdmin: false });
  });

  it("rejects unknown roles", () => {
    const res = GET(request("?as=root"));
    expect(res.status).toBe(400);
  });
});
