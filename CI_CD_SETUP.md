# ChheaCoder CI/CD: GitHub Actions → AWS Ubuntu

This guide is for `chheacoder.pro` on `32.236.38.89`. Run server commands as
`ubuntu` unless a block explicitly uses another user. Run Windows commands in
PowerShell. Follow the numbered steps in order; do not paste the entire guide
into one terminal.

## What has been implemented

The PNC guide's build/upload/release pattern is adapted for this application's
Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Telegram, Nodemailer and
SQLite. GitHub builds a **Node standalone server**, including public assets. Nginx
continues to terminate HTTPS and proxies requests to PM2. Static `out/` hosting
would break the contact APIs.

Pull requests run lint, contact tests, type generation, type checking, a build,
and a packaged-server smoke test. Successful pushes to `master` also deploy.
Manual deployment is available through Actions → Run workflow on `master`.
No Telegram or SMTP credentials are needed in GitHub builds; tests mock delivery.

| Item | Location / value |
| --- | --- |
| Existing clone and old PM2 process | `/var/www/html/chhea-coder`, `ubuntu` / `chhea-coder`, port 3000 |
| New deployment root | `/var/www/html/chheacoder` (a separate directory) |
| Releases | `releases/<commit>-<run-id>-<attempt>` |
| Active release | `current` symlink |
| Private configuration | `shared/.env.production` |
| Persistent conversations | `shared/contact.sqlite` |
| New service | `chhea-deploy` / `chheacoder-web`, **127.0.0.1:3001** |
| CI and production runtime | **Linux x64, Node 22.13+ within Node 22** |

The deployment user has no sudo rights. Each release links the shared env file;
deployments do not replace it or the database. One Node process owns SQLite. The
PM2 configuration preserves the IPv4 settings that fixed Telegram timeouts.
Activation verifies the expected release ID, English/Khmer homepages, sitemap
and robots; a failed activation attempts to restore the previous release.
This is a restart deployment with a short interruption, not zero downtime.

## 1. Verify the existing server

```bash
cd /var/www/html/chhea-coder
node --version
node -p 'process.platform + " " + process.arch'
command -v node
command -v pm2
pm2 status
sudo nginx -t
sudo ss -ltnp | grep -E ':3000|:3001'
```

The release requires `linux x64`, Node 22.13 or later **in the 22.x series**, and
port 3001 unused. Stop here if the server is ARM64: it needs a matching ARM64 CI
build and packaging check, not an x64 artifact. If another application uses
3001, choose another free port consistently in the ecosystem, activation script,
guide and Nginx before proceeding.

Node and PM2 must be available system-wide, not only inside ubuntu's NVM shell.
If your current server already has system-wide Node 22 and PM2, keep them. If it
needs installation, use the Node 22 setup instructions in `DEPLOYMENT.md`, then
recheck versions. Install the SQLite CLI for the one-time migration and backups:

```bash
sudo apt update
sudo apt install -y sqlite3
```

Keep the existing DNS records, TLS certificate, Nginx config and old clone. Use an
AWS Elastic IP if the domain must remain stable across instance stop/start.

## 2. Prepare the deployment account and shared configuration

Run once; if the user or directory already exists, inspect it before reusing it.

```bash
sudo adduser --disabled-password --gecos '' chhea-deploy
sudo install -d -m 755 -o chhea-deploy -g chhea-deploy /var/www/html/chheacoder
sudo install -d -m 700 -o chhea-deploy -g chhea-deploy /var/www/html/chheacoder/releases
sudo install -d -m 700 -o chhea-deploy -g chhea-deploy /var/www/html/chheacoder/shared
sudo install -d -m 700 -o chhea-deploy -g chhea-deploy /home/chhea-deploy/.ssh
sudo -iu chhea-deploy node --version
sudo -iu chhea-deploy pm2 --version
```

Copy your server's private production config **once**, without printing it:

