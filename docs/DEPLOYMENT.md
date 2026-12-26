# Deployment

Takes about 30 minutes. It uses free plans only: GitHub, Cloudflare Workers and the existing jayantgoswami.com zone. Ring Rosie needs no secrets, database or paid service.

| Part | What happens |
|---|---|
| 1 to 3 | The code goes to GitHub |
| 4 to 5 | Cloudflare builds it and gives it an address |
| 6 to 7 | Checks and branch protection |
| 8 | The portfolio links to it |

## 1. Create the GitHub repository

1. On GitHub, choose **New repository**. Name: `ring-rosie`.
2. Turn on **Add a README**. Choose no .gitignore and no licence; the project has both.
3. Choose public or private. Public lets reviewers read the code.
4. Open **Settings → General → Default branch** and rename `main` to `ring-rosie-main`.

## 2. Connect this folder to it

1. In GitHub Desktop, choose **File → Clone repository** and clone `ring-rosie` into a temporary folder.
2. In Finder, press **Cmd + Shift + .** to show hidden files.
3. Copy the `.git` folder from the temporary folder into this project folder.
4. In GitHub Desktop, remove the temporary clone. Then choose **File → Add local repository** and pick this project folder.

The README shows as changed. That is expected: this project's README replaces GitHub's.

## 3. Commit and push

1. Check the list of changes. `.github`, `public`, `src`, `scripts`, `tests` and `docs` should be there. `node_modules` and `src/generated` should not.
2. Commit with the version as the message, such as `Ring Rosie 0.4.0`, then **Push origin**.
3. On GitHub, open **Actions**. The **CI** run should pass. **Production smoke test** waits up to 15 minutes for the site and fails if Cloudflare is not connected by then. You rerun it in step 6.

## 4. Connect Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages → Create application** and connect the GitHub repository `ring-rosie`. If it is not listed, give the Cloudflare GitHub app access to it.
2. Enter these values:

| Field | Value |
|---|---|
| Project name | `ring-rosie` |
| Production branch | `ring-rosie-main` |
| Build command | `npm run build` |
| Deploy command | `npm run deploy` |
| Variables and secrets | none |

3. Choose **Deploy** and wait for the build to finish.

Every later push to `ring-rosie-main` deploys by itself. Cloudflare does not wait for CI, so check CI on a branch first when a change is risky.

## 5. Confirm the address

`wrangler.jsonc` asks for `ring-rosie.apps.jayantgoswami.com`, and Cloudflare creates the DNS record and certificate.

1. Open the Worker, then **Settings → Domains & Routes**. The address should be listed. The certificate can take a few minutes.
2. Open https://ring-rosie.apps.jayantgoswami.com/api/health. It should show `"status":"ok"`, the version in `package.json` and the commit you pushed.

| If | Then |
|---|---|
| The address is not listed | Add it under **Domains & Routes → Add → Custom domain** |
| The deploy says a DNS record already exists | Remove the old `ring-rosie.apps` record, then deploy again |
| The build fails on the Worker name | The project name must be exactly `ring-rosie` |
| The commit shows `local` | Push a commit instead of deploying from the dashboard |

## 6. Check the live site

1. On GitHub, open **Actions → Production smoke test → Run workflow**. It must pass. If your workers.dev address differs from the one in `.github/workflows/smoke.yml`, set the repository variable `SMOKE_BASE_URL`.
2. On your phone, open the site, choose **Talk to Rosie** and allow the microphone.
3. Say two or three requests, then "that's everything", then "yes". Open the text, reply "no milk", then "yes".
4. Repeat once in Safari and once in Chrome, and once over a VPN to check that bot protection does not block visitors.

You can also run the live checks from this folder:

```bash
bash scripts/smoke.sh https://ring-rosie.apps.jayantgoswami.com
```

## 7. Protect and tag

1. **Settings → Rules → Rulesets → New branch ruleset** for `ring-rosie-main`: restrict deletions and block force pushes. On a free GitHub account, rulesets apply only to public repositories. Leave required signed commits and status checks off, because releases are pushed from GitHub Desktop.
2. **Settings → Code security**: turn on Dependabot alerts and secret scanning where offered.
3. In GitHub Desktop, open **History**, right-click the release commit, choose **Create tag**, enter the version, such as `v0.4.0`, and push.

## 8. Show it on jayantgoswami.com

The portfolio repository holds the Demos card, preview image, register row and tests, from portfolio 2.3.0. Its `docs/PROTOTYPES.md` is the contract. Release Ring Rosie first and check it is healthy, then release the portfolio.

## Later releases

Update the version in `package.json` and the documents, commit, push, wait for both workflows, then tag. To undo a release, see [ROLLBACK.md](ROLLBACK.md).
