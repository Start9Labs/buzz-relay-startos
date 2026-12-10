import {
  PUSH_GATEWAY_DELIVERY_PATH,
  pushGatewayUrlSchema,
  storeJson,
} from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

const { InputSpec, Value } = sdk

const DEFAULT_GATEWAY = `https://push.buzz.xyz${PUSH_GATEWAY_DELIVERY_PATH}`

const inputSpec = InputSpec.of({
  enabled: Value.toggle({
    name: i18n('Enable Push Notifications'),
    description: i18n(
      "Lets the relay ask a push gateway to wake members' phones when they have new messages. Off by default.",
    ),
    default: false,
  }),
  gatewayUrl: Value.text({
    name: i18n('Push Gateway URL'),
    description: i18n(
      'The delivery URL uses the exact path ${path}. The default is the public Buzz gateway.',
      { path: PUSH_GATEWAY_DELIVERY_PATH },
    ),
    required: true,
    masked: false,
    default: DEFAULT_GATEWAY,
    patterns: [],
    minLength: null,
    maxLength: null,
  }),
})

export const configurePush = sdk.Action.withInput(
  'configure-push',
  async () => ({
    name: i18n('Configure Push Notifications'),
    description: i18n(
      'Turn mobile push notifications on or off, and choose which push gateway the relay uses.',
    ),
    warning: i18n(
      'Turning push on or off, or changing the gateway while push is on, restarts a running relay. Turning push off keeps queued notifications. Review the queue before turning push back on.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => {
    const push = await storeJson.read((s) => s.push).once()
    return {
      enabled: push?.enabled ?? false,
      gatewayUrl: push?.gatewayUrl ?? DEFAULT_GATEWAY,
    }
  },
  async ({ effects, input }) => {
    const gatewayUrl = pushGatewayUrlSchema.safeParse(input.gatewayUrl)
    if (!gatewayUrl.success) {
      throw new Error(
        i18n(
          'Enter an HTTP(S) URL with the exact path ${path} and no credentials, query or fragment. HTTPS must use its default port.',
          { path: PUSH_GATEWAY_DELIVERY_PATH },
        ),
      )
    }
    await storeJson.merge(effects, {
      push: { enabled: input.enabled, gatewayUrl: gatewayUrl.data },
    })
  },
)
