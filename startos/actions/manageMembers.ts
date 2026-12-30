import { T } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  execBuzzAdmin,
  parseMembers,
  removeMember,
  toHexPubkey,
} from '../utils'

const { InputSpec, List, Value } = sdk

const inputSpec = InputSpec.of({
  members: Value.list(
    List.obj(
      {
        name: i18n('Members'),
        description: i18n(
          'Everyone allowed on this relay besides the owner. Removing someone also removes their agents, except the relay owner. Changes apply when you save.',
        ),
      },
      {
        // Someone who joined through one of Buzz's own invite links has no name
        // here until an admin gives them one, so the row falls back to the key
        // rather than rendering blank.
        displayAs: '{{#name}}{{name}}{{/name}}{{^name}}{{pubkey}}{{/name}}',
        uniqueBy: 'pubkey',
        spec: InputSpec.of({
          name: Value.text({
            name: i18n('Name'),
            description: i18n(
              'What to call this person, so you can tell members apart. StartOS stores this name; the relay and Buzz clients never see it.',
            ),
            required: false,
            masked: false,
            default: null,
            minLength: null,
            maxLength: null,
          }),
          pubkey: Value.text({
            name: i18n('Nostr Public Key'),
            description: i18n(
              "This person's Nostr identity. Paste their npub (starts with npub1) or its 64-character hex public key.",
            ),
            required: true,
            masked: false,
            default: null,
            patterns: [
              {
                regex:
                  '^([0-9a-fA-F]{64}|npub1[a-z0-9]{58}|nsec1[a-z0-9]{58})$',
                description: i18n(
                  'Must be an npub1... address or a 64-character hex key',
                ),
              },
            ],
            minLength: null,
            maxLength: null,
          }),
          role: Value.select({
            name: i18n('Role'),
            description: i18n(
              'Choose a role when adding a member. To change an existing role, sign in to Buzz as the relay owner.\n\n- Member: reads and writes on the relay\n- Admin: also adds and removes other members',
            ),
            default: 'member',
            values: {
              member: i18n('Member'),
              admin: i18n('Admin'),
            },
          }),
        }),
      },
    ),
  ),
})

export const manageMembers = sdk.Action.withInput(
  'manage-members',
  async () => ({
    name: i18n('Manage Members'),
    description: i18n(
      'Add or remove members and edit their names. Choose a role when adding a member.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async ({ effects }) => {
    const names = new Map(
      ((await storeJson.read((s) => s.memberNames).once()) ?? []).map((m) => [
        m.pubkey,
        m.name,
      ]),
    )

    return {
      members: (await currentMembers(effects)).map((m) => ({
        name: names.get(m.pubkey) || null,
        ...m,
      })),
    }
  },
  async ({ effects, input }) => {
    const desired = input.members.map((m) => {
      if (m.pubkey.trim().toLowerCase().startsWith('nsec1')) {
        throw new Error(
          i18n(
            "That looks like a private key (nsec), not a public key. Paste the member's npub (or its hex public key) instead.",
          ),
        )
      }
      return {
        name: m.name?.trim() ?? '',
        pubkey: toHexPubkey(m.pubkey),
        role: m.role,
      }
    })

    // An npub and its own hex form pass the form's uniqueBy, which compares the
    // raw strings.
    const desiredPubkeys = new Set(desired.map((m) => m.pubkey))
    if (desiredPubkeys.size !== desired.length) {
      throw new Error(
        i18n(
          'The same Nostr identity is listed twice. Each member can appear only once.',
        ),
      )
    }

    const ownerPubkey = await storeJson.read((s) => s.ownerPubkey).once()
    if (ownerPubkey && desired.some((m) => m.pubkey === ownerPubkey)) {
      throw new Error(
        i18n(
          "That is the relay owner's own key. The owner is always a member — change that identity with Set Relay Owner.",
        ),
      )
    }

    const current = await currentMembers(effects)
    const currentRoles = new Map(current.map((m) => [m.pubkey, m.role]))
    for (const { pubkey, role } of desired) {
      const currentRole = currentRoles.get(pubkey)
      if (currentRole && currentRole !== role) {
        throw new Error(
          i18n(
            'No changes were saved. Change roles of existing members in Buzz as the relay owner.',
          ),
        )
      }
    }

    const removals = current.filter(({ pubkey }) => !desiredPubkeys.has(pubkey))
    let restartRequired = false
    try {
      for (const { pubkey } of removals) {
        if (!(await removeMember(effects, pubkey))) restartRequired = true
      }
      for (const { pubkey, role } of desired) {
        if (!currentRoles.has(pubkey)) {
          await execBuzzAdmin(
            effects,
            ['add-member', '--pubkey', pubkey, '--role', role],
            { write: true },
          )
        }
      }

      const remaining = removals.length
        ? new Set((await currentMembers(effects)).map(({ pubkey }) => pubkey))
        : desiredPubkeys
      await storeJson.merge(effects, {
        memberNames: desired
          .filter(({ pubkey, name }) => name && remaining.has(pubkey))
          .map(({ pubkey, name }) => ({ pubkey, name })),
      })
    } finally {
      if (restartRequired) await effects.restart()
    }

    if (restartRequired) {
      return {
        version: '1',
        title: i18n('Manage Members'),
        message: i18n('Buzz Relay is restarting to close open sessions.'),
        result: null,
      }
    }
  },
)

// The owner is a member row like any other, but buzz-admin refuses to remove it
// and rejects 'owner' as a role, so it is never part of the editable list --
// the Set Relay Owner action is what changes that identity.
async function currentMembers(effects: T.Effects) {
  const output = await execBuzzAdmin(effects, ['list-members'], {
    write: false,
  })

  return parseMembers(output)
    .filter((m) => m.role !== 'owner')
    .map((m) => ({
      pubkey: m.pubkey,
      role: m.role === 'admin' ? ('admin' as const) : ('member' as const),
    }))
}
