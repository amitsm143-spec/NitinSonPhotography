/**
 * PM2 process definitions for Windows Server.
 *
 * Run from the repository root:
 *   pm2 startOrReload ecosystem.config.cjs --update-env
 *   pm2 save
 *
 * Environment files:
 *   backend/.env        — read by the API through dotenv
 *   frontend/.env.local — read by Next.js at runtime; NEXT_PUBLIC_* and
 *                         API_INTERNAL_URL must also be present at build time
 *
 * Secrets are intentionally not repeated here.
 */
const path = require("path");

module.exports = {
  apps: [
    {
      name: "ns-api",
      cwd: path.join(__dirname, "backend"),
      script: "dist/main.js",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "20s",
      restart_delay: 2000,
      max_memory_restart: "600M",
      kill_timeout: 10000,
      time: true,
      out_file: path.join(__dirname, "logs", "api.out.log"),
      error_file: path.join(__dirname, "logs", "api.error.log"),
      merge_logs: true,
    },
    {
      name: "ns-web",
      cwd: path.join(__dirname, "frontend"),
      script: "./node_modules/next/dist/bin/next",
      args: "start -p 3000",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "20s",
      restart_delay: 2000,
      max_memory_restart: "900M",
      kill_timeout: 10000,
      time: true,
      out_file: path.join(__dirname, "logs", "web.out.log"),
      error_file: path.join(__dirname, "logs", "web.error.log"),
      merge_logs: true,
    },
  ],
};
