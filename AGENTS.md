# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep every process but Caddy on loopback, behind the one binding.** `buzz-pair-relay` has no auth and leaves path restriction and read timeouts to the proxy, so keep the matcher exact (`path /pair /pair/`) and `caddy validate` `assets/Caddyfile` after any edit. Add a new endpoint as a Caddy path, never a second binding: StartOS disables a public domain on every sibling of the binding it was added to.
- **Fix `/data/git` ownership with the `chown-git` oneshot, not an `idmap` mount** — `idmap` was tested on a box and left the relay crashing the same way.
- **Keep Redis on a volume with `--appendonly yes`**, not the volumeless cache recipe — upstream expects pub/sub and presence state to survive a restart.
- **Normalize every pubkey an action takes with `toHexPubkey`** — it turns the NIP-19 decoder's diagnostics into translated copy, and `list-members` reports hex.
