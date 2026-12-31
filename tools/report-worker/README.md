# The report relay

Readers should be able to report a mistake without a GitHub account. This small Cloudflare Worker takes a report from the site, checks it, and opens an issue labelled `report` in your repository. The workflow in `.github/workflows/report-to-pr.yml` then opens a pull request that flags the item.

You can skip this at first. While `reportUrl` in `hub.config.json` is empty, the Report button opens an email to your `contact` address instead.

## Set it up

1. On GitHub, create a fine-grained personal access token. Give it access to this one repository, with **Issues: Read and write** and nothing else. Note its expiry date in your handover notes, because reports stop arriving when it lapses.
2. Edit `wrangler.toml`: set `REPO`, `COURSES` and `ALLOWED_ORIGINS`.
3. In this folder, run each of these:

   ```
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler deploy
   ```

4. Copy the address it prints into `reportUrl` in `hub.config.json`, rebuild, and publish.
5. In the repository, open Settings > Actions > General and tick **Allow GitHub Actions to create and approve pull requests**.
6. Send yourself a test report, check that an issue and a pull request appear, then close both.

## What it refuses

Unknown sites, courses and reasons; notes shorter than 3 or longer than 2,000 characters; more than five reports a minute from one address; and anything that fills a hidden field people never see. If spam still gets through, add Cloudflare Turnstile.

Reports become issues. If your repository is public, so are they. They carry no name, but the reader's text is posted as written, and the dialog says so.
