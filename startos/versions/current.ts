import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.3.0:3',
  releaseNotes: {
    en_US: 'Fixes a hang when stopping or updating Buzz Relay.',
    es_ES:
      'Corrige un bloqueo que podía impedir detener o actualizar Buzz Relay.',
    de_DE:
      'Behebt einen Fehler, durch den Buzz Relay beim Stoppen oder Aktualisieren hängen bleiben konnte.',
    pl_PL:
      'Naprawia błąd, który mógł blokować zatrzymanie lub aktualizację usługi Buzz Relay.',
    fr_FR:
      'Corrige un blocage qui pouvait empêcher l’arrêt ou la mise à jour de Buzz Relay.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
