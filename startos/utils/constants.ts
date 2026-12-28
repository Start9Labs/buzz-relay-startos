// The one port StartOS binds. Caddy owns it and fans out to the two upstream
// processes below.
export const PROXY_PORT = 80

// Ports the buzz-relay binary binds inside its own subcontainer, matching
// deploy/compose/compose.yml in block/buzz. RELAY_PORT is loopback only -- Caddy
// fronts it. The relay binds RELAY_HEALTH_PORT on every IPv4 address.
export const RELAY_PORT = 3000
export const RELAY_HEALTH_PORT = 8080
// Device-pairing sidecar (buzz-pair-relay, bundled in the same image), on its
// own upstream default port. Loopback only, and deliberately so: it runs with
// no auth and no persistence, and delegates path restriction and connection
// limiting to the proxy (crates/buzz-pair-relay/src/lib.rs).
export const PAIRING_PORT = 5000
// Where Caddy exposes the pairing sidecar, and the path upstream's deployment
// notes prescribe. Advertised to clients as BUZZ_PAIRING_RELAY_URL.
export const PAIRING_PATH = '/pair'

export const MINIO_PORT = 9000
export const MINIO_BUCKET = 'buzz-media'

// Buzz Relay 0.3.0 requires the legacy delivery path.
export const PUSH_GATEWAY_DELIVERY_URL =
  'https://push.buzz.xyz/v1/deliveries/apns'

// Shared between main.ts (daemon setup) and backups.ts (withPgDump) so the
// two agree on where Postgres actually lives.
export const POSTGRES_PATH = '/var/lib/postgresql'
export const POSTGRES_DB = 'buzz'
export const POSTGRES_USER = 'buzz'
