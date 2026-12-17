import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.3.0:4',
  releaseNotes: {
    en_US:
      'Set Relay Address/URL offers and accepts only the domains switched on for the Buzz Relay interface.',
    es_ES:
      'Establecer dirección/URL del relay ofrece y acepta solo los dominios activados en la interfaz de Buzz Relay.',
    de_DE:
      'Relay-Adresse/URL festlegen bietet nur die Domains an, die für die Buzz-Relay-Schnittstelle eingeschaltet sind, und akzeptiert nur diese.',
    pl_PL:
      'Ustaw adres/URL relay proponuje i akceptuje tylko domeny włączone dla interfejsu Buzz Relay.',
    fr_FR:
      "Définir l'adresse/URL du relais ne propose et n'accepte que les domaines activés pour l'interface Buzz Relay.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
