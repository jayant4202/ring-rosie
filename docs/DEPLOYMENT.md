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
2. Commit with the message `Ring Rosie 0.3.0`, then **Push origin**.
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
2. Open https://ring-rosie.apps.jayantgoswami.com/api/health. It should show `"status":"ok"`, `"version":"0.3.0"` and the commit you pushed.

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
3. In GitHub Desktop, open **History**, right-click the release commit, choose **Create tag**, enter `v0.3.0` and push.

## 8. Show it on jayantgoswami.com

Do this only after step 6 passes. It is a separate release of the portfolio repository.

1. Copy `docs/portfolio/ring-rosie-preview.webp` to the portfolio's `public/assets/img/`.
2. In `public/demos.html`, paste this as the first section, above the Lending Atlas one:

```html
<section aria-labelledby="rr-h">
  <article class="demo-card">
    <div>
      <h2 id="rr-h" class="demo-title">Ring Rosie: an AI agent that runs errands for an older parent</h2>
    </div>
    <div class="demo-body">
      <div class="demo-media">
        <a class="demo-shot" href="https://ring-rosie.apps.jayantgoswami.com/" target="_blank" rel="noopener noreferrer" aria-label="Open Ring Rosie (opens in a new tab)"><img data-load src="/assets/img/ring-rosie-preview.webp" width="1280" height="720" alt="Ring Rosie: a text conversation where the family changes an order and approves it" loading="lazy" decoding="async"></a>
        <div class="demo-links">
          <a class="btn btn-primary" href="https://ring-rosie.apps.jayantgoswami.com/" target="_blank" rel="noopener noreferrer">Try it live ↗</a>
        </div>
      </div>
      <dl class="psi">
        <div><dt>Problem</dt><dd>Everyday errands for an older parent fall to the family, and scam calls put the parent's money at risk. Most older people have never used a chatbot.</dd></div>
        <div><dt>Solution</dt><dd>The parent phones Rosie, or the family talks to her in the app. She collects the requests, reads them back and texts the family for approval. This prototype uses sample people and orders and fixed language rules, not a live AI model.</dd></div>
        <div><dt>Impact</dt><dd>Designed so a family sees one errand handled before it is asked to pay. Not yet tested with real families.</dd></div>
      </dl>
    </div>
  </article>
</section>
```

3. In `docs/PROTOTYPES.md`, add this row to the top of the register, with the real date and portfolio version:

```markdown
| **Ring Rosie**: an AI agent that runs errands for an older parent while the family approves the spending by text; a prototype with sample data and no AI model | [ring-rosie.apps.jayantgoswami.com](https://ring-rosie.apps.jayantgoswami.com/) | 0.3.0 (DATE), linked since portfolio VERSION | [jayant4202/ring-rosie](https://github.com/jayant4202/ring-rosie) | Demos | Live suite: up, secure headers, no cookie (probed through its `workers.dev` address); its own smoke workflow checks the deployed commit daily |
```
4. If you link the source code, add `https://github\.com/jayant4202/ring-rosie` to `ALLOWED_EXTERNAL` in `build.sh`. The card above does not link it.
5. Tests: `tests/e2e/prototypes.spec.js` expects every prototype on the home page, on the demos page and with a case study. Ring Rosie has only a demos card, so add a separate test for it: the card is there, and its links open the right address in a safe new tab.
6. Record the change in the portfolio's CHANGELOG, `docs/ROADMAP.md` and VERSION-HISTORY, with a rollback note: removing the card does not take Ring Rosie offline.
7. Push, then open the card from the live site.

## Later releases

Update the version in `package.json` and the documents, commit, push, wait for both workflows, then tag. To undo a release, see [ROLLBACK.md](ROLLBACK.md).
