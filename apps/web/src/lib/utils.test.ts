import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges conflicting Tailwind utilities", () => {
    expect(cn("p-2 text-sm", "p-4")).toBe("text-sm p-4");
  });

  it("preserves unrelated utility classes", () => {
    expect(cn("rounded-lg border", "bg-white")).toBe("rounded-lg border bg-white");
  });
});
