import { DEFAULT_PUSH_ENABLED, storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  pushEnabled: Value.toggle({
    name: i18n('Enable Push Notifications'),
    description: i18n(
      "Lets the relay ask the public Buzz gateway to wake members' phones when they have new messages.",
    ),
    default: DEFAULT_PUSH_ENABLED,
  }),
})

export const configurePush = sdk.Action.withInput(
  'configure-push',
  async () => ({
    name: i18n('Configure Push Notifications'),
    description: i18n('Turn mobile push notifications on or off.'),
    warning: i18n(
      'Changing this setting restarts a running relay. Turning push off keeps queued notifications. Review the queue before turning push back on.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => ({
    pushEnabled:
      (await storeJson.read((s) => s.pushEnabled).once()) ??
      DEFAULT_PUSH_ENABLED,
  }),
  async ({ effects, input: { pushEnabled } }) => {
    await storeJson.merge(effects, { pushEnabled })
  },
)