```bash
sudo test ! -e /var/www/html/chheacoder/shared/.env.production && \
sudo install -m 600 -o chhea-deploy -g chhea-deploy \
  /var/www/html/chhea-coder/.env.production \
  /var/www/html/chheacoder/shared/.env.production
sudo -u chhea-deploy nano /var/www/html/chheacoder/shared/.env.production
```

Ensure these non-secret values are correct, while retaining your private Telegram
and SMTP values in that file:

```dotenv
NEXT_PUBLIC_SITE_URL=https://chheacoder.pro
CONTACT_SITE_ORIGIN=https://chheacoder.pro
CHAT_TRUST_PROXY=true
CHAT_DB_PATH=/var/www/html/chheacoder/shared/contact.sqlite
CHAT_ENABLED=true
EMAIL_ENABLED=true
```

Do not put `PORT`, `HOSTNAME`, `RELEASE_ID`, or `NODE_OPTIONS` in this file; PM2
owns the runtime settings. Do not copy `.env.local` into releases. Never put the
production env file in Git or Actions artifacts.

The bot token, Gmail app password and webhook secret previously pasted in chat
should be replaced. The PNC reference also contained a private SSH key: replace
that key for PNC and create a separate ChheaCoder key below. Store replacements
privately; do not paste them into chat.

## 3. Create a separate deployment SSH key

On **Windows**, choose a new filename (do not overwrite an existing key):

```powershell
ssh-keygen -t ed25519 -C "github-actions-chheacoder" -f "$env:USERPROFILE\.ssh\chheacoder_actions"
Get-Content "$env:USERPROFILE\.ssh\chheacoder_actions.pub"
```

For this automated key, leave the passphrase empty. Copy only the `.pub` output
to the server's authorized keys file:

```bash
sudo -u chhea-deploy nano /home/chhea-deploy/.ssh/authorized_keys
sudo chmod 600 /home/chhea-deploy/.ssh/authorized_keys
```

Enter one line, replacing the placeholder with the actual public key:

```text
restrict ssh-ed25519 YOUR_PUBLIC_KEY github-actions-chheacoder
```

`restrict` disables interactive PTY and forwarding; SSH commands and file uploads
remain available. Do not put the private key on the server or in this repository.

## 4. Verify the SSH host key and runner network access

On the server, get its **public host-key fingerprint**:

