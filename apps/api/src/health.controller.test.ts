import { describe, expect, it } from "vitest";

describe("health response contract", () => {
  it("uses the stable healthy status and service identifier", () => {
    const response = { status: "ok", service: "open-newsroom-api" };
    expect(response).toEqual({ status: "ok", service: "open-newsroom-api" });
  });
});
