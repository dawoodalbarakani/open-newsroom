import { describe, expect, it } from "vitest";
import { isValidInvitationEmail } from "./member-validation";

describe("isValidInvitationEmail", () => {
  it("accepts a standard email address", () => {
    expect(isValidInvitationEmail("editor@example.com")).toBe(true);
  });

  it("accepts surrounding whitespace after normalization", () => {
    expect(isValidInvitationEmail("  editor@example.com  ")).toBe(true);
  });

  it("rejects missing local or domain parts", () => {
    expect(isValidInvitationEmail("@example.com")).toBe(false);
    expect(isValidInvitationEmail("editor@")).toBe(false);
  });

  it("rejects whitespace and malformed addresses", () => {
    expect(isValidInvitationEmail("editor name@example.com")).toBe(false);
    expect(isValidInvitationEmail("editor@example")).toBe(false);
    expect(isValidInvitationEmail("")).toBe(false);
  });
});