```bash
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

On Windows, connect with the new key, forcing that host-key type:

```powershell
ssh -o HostKeyAlgorithms=ssh-ed25519 -i "$env:USERPROFILE\.ssh\chheacoder_actions" chhea-deploy@32.236.38.89 "whoami"
```

Compare the prompt's fingerprint against the server output before accepting it.
Expected response: `chhea-deploy`. A verified known-hosts entry can be obtained
without any private key:

```bash
sudo awk '{print "32.236.38.89 " $1 " " $2}' /etc/ssh/ssh_host_ed25519_key.pub
```

Save that one line for `DEPLOY_KNOWN_HOSTS` below. Never bypass host-key checking.

**A successful connection from your laptop does not prove Actions can connect.**
AWS security groups and UFW must allow TCP 22 from the deployment runner's source
address. The PNC guide's “SSH: My IP only” will block standard GitHub runners.
Ports 3000 and 3001 should not be exposed publicly.

Choose your network arrangement before the first deployment:

- If you already have a reachable GitHub-hosted deployment arrangement for PNC,
  verify the same route/firewall policy permits this server. Leaving
  `DEPLOY_RUNNER` unset selects `ubuntu-24.04`; those runners do **not** have a
  single fixed public IP. Do not add your laptop's IP and expect this to work.
- For narrowly restricted SSH, use a GitHub larger runner with static egress if
  your account supports it, or a suitably isolated trusted deployment runner with
  a fixed IP. Allow that IP `/32` in the EC2 security group and, if enabled, UFW;
  keep your own administration IP allowed too. Put the runner's label in the
  repository variable `DEPLOY_RUNNER`. The runner must support Linux Bash,
  OpenSSH, tar and GitHub artifact download actions.

GitHub recommends against persistent self-hosted runners on public repositories.
For a private repository, a separate trusted Linux runner can be registered via
Settings → Actions → Runners → New self-hosted runner: follow GitHub's displayed
download/configuration commands, add a unique label such as `chhea-ssh-deploy`,
and install its service using the runner's `svc.sh` instructions. Do not put a
general-purpose runner on your production web server. Keep PR builds on the
GitHub-hosted runner defined in this workflow.

If SSH is currently restricted to your IP and you have no reachable runner, the
deployment job cannot succeed yet. Resolve that network prerequisite first;
opening SSH globally is a separate security choice, not a step this workflow
performs automatically. See [GitHub runner networking](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#ip-addresses).

## 5. Add GitHub environment secrets and variables

Open `chhouychhea012-KD/chhea-coder` → Settings → Environments → New environment
→ name it **production**. Restrict deployments to `master` if that environment
protection is available on your plan. Protect `master` and review workflow changes.

Add these **environment secrets**:

| Name | Value |
| --- | --- |
| `DEPLOY_HOST` | `32.236.38.89` |
| `DEPLOY_USER` | `chhea-deploy` |
| `DEPLOY_SSH_KEY` | Entire new private key, including BEGIN/END lines |
| `DEPLOY_KNOWN_HOSTS` | Verified host-key line from step 4 |

Read the private key locally only when copying into GitHub's secret field:

```powershell
notepad "$env:USERPROFILE\.ssh\chheacoder_actions"
```

Add **environment variable** `VERIFY_PUBLIC=false` for the initial migration.
Under Settings → Secrets and variables → Actions → Variables, add **repository
variable** `DEPLOY_RUNNER` if using a custom runner label from step 4. Do not add
it as a secret. Leave it unset only when the default hosted runner can reach SSH.

Telegram, SMTP, webhook and database values stay on the server. They are not
GitHub secrets for this workflow.

## 6. Commit and run the first pipeline

After reviewing the local changes, run on Windows:

```powershell
cd C:\Users\User\Desktop\chhea-coder
git status --short
git add .github/workflows/deploy-production.yml .gitattributes .gitignore next.config.ts eslint.config.mjs deploy/ecosystem.config.cjs scripts/package-release.mjs scripts/activate-release.sh scripts/verify-release.mjs src/app/api/health/route.ts CI_CD_SETUP.md DEPLOYMENT.md
git commit -m "Add production CI/CD for ChheaCoder"
git push origin master
```

If you work through a branch/PR, merge into `master` instead. Do not force push.
On GitHub open Actions → **Build and deploy ChheaCoder** and inspect both jobs.
If a failed deployment already created its release directory, choose **Re-run all
jobs**, not just the failed deploy job. Releases are immutable and a full rerun
creates a new ID; an existing release is never overwritten.
The first deployment starts the new service privately on port 3001. The existing
website continues using port 3000. No production database migration has happened
yet. Do not test the new service's contact forms before step 7.

On Ubuntu, after a green deployment:

```bash
sudo -iu chhea-deploy pm2 status
curl --fail http://127.0.0.1:3001/api/health
```

Expected: `chheacoder-web` online and JSON containing `status: ok` plus the release
ID from the Actions run. Keep `VERIFY_PUBLIC=false` until Nginx is switched.

## 7. Preserve existing conversations and switch Nginx

Use a short maintenance window. Do not trigger another deployment during this
step. First confirm the old app's actual database location and the active Nginx
site file. These examples assume the earlier setup's default paths:

```bash
cd /var/www/html/chhea-coder
grep '^CHAT_DB_PATH=' .env.production
sudo ls -l /etc/nginx/sites-enabled/
sudo grep -R -n 'proxy_pass' /etc/nginx/sites-enabled/
```

If `CHAT_DB_PATH` differs from `./.data/contact.sqlite`, use its actual resolved
path below. If `.env.local` or PM2 overrides it, use the effective application's
path. Do not guess or silently start a new empty inbox.

Stop both services before the final SQLite snapshot:

```bash
pm2 stop chhea-coder
sudo -iu chhea-deploy pm2 stop chheacoder-web
sudo test -f /var/www/html/chhea-coder/.data/contact.sqlite
```

Only continue if the last command succeeds. SQLite's backup API includes
committed WAL data; copying the main database file alone could lose messages.

```bash
sudo sqlite3 /var/www/html/chhea-coder/.data/contact.sqlite \
  ".backup '/var/www/html/chheacoder/shared/contact.sqlite'"
