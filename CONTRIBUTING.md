# Git Collaboration Rules

## Branch Strategy

- Do not develop directly on `main`.
- Do not push feature changes directly to `main`.
- All code changes must be created in a dedicated branch and merged back through a Pull Request.
- Branch names should use a clear prefix, for example: `feat/`, `fix/`, `refactor/`, `docs/`, `codex/`.

Recommended examples:

```bash
git checkout main
git pull origin main
git checkout -b codex/start-work
```

## Required Workflow

1. Sync the latest `main` before starting work.
2. Create a new branch for the current task.
3. Complete local development and self-checks on that branch.
4. Run the relevant verification steps before committing.
5. Commit with a clear message.
6. Push the branch to GitHub.
7. Open a Pull Request from the feature branch into `main`.
8. Merge into `main` only after the change has been reviewed and confirmed to be safe.

## Local Verification Before Push

Before pushing a branch, check the following:

- `git status` only contains the files intended for this task.
- The app starts or builds successfully.
- Core paths affected by the change have been manually checked.
- Temporary files, secrets, and unrelated edits are not included.

Recommended commands:

```bash
npm install
npm run dev
npm run build
git status
```

## Commit And Push Rules

- Use focused commits with clear messages.
- Do not mix unrelated changes in one commit.
- Do not use `git push --force` on shared branches unless the team has explicitly agreed.
- Do not rewrite `main` history.

Recommended flow:

```bash
git add .
git commit -m "feat: describe the change"
git push origin codex/start-work
```

## Pull Request Rules

- Target branch must be `main`.
- PR description should explain what changed, why it changed, and how it was tested.
- If the change affects UI, attach screenshots or a short demo when possible.
- If the change affects deployment, config, or data, call out the impact clearly.

## Main Branch Safety Rules

`main` is the protected integration branch and should remain stable.

The team rule for this repository is:

- No direct feature development on `main`
- No direct push of feature code to `main`
- No merge to `main` until the branch has been checked and judged safe

## Recommended GitHub Protection

To reduce risk further, the repository owner or admin should enable GitHub branch protection for `main` and require:

- Pull requests before merge
- At least one review before merge
- Block force pushes
- Block branch deletion

These settings are the safest way to prevent accidental direct updates to `main`.
