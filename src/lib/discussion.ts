export const REPORT_REASONS = [
  "Spam",
  "Harassment or hate",
  "Copyright concern",
  "Privacy concern",
  "Other",
] as const;

export const COMMENT_LIMIT = 2000;

export function validComment(body: string) {
  return body.trim().length > 0 && body.trim().length <= COMMENT_LIMIT;
}

// Iterative traversal handles legacy or missing parents safely, limits visual indentation,
// and visits each comment only once even if legacy data contains cycles.
export function orderDiscussion<T extends { id: string; parent_id: string | null }>(comments: T[]) {
  const known = new Set(comments.map((comment) => comment.id));
  const children = new Map<string | null, T[]>();
  for (const comment of comments) {
    const parent =
      comment.parent_id && known.has(comment.parent_id) && comment.parent_id !== comment.id
        ? comment.parent_id
        : null;
    const group = children.get(parent) ?? [];
    group.push(comment);
    children.set(parent, group);
  }
  const seen = new Set<string>();
  const result: { comment: T; depth: number }[] = [];
  function visit(root: T, depth: number) {
    const stack = [{ comment: root, depth }];
    while (stack.length) {
      const item = stack.pop()!;
      if (seen.has(item.comment.id)) continue;
      seen.add(item.comment.id);
      result.push(item);
      const replies = children.get(item.comment.id) ?? [];
      for (let i = replies.length - 1; i >= 0; i--) {
        const reply = replies[i];
        if (reply) stack.push({ comment: reply, depth: Math.min(item.depth + 1, 2) });
      }
    }
  }
  for (const root of children.get(null) ?? []) visit(root, 0);
  for (const comment of comments) if (!seen.has(comment.id)) visit(comment, 0);
  return result;
}
