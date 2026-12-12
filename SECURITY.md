# Security

## Security review (December 2026)

Before featuring this project in my portfolio, I reviewed it as an attacker would. I found real problems, fixed them and documented them here, because finding and fixing your own mistakes is part of the job.

| What I found | Risk | What I did |
| --- | --- | --- |
| A local database backup and sample documents had been committed early in the project. They were later deleted, but stayed in the Git history. | Exposure of personal data | Removed the files from the entire history with `git filter-repo`, recreated the GitHub repository and rotated every credential involved |
| Most API routes did not enforce authentication, including the uploaded files. | Anyone with the URL could read or change data | Authentication applied by default to every route except `POST /api/login`, including `/uploads`. Checked with automated requests that all protected routes return `401` without a token |
| Hard-coded secrets: the storage RPC secret in `garage.toml` and a password in a test file. | Credential leakage | Moved secrets to environment variables, documented them in `.env.example`, rotated them and removed the old values from history |
| The local database accepted connections without a password and its port was open to the network. | Unauthorized database access | Removed `trust` authentication and bound database and storage ports to `localhost` |
| The auth middleware logged cookies and JWT tokens. | Token leakage through logs | Removed all token logging |

### What I changed in my process

- "Deleted" is not "removed" in Git: backups, dumps and uploads are now blocked in `.gitignore`, and I review `git status` before every commit.
- Authentication is deny-by-default: new routes are protected unless explicitly made public.
- Secrets live only in environment variables. Next step: secret scanning with `gitleaks` as a pre-commit hook and GitHub secret scanning.

## Reporting a vulnerability

If you find a security issue, please email **victorreislima186@gmail.com** instead of opening a public issue.
