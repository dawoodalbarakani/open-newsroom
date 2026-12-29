# Contributing

Thanks for helping improve Open Newsroom.

## Development

1. Use Node.js 22+ and pnpm 10+.
2. Copy `.env.example` to `.env`.
3. Run `pnpm install`.
4. Run `pnpm dev`.
5. Before opening a pull request, run `pnpm typecheck` and `pnpm test`.

## Pull requests

- Keep changes focused and explain the user-visible behavior.
- Add tests for behavior changes and security boundaries.
- Update docs when commands, configuration, APIs, or workflows change.
- Do not commit secrets, production data, or generated build output.

## Commit messages

Use Conventional Commits, for example `feat(editor): add image block` or `fix(auth): enforce organization scope`.
