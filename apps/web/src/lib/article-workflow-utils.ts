import type { ArticleStatus } from "./article-list-utils";

export type WorkflowRole = "owner" | "admin" | "editor" | "author" | "viewer";
export type ArticleWorkflowAction = "submit-review" | "approve" | "request-changes" | "publish" | "archive";

export function availableArticleWorkflowActions(
  status: ArticleStatus,
  role: WorkflowRole,
  userId: string,
  authorId: string,
): ArticleWorkflowAction[] {
  const isEditorial = role === "owner" || role === "admin" || role === "editor";
  switch (status) {
    case "draft":
      return isEditorial || (role === "author" && authorId === userId) ? ["submit-review"] : [];
    case "in_review":
      return isEditorial ? ["approve", "request-changes"] : [];
    case "approved":
      return isEditorial ? ["publish"] : [];
    case "published":
      return role === "owner" || role === "admin" ? ["archive"] : [];
    default:
      return [];
  }
}
