import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.3.0:5',
  releaseNotes: {
    en_US:
      "Security update for the service's private media and git storage: other services on the same server can no longer connect to it or probe which files it holds. [Storage release notes](https://github.com/pgsty/silo/releases/tag/RELEASE.2026-11-12T00-00-00Z)",
    es_ES:
      'Actualización de seguridad del almacenamiento privado de multimedia y git del servicio: otros servicios del mismo servidor ya no pueden conectarse a él ni averiguar qué archivos contiene. [Notas de la versión del almacenamiento](https://github.com/pgsty/silo/releases/tag/RELEASE.2026-11-12T00-00-00Z)',
    de_DE:
      'Sicherheitsupdate für den privaten Medien- und Git-Speicher des Dienstes: Andere Dienste auf demselben Server können sich nicht mehr damit verbinden oder herausfinden, welche Dateien er enthält. [Versionshinweise des Speichers](https://github.com/pgsty/silo/releases/tag/RELEASE.2026-11-12T00-00-00Z)',
    pl_PL:
      'Aktualizacja zabezpieczeń prywatnego magazynu multimediów i git tej usługi: inne usługi na tym samym serwerze nie mogą już się z nim łączyć ani sprawdzać, jakie pliki zawiera. [Informacje o wydaniu magazynu](https://github.com/pgsty/silo/releases/tag/RELEASE.2026-11-12T00-00-00Z)',
    fr_FR:
      "Mise à jour de sécurité du stockage privé des médias et de git du service : les autres services du même serveur ne peuvent plus s'y connecter ni déterminer quels fichiers il contient. [Notes de version du stockage](https://github.com/pgsty/silo/releases/tag/RELEASE.2026-11-12T00-00-00Z)",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