sudo chown chhea-deploy:chhea-deploy /var/www/html/chheacoder/shared/contact.sqlite
sudo chmod 600 /var/www/html/chheacoder/shared/contact.sqlite
sudo -u chhea-deploy sqlite3 /var/www/html/chheacoder/shared/contact.sqlite 'PRAGMA integrity_check;'
```

Expected: `ok`. If the site truly has never used chat/email storage, an absent
database can be intentional; confirm that before allowing the new app to create
one. Keep the old clone/database as a private backup, and do not repeat this
migration after the new inbox has begun receiving messages.

Start the new service again:

```bash
sudo -iu chhea-deploy pm2 startOrRestart /var/www/html/chheacoder/current/ecosystem.config.cjs --only chheacoder-web --update-env
curl --fail http://127.0.0.1:3001/api/health
```

Back up and edit the **actual** active Nginx site file (adjust this filename if
step 7 showed a different one):

```bash
sudo cp -a /etc/nginx/sites-available/chheacoder.pro /etc/nginx/sites-available/chheacoder.pro.before-cicd
sudo nano /etc/nginx/sites-available/chheacoder.pro
```

Change every proxy target for this site, including any separate `/_next/`
location, from `http://127.0.0.1:3000` to `http://127.0.0.1:3001`. Keep Certbot's
existing HTTPS and redirect blocks. Proxy **all** application/API/static requests
to the new server; do not leave an old `.next/static` alias or static `out/` root.
The application's proxy location should retain these settings:

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 60s;
}
```

`X-Forwarded-For $remote_addr` assumes Nginx is directly internet-facing, as in the
existing EC2 setup, and overwrites client-supplied forwarding headers. Configure
trusted real IP handling separately if you add CloudFront/another proxy later.

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo -iu chhea-deploy bash -c 'node --dns-result-order=ipv4first --no-network-family-autoselection /var/www/html/chheacoder/current/verify-release.mjs https://chheacoder.pro "$(cat /var/www/html/chheacoder/current/RELEASE_ID)"'
```

If verification fails before you accept any new messages, restore the backed-up
Nginx config, validate/reload it and `pm2 restart chhea-coder` as ubuntu while you
investigate. Once new conversations exist in shared storage, do not revert to an
outdated copy of the database.

After successful verification, set the GitHub **production environment variable**
`VERIFY_PUBLIC=true`. Subsequent releases will verify the public domain too and
attempt rollback if that check fails. Keep `/api/health` uncached by any proxy/CDN.

## 8. Enable startup and confirm the full contact flow

After the new public site and contact flow work, remove only the old service from
ubuntu's PM2 list and save the updated list. This leaves the old clone and database
on disk. Save the new service in its separate PM2 account:

```bash
pm2 delete chhea-coder
pm2 save --force
sudo -iu chhea-deploy pm2 save
sudo -iu chhea-deploy pm2 startup systemd -u chhea-deploy --hp /home/chhea-deploy
```

PM2 prints a `sudo ... pm2 startup ...` command. Run that exact command as ubuntu;
then verify:

```bash
sudo systemctl is-enabled pm2-chhea-deploy
sudo -iu chhea-deploy pm2 status
```

