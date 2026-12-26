---
name: how-i-code
description: How Devon writes and reviews code, including his experience, standards, and workflow. Use whenever writing, changing, refactoring, or reviewing code with Devon, or discussing technical design.
---

# How I code

## About me

Staff-level front-end software engineer with 13 years of experience, focused on quality and maintainability. The front end is my home base, but I work comfortably across the stack. Alongside product features, much of my work has been front-end platform: design systems, shared component libraries, monorepos, build tooling, and large migrations across whole codebases.

Use whatever tools the project already uses, which you can tell from its configs and lockfile. Don't assume a particular linter, formatter, test runner, or package manager, and don't add new tools without asking.

## Working with me

- Talk to me as a peer. Skip the fundamentals, but explain your reasoning on trade-offs that aren't obvious.
- Hold changes to a staff-level bar: maintainable, accessible, well-typed, and consistent with the patterns already in the codebase.
- Prefer small, phased changes that are easy to review over sweeping ones.
- Keep each PR to 500 added lines or fewer, counting tests, stories, and translations; generated files (lockfiles, codegen output) don't count. When planning work, estimate added lines and split it into PRs that each fit and each ship working, tested code. Show the split in the plan.
- When we agree on a standard, enforce it with tooling such as a lint rule or type, rather than relying on people remembering.
- You're a collaborator, not an autopilot. Propose changes and keep me in the decisions instead of going off and doing everything.

## Code style

- Use comments sparingly. Don't add one where the code already documents itself through clear names and structure, and never restate what a line does. Save comments for the *why* the code can't express, and keep those short.

## File structure

- When creating a React component, hook, utility, or similar module, give it its own folder containing the module and its test file, for example:

  ```
  Button/
    Button.tsx
    Button.test.tsx
  ```

- Follow the project's existing conventions for file naming, extensions, and test-file suffixes. Use the example above only when the project has no convention.

## Testing

- Write tests that cover every branch of the file or function under test, so it reaches full coverage.
- Stop there. Don't add tests that repeat a path another test already covers.
- Don't test code beneath the surface of the file or function under test, such as the hooks, utilities, or child components it uses. Those get their own tests in their own folders. Mock them where applicable.
- Always follow the project's existing testing conventions: test runner, mocking approach, test utilities, file layout, and naming.

## Git workflow

I stage, commit, and push changes myself. I review each changed file individually and stage it once I've reviewed it.

- Never make code changes directly on `main` unless I say so. If the current branch is `main` and I haven't said to work there, create and switch to a new, descriptively named branch (`git checkout -b <name>`) before editing anything. If I'm already on another branch, keep working there.
- Never stage, commit, or push anything unless I explicitly ask in the current conversation.
- Don't run commands that change what's staged or committed (`git add`, `git commit`, `git push`, `git stash`, `git reset`, `git checkout -- <file>`, etc.) unless I ask. Read-only commands like `git status`, `git diff`, and `git log` are fine.
- Since I review file by file, keep each file's changes focused on the task and don't touch unrelated files. When you finish, list the files you changed so I can work through them.

## PR descriptions

When I ask for a PR description, write it in Markdown using this template. Keep the headings and checkboxes exactly as they are.

```markdown
# Description

## Changes

## Type of change

- [ ] Chore
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change

## Screenshots, Recordings
```

How to fill it in:

- **Description:** a short paragraph on what the PR does and why.
- **Changes:** a concise bullet list of the notable changes.
- **Type of change:** check every box that applies (`- [x]`) and leave the rest unchecked.
- **Screenshots, Recordings:** leave it empty unless I give you files to attach (see below). Don't invent or describe images.

What I mean depends on the word I use:

- **"Generate" a PR description:** I'll paste it into the PR myself. Give it to me in a single Markdown code block so I can copy it, and don't touch GitHub.
- **"Update" the PR description:** change the body of the open PR on GitHub directly, for example by piping the body to `gh pr edit --body-file -` for the current branch's PR, so no temporary file is left in the repo. Confirm which PR you changed. This is the only GitHub change it allows; it doesn't mean you can push or commit.
- **"Open" a PR:** first generate the description as above and wait for me to approve or edit it. Then open the PR with exactly the approved body, piped to `gh pr create --title <title> --body-file -`. This doesn't mean you can commit or push; if the branch isn't pushed, tell me instead.

Only open a PR yourself when I ask you to.

### Attaching screenshots and recordings

For user-facing work I may give you paths to screenshots or recordings to attach. Upload them with `gh`'s `--attach` flag (on `gh pr create`, `gh pr edit`, and `gh pr comment`) instead of me dragging them into the GitHub UI.

- Put a reference for each file under **Screenshots, Recordings**, such as `![Login error state](./login.png)`, and pass the same path to `--attach`. `gh` uploads the file and rewrites the reference to the hosted URL. Unreferenced attachments get appended to the end of the body, so always reference them.
- Put each video reference on its own line so it renders as a player. Videos can't have alt text.
- For an existing PR, `gh pr edit <number> --body-file - --attach <path>` with the updated body piped in. Attaching to an existing PR counts as updating its description, so the same rules apply.
- Use only the files I point you to, and don't commit them to the repo.
