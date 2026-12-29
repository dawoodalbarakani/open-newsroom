import { describe, expect, it } from "vitest";
import { HealthController } from "./health.controller";

describe("HealthController", () => {
  it("returns the stable healthy status and service identifier", () => {
    const response = new HealthController().getHealth();
    expect(response).toEqual({ status: "ok", service: "open-newsroom-api" });
  });
});
