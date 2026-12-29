import { describe, expect, it } from "vitest";
import { availableArticleWorkflowActions, type WorkflowRole } from "./article-workflow-utils";

describe("availableArticleWorkflowActions", () => {
  it("allows authors to submit only their own drafts", () => {
    expect(availableArticleWorkflowActions("draft", "author", "user-1", "user-1")).toEqual(["submit-review"]);
    expect(availableArticleWorkflowActions("draft", "author", "user-1", "user-2")).toEqual([]);
  });

  it("allows editors and administrators to submit drafts", () => {
    for (const role of ["owner", "admin", "editor"] as WorkflowRole[]) {
      expect(availableArticleWorkflowActions("draft", role, "user-1", "user-2")).toEqual(["submit-review"]);
    }
  });

  it("restricts review decisions to editorial roles", () => {
    for (const role of ["owner", "admin", "editor"] as WorkflowRole[]) {
      expect(availableArticleWorkflowActions("in_review", role, "user-1", "user-2")).toEqual(["approve", "request-changes"]);
    }
    expect(availableArticleWorkflowActions("in_review", "author", "user-1", "user-1")).toEqual([]);
    expect(availableArticleWorkflowActions("in_review", "viewer", "user-1", "user-1")).toEqual([]);
  });

  it("allows editorial roles to publish approved articles", () => {
    for (const role of ["owner", "admin", "editor"] as WorkflowRole[]) {
      expect(availableArticleWorkflowActions("approved", role, "user-1", "user-2")).toEqual(["publish"]);
    }
  });

  it("restricts archiving to owners and admins", () => {
    expect(availableArticleWorkflowActions("published", "owner", "user-1", "user-2")).toEqual(["archive"]);
    expect(availableArticleWorkflowActions("published", "admin", "user-1", "user-2")).toEqual(["archive"]);
    expect(availableArticleWorkflowActions("published", "editor", "user-1", "user-2")).toEqual([]);
  });

  it("does not expose actions for terminal or unsupported states", () => {
    expect(availableArticleWorkflowActions("archived", "owner", "user-1", "user-2")).toEqual([]);
    expect(availableArticleWorkflowActions("scheduled", "admin", "user-1", "user-2")).toEqual([]);
  });
});
