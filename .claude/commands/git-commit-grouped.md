# Git Commit Grouped by Functionality

Analyze all current git changes (both staged and unstaged) and intelligently group them by functionality or purpose. Then create separate, well-organized commits for each logical group.

## Process

1. **Analyze Changes**: Run `git status` and `git diff` to see all modified, added, and deleted files

2. **Group by Functionality**: Examine the changes and group them into logical categories such as:
   - UI/Component changes
   - Configuration updates
   - New features
   - Bug fixes
   - Styling/CSS changes
   - Documentation
   - Dependencies/package updates
   - Test files
   - Build/tooling configuration
   - API/backend changes
   - Database/schema changes
   - Refactoring

3. **Create Commits**: For each group:
   - Stage only the files belonging to that group using `git add <files>`
   - Create a descriptive commit message following this format:
     ```
     <type>: <concise description>

     <optional detailed explanation>

     🤖 Generated with [Claude Code](https://claude.com/claude-code)

     Co-Authored-By: Claude <noreply@anthropic.com>
     ```
   - Use appropriate commit types: feat, fix, docs, style, refactor, test, chore, build, ci, perf
   - Verify the commit was successful with `git log -1 --oneline`

4. **Summary**: After all commits are created, show a summary of what was committed

## Important Notes

- If changes span multiple functionalities in a single file, use your judgment to place it in the most relevant group
- Ensure commit messages are clear and follow conventional commit format
- Never commit sensitive files (.env, credentials, secrets)
- If all changes belong to a single functionality, create one comprehensive commit
- Always verify no files are left unstaged after the process
