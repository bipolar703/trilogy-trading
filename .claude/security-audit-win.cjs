// Preload shim so cloudflare/security-audit-skill validators run on Windows.
// Usage: node -r ./.claude/security-audit-win.cjs .claude/skills/security-audit/validate-findings.cjs <findings.json>
// The validators require O_NOFOLLOW|O_NONBLOCK, which Windows lacks. This supplies
// placeholder bits and enforces the same intent (regular file, not a symlink) with lstat.
// ponytail: lstat-then-open has a TOCTOU window the POSIX flags don't; fine for files the
// audit parent wrote itself. Run the validators in WSL/Docker if inputs are ever untrusted.
const fs = require("node:fs");
if (process.platform === "win32") {
  const NOFOLLOW = 1 << 29, NONBLOCK = 1 << 30;
  Object.assign(fs.constants, { O_NOFOLLOW: NOFOLLOW, O_NONBLOCK: NONBLOCK });
  const openSync = fs.openSync;
  fs.openSync = (file, flags, mode) => {
    if (typeof flags !== "number" || !(flags & NOFOLLOW)) return openSync(file, flags, mode);
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) throw Object.assign(new Error("symlink"), { code: "ELOOP" });
    if (!stat.isFile()) throw Object.assign(new Error("not a regular file"), { code: "EINVAL" });
    return openSync(file, flags & ~(NOFOLLOW | NONBLOCK), mode);
  };
}
