# Parto Plan – klickbarer Prototyp

Erster klickbarer Prototyp von **Parto Plan** mit Demodaten (Demo-Unternehmen „Musterbräu Getränkegroßhandel GmbH“, ein Getränkegroßhändler in Oberbayern, alle Personen und Kunden erfunden). Kein Backend, nichts wird gespeichert; ein Neuladen setzt die Demo zurück.

Grundlage ist das Konzept mit den Entscheidungen C1–C18 jeweils in Option A (Vorschlag statt Automatik, Warnen statt Sperren, keine Biometrie, Ortung Stufe 0, nur Exporte).

## Bildschirme

| Bildschirm | Für wen | Was er zeigt |
|---|---|---|
| Übersicht | Pilotunternehmen | Worum es geht, Rundgang in vier Schritten |
| Mitarbeiter-App „Heute“ | Fahrer, Lager (eigenes Gerät) | Dienst heute, Kommen/Pause/Gehen, Tour mit Nachweis und Problemmeldung, Lageraufgaben, Zeitkonto, Urlaubsantrag, „Meine Daten“ |
| Terminal | alle ohne Handy | Anmeldung per Ausweis, QR oder PIN; Stempeln; Planänderungen bestätigen; Tourblatt per QR zurückmelden; Vorgesetzte erfassen für die Kolonne |
| Dienstplan | Teamleitung | Vorschlag aus Bedarf, Qualifikation, Sollzeit, Abwesenheit, Wünschen und Ruhezeit; Warnungen nach ArbZG mit Begründung übergehen; ein Mensch veröffentlicht; spätere Änderungen sind „kurzfristig“ und werden mitgeteilt |
| Papier-Tourblatt | Fahrer ohne Gerät | Druckfertiges A4-Blatt mit QR-Code je Stopp und fürs ganze Blatt |

Die Bildschirme teilen sich einen Demo-Zustand: Was am Terminal gestempelt oder zurückgemeldet wird, erscheint in der App, im Dienstplan-Protokoll und auf dem Tourblatt.

## Starten

```bash
npm install
npm run dev          # Entwicklungsserver
npm run build        # Produktions-Build nach dist/
npm run build:single # eine einzige HTML-Datei nach dist-single/ (zum Weitergeben ohne Installation)
```

Stack: React 18, TypeScript, Vite. Für Phase 1 wird daraus die Tauri-2-App mit SQLite, Outbox-Sync und Supabase (siehe Konzept, Abschnitt Technik).

## Rollen testen

Oben rechts (Name) oder in der Leiste unter der Kopfzeile lässt sich die Rolle wechseln. Jede Rolle sieht nur die Seiten und Daten, die sie braucht; ruft sie eine andere Seite auf, erscheint „Kein Zugriff“.

## Für die Präsentation

- **Plan zurücksetzen** im Dienstplan stellt nur den Plan auf den Ausgangsstand, der Rest der Demo bleibt.
- **Feste Verfügbarkeit** und **Planungsregeln** (immer positiv formuliert: Einarbeitung mit Pate, arbeiten gern zusammen, Teamregel Ersthelfer je Lagerschicht) stehen in der Mitarbeiterakte; Vorschlag und Prüfung berücksichtigen sie.
- **Unterbesetzung heute**: Die Übersicht meldet die Lücke in der Spätschicht (Demo-Abmeldung um 05:20), „Ersatz anfragen“ fragt freiwillig an, die Zusage kommt aus der Mitarbeiter-App oder per „Zusage simulieren“. „So kommt die Meldung an“ zeigt Handy- und Mail-Vorschau; verschickt wird nichts.

## Aufbau

- `src/data.ts` – Demodaten (Mitarbeiter, Schichten, Bedarf, Touren, Lageraufgaben)
- `src/roster.ts` – Dienstplan-Prüfungen (Ruhezeit, Sonntag, 48 Std., Besetzung, Qualifikation, Wünsche) und Vorschlag
- `src/store.tsx` – gemeinsamer Demo-Zustand und Demo-Uhr (Mo 30.11.2026 ab 05:52)
- `src/role.tsx` – Demo-Rollen (Teamleitung, Disposition, Personal, Administrator, Mitarbeiter) mit sichtbaren Seiten und Rechten
- `src/components/CoverAlert.tsx` – Unterbesetzungs-Hinweis, Ersatzanfrage, Mitteilungs-Vorschau
- `src/screens/` – die Bildschirme der Verwaltung, Terminal, Mitarbeiter-App und Einrichtungs-Assistent