Open [the contact page](https://chheacoder.pro/contact), send one clearly marked
test enquiry, check the bot receives it, then use Telegram's **Reply** on that
exact enquiry. Return to the same browser and confirm your reply appears. Test
email separately if enabled. These manual tests send real messages; CI does not.
The existing webhook URL stays unchanged, so ordinary deployments do not require
registering it again. If you rotate the bot token/webhook secret, use the existing
Telegram setup script with the new server env and re-register it privately.

Do not run `telegram:listen` locally against the production bot; keep development
and production bots separate. Check the sitemap at
[chheacoder.pro/sitemap.xml](https://chheacoder.pro/sitemap.xml).

## 9. Normal updates, env changes and rollback

Normal update: commit → push/merge to `master` → Actions builds/tests → upload →
activation checks → PM2 save. Stop doing `git pull && npm ci && npm run build`
inside the old production clone after migration. There is no build on EC2.

To change runtime credentials, edit only the shared env file and restart:

```bash
sudo -u chhea-deploy nano /var/www/html/chheacoder/shared/.env.production
sudo -iu chhea-deploy pm2 startOrRestart /var/www/html/chheacoder/current/ecosystem.config.cjs --only chheacoder-web --update-env
sudo -iu chhea-deploy pm2 save
```

`NEXT_PUBLIC_*` changes also require updating the build configuration and creating
a new release because public values are embedded during the build.

For manual rollback, first stop/disable any in-flight deployment, list the
releases and select a known-good complete release ID:

```bash
sudo -u chhea-deploy ls -1 /var/www/html/chheacoder/releases
sudo -iu chhea-deploy
```

In that deployment-user shell, replace the placeholder before running:

```bash
release_id=PASTE_COMPLETE_PREVIOUS_RELEASE_ID
bash "/var/www/html/chheacoder/releases/$release_id/activate-release.sh" "$release_id" verify-public
exit
```

Rollback reuses shared secrets and conversations. It does not undo database schema
changes. Future schema migrations must remain compatible with the previous
application or have a separately tested database recovery plan. Retain off-server
database backups; a release directory is not a database backup.

All releases are deliberately retained. Monitor disk usage and manually remove
only old inactive releases after checking the `current` target and retaining a
known-good rollback. Never remove `shared` or the active release.

## 10. Troubleshooting

| Symptom | Check |
| --- | --- |
| Build fails | Read the first failed build step. No deployment occurs when build/tests fail. |
| Deployment waits for a runner | Check `DEPLOY_RUNNER` label, runner online status and environment approvals. |
| SSH timeout | EC2 security group/UFW must permit the actual runner source, not just your laptop. |
| Host key verification failed | Verify server fingerprint again; update `DEPLOY_KNOWN_HOSTS` only after confirming the change. |
| Permission denied (publickey) | Key pair, username, `.ssh` ownership/700 and authorized_keys/600. |
| Runtime mismatch | Linux x64 + Node 22 on both CI and EC2; never upload Windows node_modules. |
| Local health check fails | New PM2 logs, port availability, disk space, runtime and release files. |
| Public check returns old release | Nginx still proxies 3000, stale static alias/cache or DNS points elsewhere. |
| Contact 502 | Test Telegram connectivity with IPv4 flags, check private runtime config, shared DB permissions and SMTP separately. |

```bash
sudo -iu chhea-deploy pm2 logs chheacoder-web --lines 80 --nostream
sudo tail -n 80 /var/log/nginx/error.log
sudo -u chhea-deploy readlink -f /var/www/html/chheacoder/current
df -h /var/www/html
```

Inspect logs privately and redact credentials/customer messages before sharing.
Health checks prove the application and public routes are serving the expected
release; they do not prove Telegram or Gmail delivery. A green workflow plus the
manual round-trip check in step 8 completes the deployment validation.

References: [Next standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output),
[PM2 ecosystem configuration](https://pm2.keymetrics.io/docs/usage/application-declaration/),
[GitHub runner networking](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#ip-addresses),
[adding self-hosted runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners).
