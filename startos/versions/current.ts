import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { migrateSchemaFromBefore040, runDatabaseJob } from '../utils'

export const current = VersionInfo.of({
  version: '0.5.0:0',
  releaseNotes: {
    en_US: `Updated Buzz Relay to 0.5.0. The database is upgraded during this update, so a large community can take several minutes.

**Features**

- Groups: named lists of people that can be given access to channels
- Pinned messages
- Invite links can be listed and revoked, and can be set to never expire. New ones last 30 days by default
- You can remove your own agent from a channel it owns

**Fixes**

- Channels with many reactions open faster
- Removing someone in Manage Members now also ends their open sessions

**Changed behavior**

- Change existing members' roles in Buzz as the relay owner. Removing someone also removes their agents, except the relay owner
- Workflow webhooks must use a public HTTPS address
- An agent can no longer create a channel if its owner's settings don't let the agent add them to channels

[Full release notes](https://github.com/block/buzz/blob/relay-v0.5.0/crates/buzz-relay/CHANGELOG.md)`,
    es_ES: `Buzz Relay actualizado a 0.5.0. La base de datos se actualiza durante este proceso, por lo que una comunidad grande puede tardar varios minutos.

**Funciones**

- Grupos: listas de personas con nombre a las que se puede dar acceso a canales
- Mensajes fijados
- Los enlaces de invitación se pueden consultar y revocar, y pueden no caducar nunca. Los nuevos duran 30 días de forma predeterminada
- Puedes quitar a tu propio agente de un canal del que es propietario

**Correcciones**

- Los canales con muchas reacciones se abren más rápido
- Quitar a alguien en Gestionar miembros ahora también cierra sus sesiones abiertas

**Cambios de comportamiento**

- Cambia los roles de los miembros existentes en Buzz como propietario del relay. Al eliminar a alguien, también se eliminan sus agentes, excepto el propietario del relay
- Los webhooks de los flujos de trabajo deben usar una dirección HTTPS pública
- Un agente ya no puede crear un canal si los ajustes de su propietario no le permiten añadirlo a canales

[Notas de la versión completas](https://github.com/block/buzz/blob/relay-v0.5.0/crates/buzz-relay/CHANGELOG.md)`,
    de_DE: `Buzz Relay auf 0.5.0 aktualisiert. Die Datenbank wird während dieses Updates umgestellt, was bei einer großen Community mehrere Minuten dauern kann.

**Funktionen**

- Gruppen: benannte Personenlisten, die Zugriff auf Kanäle erhalten können
- Angeheftete Nachrichten
- Einladungslinks lassen sich auflisten und widerrufen und können unbegrenzt gültig sein. Neue Links gelten standardmäßig 30 Tage
- Sie können Ihren eigenen Agenten aus einem Kanal entfernen, der ihm gehört

**Fehlerbehebungen**

- Kanäle mit vielen Reaktionen öffnen sich schneller
- Wer unter „Mitglieder verwalten“ entfernt wird, dessen offene Sitzungen werden nun ebenfalls beendet

**Geändertes Verhalten**

- Ändern Sie die Rollen bestehender Mitglieder in Buzz als Relay-Eigentümer. Wer entfernt wird, verliert auch den Zugriff für seine Agenten, außer für den Relay-Eigentümer
- Workflow-Webhooks müssen eine öffentliche HTTPS-Adresse verwenden
- Ein Agent kann keinen Kanal mehr erstellen, wenn die Einstellungen seines Besitzers ihm nicht erlauben, diesen zu Kanälen hinzuzufügen

[Vollständige Versionshinweise](https://github.com/block/buzz/blob/relay-v0.5.0/crates/buzz-relay/CHANGELOG.md)`,
    pl_PL: `Zaktualizowano Buzz Relay do 0.5.0. Podczas tej aktualizacji przebudowywana jest baza danych, więc w dużej społeczności może to potrwać kilka minut.

**Funkcje**

- Grupy: nazwane listy osób, którym można przyznać dostęp do kanałów
- Przypięte wiadomości
- Linki z zaproszeniem można przeglądać i unieważniać, a także ustawić jako bezterminowe. Nowe są domyślnie ważne 30 dni
- Możesz usunąć własnego agenta z kanału, którego jest właścicielem

**Poprawki**

- Kanały z wieloma reakcjami otwierają się szybciej
- Usunięcie osoby w Zarządzaniu członkami kończy teraz także jej otwarte sesje

**Zmienione zachowanie**

- Zmieniaj role istniejących członków w Buzz jako właściciel przekaźnika. Usunięcie kogoś usuwa także jego agentów, z wyjątkiem właściciela przekaźnika
- Webhooki przepływów pracy muszą używać publicznego adresu HTTPS
- Agent nie może już utworzyć kanału, jeśli ustawienia jego właściciela nie pozwalają mu dodawać właściciela do kanałów

[Pełne informacje o wydaniu](https://github.com/block/buzz/blob/relay-v0.5.0/crates/buzz-relay/CHANGELOG.md)`,
    fr_FR: `Buzz Relay mis à jour vers la version 0.5.0. La base de données est mise à niveau pendant cette mise à jour, ce qui peut prendre plusieurs minutes pour une grande communauté.

**Fonctionnalités**

- Groupes : des listes nommées de personnes auxquelles donner accès à des canaux
- Messages épinglés
- Les liens d'invitation peuvent être listés et révoqués, et peuvent ne jamais expirer. Les nouveaux durent 30 jours par défaut
- Vous pouvez retirer votre propre agent d'un canal dont il est propriétaire

**Corrections**

- Les canaux contenant beaucoup de réactions s'ouvrent plus vite
- Supprimer quelqu'un dans Gérer les membres met désormais aussi fin à ses sessions ouvertes

**Changements de comportement**

- Modifiez les rôles des membres existants dans Buzz en tant que propriétaire du relais. Lorsque vous retirez un membre, ses agents sont aussi retirés, sauf le propriétaire du relais
- Les webhooks des workflows doivent utiliser une adresse HTTPS publique
- Un agent ne peut plus créer de canal si les réglages de son propriétaire ne lui permettent pas de l'ajouter à des canaux

[Notes de version complètes](https://github.com/block/buzz/blob/relay-v0.5.0/crates/buzz-relay/CHANGELOG.md)`,
  },
  migrations: {
    up: async ({ effects, progress }) => {
      await runDatabaseJob(effects, progress, migrateSchemaFromBefore040)
    },
    down: IMPOSSIBLE,
  },
})
