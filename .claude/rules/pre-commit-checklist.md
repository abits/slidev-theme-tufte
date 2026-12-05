# Pre-commit checklist

Before creating a commit, verify (or acknowledge in the PR why any item is skipped):

- [ ] Tests pass locally (`npm test`).
- [ ] The example deck still builds (`npm run build`) when a layout, component, style or setup file changed.
- [ ] Prose passes `make lint-md`.
- [ ] No commented-out code, debug prints, or `TODO(remove)` markers.
- [ ] No credentials, tokens, or `.env` files in the diff.
- [ ] README / docs updated if the change is user-visible; screenshots refreshed (`npm run screenshot`) if the look changed.
