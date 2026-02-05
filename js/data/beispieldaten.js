/**
 * Beispieldaten für das Reinigungsplaner-Tool
 * Enthält realistische Testdaten zum Demonstrieren aller Funktionen
 */
const Beispieldaten = {
    load() {
        // Erst alle bestehenden Daten löschen
        DataService.clearAll();

        // Heutiges Datum für realistische Zeiträume
        const heute = Helpers.today();
        const gestern = Helpers.addDays(heute, -1);
        const vorgestern = Helpers.addDays(heute, -2);
        const morgen = Helpers.addDays(heute, 1);
        const uebermorgen = Helpers.addDays(heute, 2);
        const naechsteWoche = Helpers.addDays(heute, 7);
        const vorMonat = Helpers.addDays(heute, -30);

        // ==========================================
        // Mitarbeiter erstellen (mit Adressen!)
        // ==========================================
        const mitarbeiter = [
            new Mitarbeiter('ma-001', 'Anna Schmidt', 'aktiv', '', 'Grundreinigung, Fenster', 'Berliner Str. 42, 10115 Berlin'),
            new Mitarbeiter('ma-002', 'Bernd Müller', 'aktiv', 'Teamleiter Ost', 'Alle Bereiche', 'Frankfurter Allee 88, 10247 Berlin'),
            new Mitarbeiter('ma-003', 'Claudia Weber', 'aktiv', '', 'Büroreinigung', 'Gartenstraße 15, 10117 Berlin'),
            new Mitarbeiter('ma-004', 'Dieter Fischer', 'krank', '', 'Grundreinigung, Teppich', 'Sportweg 7, 10119 Berlin'),
            new Mitarbeiter('ma-005', 'Elena Kowalski', 'aktiv', 'Teilzeit Mo-Mi', 'Sanitär, Küche', 'Parkblick 3, 10115 Berlin')
        ];

        mitarbeiter.forEach(m => DataService.saveMitarbeiter(m));

        // ==========================================
        // Objekte erstellen
        // ==========================================
        const objekte = [
            new Objekt('obj-001', 'Bürohaus Zentrum', 'Hauptstraße 15, 10115 Berlin', '4 Etagen, täglich 18-22 Uhr'),
            new Objekt('obj-002', 'Arztpraxis Dr. Meyer', 'Gartenweg 8, 10117 Berlin', 'Mo-Fr vormittags'),
            new Objekt('obj-003', 'Fitnessstudio FitPlus', 'Sportplatz 3, 10119 Berlin', 'Täglich früh morgens'),
            new Objekt('obj-004', 'Grundschule Am Park', 'Parkstraße 22, 10115 Berlin', 'Nur während Schulzeit')
        ];

        objekte.forEach(o => DataService.saveObjekt(o));

        // ==========================================
        // Einsätze erstellen (Mitarbeiter → Objekte) MIT UHRZEITEN!
        // ==========================================
        const einsaetze = [
            // Anna Schmidt → Bürohaus Zentrum (18-22 Uhr, Mo-Fr)
            new Einsatz('ein-001', 'ma-001', 'obj-001', vorMonat, null, 'regulaer', '18:00', '22:00', ['Mo', 'Di', 'Mi', 'Do', 'Fr']),
            // Bernd Müller → Bürohaus Zentrum (18-20 Uhr, Mo-Fr)
            new Einsatz('ein-002', 'ma-002', 'obj-001', vorMonat, null, 'regulaer', '18:00', '20:00', ['Mo', 'Di', 'Mi', 'Do', 'Fr']),
            // Claudia Weber → Arztpraxis (07-10 Uhr, Mo-Fr)
            new Einsatz('ein-003', 'ma-003', 'obj-002', vorMonat, null, 'regulaer', '07:00', '10:00', ['Mo', 'Di', 'Mi', 'Do', 'Fr']),
            // Dieter Fischer → Fitnessstudio (06-09 Uhr, täglich) - ER IST KRANK!
            new Einsatz('ein-004', 'ma-004', 'obj-003', vorMonat, null, 'regulaer', '06:00', '09:00', ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']),
            // Elena Kowalski → Grundschule (14-17 Uhr, Mo-Mi)
            new Einsatz('ein-005', 'ma-005', 'obj-004', vorMonat, null, 'regulaer', '14:00', '17:00', ['Mo', 'Di', 'Mi']),
            // Anna Schmidt arbeitet auch in der Arztpraxis (11-13 Uhr, Di+Do) - mögliche Überschneidung zeigen
            new Einsatz('ein-006', 'ma-001', 'obj-002', vorMonat, null, 'regulaer', '11:00', '13:00', ['Di', 'Do'])
        ];

        einsaetze.forEach(e => DataService.saveEinsatz(e));

        // ==========================================
        // Krankmeldung für Dieter Fischer
        // ==========================================
        const krankmeldungen = [
            new Krankmeldung('km-001', 'ma-004', gestern, uebermorgen, 'Grippe')
        ];

        krankmeldungen.forEach(k => DataService.saveKrankmeldung(k));

        // ==========================================
        // Vertretung: Elena übernimmt für Dieter im Fitnessstudio
        // ==========================================
        const vertretungen = [
            new Vertretung('vt-001', 'ein-004', 'ma-005', gestern, uebermorgen)
        ];

        vertretungen.forEach(v => DataService.saveVertretung(v));

        // ==========================================
        // Events erstellen
        // ==========================================
        const events = [
            // Wäschetausch morgen im Bürohaus
            new Event('ev-001', 'obj-001', 'waeschetausch', morgen, null, 'ma-002', 'Handtücher und Schmutzfänger'),
            // Kontrolle heute in der Arztpraxis
            new Event('ev-002', 'obj-002', 'kontrolle', heute, null, null, 'Qualitätskontrolle durch Auftraggeber'),
            // Sonderreinigung nächste Woche im Fitnessstudio
            new Event('ev-003', 'obj-003', 'sonderreinigung', naechsteWoche, null, null, 'Grundreinigung Umkleiden'),
            // Lieferung übermorgen in Grundschule
            new Event('ev-004', 'obj-004', 'lieferung', uebermorgen, null, 'ma-005', 'Reinigungsmittel Nachlieferung')
        ];

        events.forEach(e => DataService.saveEvent(e));

        Helpers.showToast('Demo-Daten erfolgreich geladen!', 'success');
        return true;
    }
};

window.Beispieldaten = Beispieldaten;
