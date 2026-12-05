# Pre-commit checklist

Before creating a commit, verify (or acknowledge in the PR why any item is skipped):

- [ ] `make check` passes: tests (`make test`), prose lint (`make lint-md`) and the example build (`make build`).
- [ ] No commented-out code, debug prints, or `TODO(remove)` markers.
- [ ] No credentials, tokens, or `.env` files in the diff.
- [ ] README / docs updated if the change is user-visible; screenshots refreshed (`make screenshot`) if the look changed.
