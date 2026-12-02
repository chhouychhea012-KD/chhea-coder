/* eslint-disable @typescript-eslint/no-require-imports -- PM2 loads ecosystem files as CommonJS. */
const fs = require("node:fs");
const path = require("node:path");

const root = "/var/www/html/chheacoder";
const release = fs.realpathSync(path.join(root, "current"));
module.exports = {
  apps: [{
    name: "chheacoder-web",
    script: path.join(release, "server.js"),
    cwd: release,
    interpreter: process.execPath,
    instances: 1,
    exec_mode: "fork",
    autorestart: true,
    min_uptime: "10s",
    max_restarts: 10,
    kill_timeout: 15000,
    time: true,
    node_args: "--dns-result-order=ipv4first --no-network-family-autoselection",
    env: {
      NODE_ENV: "production",
      PORT: "3001",
      HOSTNAME: "127.0.0.1",
      NEXT_TELEMETRY_DISABLED: "1",
      CHAT_DB_PATH: path.join(root, "shared", "contact.sqlite"),
      RELEASE_ID: fs.readFileSync(path.join(release, "RELEASE_ID"), "utf8").trim(),
    },
  }],
};
