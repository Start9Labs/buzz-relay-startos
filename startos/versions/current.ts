import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.3.0:2',
  releaseNotes: {
    en_US:
      'Adds a Configure Push Notifications action to turn mobile push on or off. Push uses the public Buzz gateway and is off by default.',
    es_ES:
      'Añade la acción Configurar notificaciones push para activar o desactivar las notificaciones push móviles. Se usa la pasarela pública de Buzz y las notificaciones push están desactivadas por defecto.',
    de_DE:
      'Fügt die Aktion „Push-Benachrichtigungen konfigurieren“ hinzu, um mobile Push-Benachrichtigungen ein- oder auszuschalten. Push nutzt das öffentliche Buzz-Gateway und ist standardmäßig aus.',
    pl_PL:
      'Dodaje akcję Skonfiguruj powiadomienia push do włączania i wyłączania powiadomień mobilnych. Powiadomienia push korzystają z publicznej bramki Buzz i są domyślnie wyłączone.',
    fr_FR:
      "Ajoute l'action Configurer les notifications push pour activer ou désactiver les notifications mobiles. Elles passent par la passerelle publique de Buzz et sont désactivées par défaut.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
