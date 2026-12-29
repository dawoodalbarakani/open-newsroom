import { describe, expect, it } from "vitest";
import { getAccessToken } from "./auth.guard";

describe("getAccessToken", () => {
  it("prefers an explicit bearer token", () => {
    expect(getAccessToken({
      headers: { authorization: "Bearer header-token", cookie: "on_access=cookie-token" },
    } as never)).toBe("header-token");
  });

  it("reads the HttpOnly session cookie when no bearer token is supplied", () => {
    expect(getAccessToken({
      headers: { cookie: "theme=dark; on_access=cookie-token" },
    } as never)).toBe("cookie-token");
  });

  it("does not accept a malformed or empty cookie value", () => {
    expect(getAccessToken({ headers: { cookie: "on_access=" } } as never)).toBeUndefined();
    expect(getAccessToken({ headers: { cookie: "on_access=%E0%A4%A" } } as never)).toBeUndefined();
  });
});
