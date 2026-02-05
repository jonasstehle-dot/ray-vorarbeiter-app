/**
 * PlanungsService
 * Kernlogik für Einsatzplanung, Krankmeldungen und Vertretungen
 */
const PlanungsService = {

    /**
     * Prüft ob ein Mitarbeiter an einem bestimmten Datum krank ist
     */
    istMitarbeiterKrank(mitarbeiterId, datum = Helpers.today()) {
        const krankmeldungen = DataService.getAllKrankmeldungen();
        return krankmeldungen.some(k =>
            k.mitarbeiterId === mitarbeiterId && k.isActiveOnDate(datum)
        );
    },

    /**
     * Gibt die aktive Krankmeldung eines Mitarbeiters zurück (falls vorhanden)
     */
    getAktiveKrankmeldung(mitarbeiterId, datum = Helpers.today()) {
        const krankmeldungen = DataService.getAllKrankmeldungen();
        return krankmeldungen.find(k =>
            k.mitarbeiterId === mitarbeiterId && k.isActiveOnDate(datum)
        );
    },

    /**
     * Gibt alle aktiven Krankmeldungen für ein Datum zurück
     */
    getAktiveKrankmeldungen(datum = Helpers.today()) {
        const krankmeldungen = DataService.getAllKrankmeldungen();
        return krankmeldungen.filter(k => k.isActiveOnDate(datum));
    },

    /**
     * Gibt alle aktiven Einsätze für ein Datum zurück
     */
    getAktiveEinsaetze(datum = Helpers.today()) {
        const einsaetze = DataService.getAllEinsaetze();
        return einsaetze.filter(e => e.isActiveOnDate(datum));
    },

    /**
     * Gibt die aktive Vertretung für einen Einsatz zurück (falls vorhanden)
     */
    getAktiveVertretungFuerEinsatz(einsatzId, datum = Helpers.today()) {
        const vertretungen = DataService.getVertretungenFuerEinsatz(einsatzId);
        return vertretungen.find(v => v.isActiveOnDate(datum));
    },

    /**
     * Gibt alle aktiven Vertretungen für ein Datum zurück
     */
    getAktiveVertretungen(datum = Helpers.today()) {
        const vertretungen = DataService.getAllVertretungen();
        return vertretungen.filter(v => v.isActiveOnDate(datum));
    },

    /**
     * Ermittelt den aktuell aktiven Mitarbeiter für einen Einsatz
     * Berücksichtigt Vertretungen bei Krankheit
     * Gibt ein Objekt zurück: { mitarbeiter, istVertretung, originalMitarbeiter }
     */
    getAktiverMitarbeiterFuerEinsatz(einsatzId, datum = Helpers.today()) {
        const einsatz = DataService.getEinsatzById(einsatzId);
        if (!einsatz || !einsatz.isActiveOnDate(datum)) {
            return null;
        }

        const originalMitarbeiter = DataService.getMitarbeiterById(einsatz.mitarbeiterId);
        const istKrank = this.istMitarbeiterKrank(einsatz.mitarbeiterId, datum);

        if (istKrank) {
            // Suche aktive Vertretung
            const vertretung = this.getAktiveVertretungFuerEinsatz(einsatzId, datum);
            if (vertretung) {
                const vertretenderMitarbeiter = DataService.getMitarbeiterById(vertretung.vertretenderMitarbeiterId);
                return {
                    mitarbeiter: vertretenderMitarbeiter,
                    istVertretung: true,
                    originalMitarbeiter: originalMitarbeiter,
                    vertretung: vertretung
                };
            } else {
                // Krank aber keine Vertretung → Position unbesetzt
                return {
                    mitarbeiter: null,
                    istVertretung: false,
                    originalMitarbeiter: originalMitarbeiter,
                    unbesetzt: true
                };
            }
        }

        return {
            mitarbeiter: originalMitarbeiter,
            istVertretung: false,
            originalMitarbeiter: originalMitarbeiter
        };
    },

    /**
     * Gibt alle aktuellen Mitarbeiter für ein Objekt zurück
     * Berücksichtigt Vertretungen und Krankheit
     */
    getAktuelleMitarbeiterFuerObjekt(objektId, datum = Helpers.today()) {
        const einsaetze = DataService.getEinsaetzeFuerObjekt(objektId);
        const aktiveEinsaetze = einsaetze.filter(e => e.isActiveOnDate(datum));

        return aktiveEinsaetze.map(einsatz => {
            const result = this.getAktiverMitarbeiterFuerEinsatz(einsatz.id, datum);
            return {
                ...result,
                einsatz: einsatz
            };
        });
    },

    /**
     * Gibt Mitarbeiter zurück, die an einem Objekt arbeiten (für Vertretungsvorschläge)
     * Sortiert nach: 1. Mitarbeiter die bereits am selben Objekt arbeiten, 2. Mitarbeiter die in der Nähe wohnen
     */
    getMitarbeiterVorschlaegeFuerObjekt(objektId, ausgeschlossenMitarbeiterId = null) {
        const objekt = DataService.getObjektById(objektId);
        const alleMitarbeiter = DataService.getAllMitarbeiter().filter(m =>
            m.status === 'aktiv' && m.id !== ausgeschlossenMitarbeiterId
        );
        const heute = Helpers.today();

        // Mitarbeiter die bereits am selben Objekt arbeiten
        const einsaetzeAmObjekt = DataService.getEinsaetzeFuerObjekt(objektId)
            .filter(e => e.isActiveOnDate(heute));
        const mitarbeiterAmObjekt = new Set(einsaetzeAmObjekt.map(e => e.mitarbeiterId));

        // Alle Objekte wo der auszuschließende Mitarbeiter arbeitet - für Ortsnähe
        let relevanteAdressen = [];
        if (objekt && objekt.adresse) {
            relevanteAdressen.push(objekt.adresse.toLowerCase());
        }

        // Sortiere Mitarbeiter
        const sortiert = alleMitarbeiter.map(m => {
            let score = 0;
            let tags = [];

            // Bereits am Objekt tätig?
            if (mitarbeiterAmObjekt.has(m.id)) {
                score += 100;
                tags.push('bereits vor Ort');
            }

            // Wohnt in der Nähe? (einfacher String-Vergleich auf Stadt/PLZ)
            if (m.adresse && objekt && objekt.adresse) {
                const maAdresse = m.adresse.toLowerCase();
                const objAdresse = objekt.adresse.toLowerCase();

                // Extrahiere PLZ (5-stellige Zahl)
                const maPLZ = maAdresse.match(/\d{5}/);
                const objPLZ = objAdresse.match(/\d{5}/);

                if (maPLZ && objPLZ && maPLZ[0] === objPLZ[0]) {
                    score += 50;
                    tags.push('gleiche PLZ');
                } else if (maPLZ && objPLZ && maPLZ[0].substring(0, 2) === objPLZ[0].substring(0, 2)) {
                    // Gleiche Region (erste 2 Ziffern der PLZ)
                    score += 25;
                    tags.push('in der Nähe');
                }
            }

            // Nicht krank?
            if (this.istMitarbeiterKrank(m.id, heute)) {
                score -= 1000; // Kranke Mitarbeiter ans Ende
                tags.push('krank');
            }

            return { mitarbeiter: m, score, tags };
        });

        // Nach Score sortieren (höchster zuerst)
        sortiert.sort((a, b) => b.score - a.score);

        return sortiert;
    },

    /**
     * Gibt alle kommenden Events für ein Objekt zurück (nächste X Tage)
     */
    getKommendeEventsFuerObjekt(objektId, tage = 7) {
        const events = DataService.getEventsFuerObjekt(objektId);
        const heute = Helpers.today();
        const bisDate = Helpers.addDays(heute, tage);

        return events.filter(event => {
            const eventDate = new Date(event.datum);
            const heuteDate = new Date(heute);
            const bisDateObj = new Date(bisDate);

            eventDate.setHours(0, 0, 0, 0);
            heuteDate.setHours(0, 0, 0, 0);
            bisDateObj.setHours(0, 0, 0, 0);

            return eventDate >= heuteDate && eventDate <= bisDateObj;
        }).sort((a, b) => new Date(a.datum) - new Date(b.datum));
    },

    /**
     * Gibt alle kommenden Events zurück (nächste X Tage)
     */
    getAlleKommendenEvents(tage = 7) {
        const events = DataService.getAllEvents();
        const heute = Helpers.today();
        const bisDate = Helpers.addDays(heute, tage);

        return events.filter(event => {
            const eventDate = new Date(event.datum);
            const heuteDate = new Date(heute);
            const bisDateObj = new Date(bisDate);

            eventDate.setHours(0, 0, 0, 0);
            heuteDate.setHours(0, 0, 0, 0);
            bisDateObj.setHours(0, 0, 0, 0);

            return eventDate >= heuteDate && eventDate <= bisDateObj;
        }).sort((a, b) => new Date(a.datum) - new Date(b.datum));
    },

    /**
     * Gibt Objekte ohne aktive Besetzung zurück
     */
    getUnbesetzteObjekte(datum = Helpers.today()) {
        const objekte = DataService.getAllObjekte();

        return objekte.filter(objekt => {
            const mitarbeiter = this.getAktuelleMitarbeiterFuerObjekt(objekt.id, datum);
            // Unbesetzt wenn keine Einsätze oder alle unbesetzt
            return mitarbeiter.length === 0 || mitarbeiter.every(m => m.unbesetzt);
        });
    },

    /**
     * Erstellt eine Krankmeldung und aktualisiert den Mitarbeiter-Status
     */
    mitarbeiterKrankmelden(mitarbeiterId, von, bis, notizen = '') {
        // Krankmeldung erstellen
        const krankmeldung = new Krankmeldung(null, mitarbeiterId, von, bis, notizen);
        DataService.saveKrankmeldung(krankmeldung);

        // Mitarbeiter-Status aktualisieren falls aktuell krank
        const heute = Helpers.today();
        if (Helpers.isDateInRange(heute, von, bis)) {
            const mitarbeiter = DataService.getMitarbeiterById(mitarbeiterId);
            if (mitarbeiter) {
                mitarbeiter.status = 'krank';
                DataService.saveMitarbeiter(mitarbeiter);
            }
        }

        return krankmeldung;
    },

    /**
     * Hebt eine Krankmeldung auf und setzt den Mitarbeiter-Status zurück
     */
    krankmeldungAufheben(krankmeldungId) {
        const krankmeldung = DataService.getAllKrankmeldungen().find(k => k.id === krankmeldungId);
        if (!krankmeldung) return false;

        const mitarbeiterId = krankmeldung.mitarbeiterId;

        // Krankmeldung löschen
        DataService.deleteKrankmeldung(krankmeldungId);

        // Zugehörige Vertretungen löschen
        const einsaetze = DataService.getEinsaetzeFuerMitarbeiter(mitarbeiterId);
        einsaetze.forEach(einsatz => {
            const vertretungen = DataService.getVertretungenFuerEinsatz(einsatz.id);
            vertretungen.forEach(v => {
                // Nur Vertretungen löschen die im Krankheitszeitraum liegen
                if (Helpers.isDateInRange(v.von, krankmeldung.von, krankmeldung.bis)) {
                    DataService.deleteVertretung(v.id);
                }
            });
        });

        // Mitarbeiter-Status zurücksetzen falls keine andere aktive Krankmeldung
        const andereKrankmeldungen = DataService.getAllKrankmeldungen()
            .filter(k => k.mitarbeiterId === mitarbeiterId && k.isActiveOnDate(Helpers.today()));

        if (andereKrankmeldungen.length === 0) {
            const mitarbeiter = DataService.getMitarbeiterById(mitarbeiterId);
            if (mitarbeiter && mitarbeiter.status === 'krank') {
                mitarbeiter.status = 'aktiv';
                DataService.saveMitarbeiter(mitarbeiter);
            }
        }

        return true;
    },

    /**
     * Erstellt eine Vertretung für einen Einsatz während einer Krankmeldung
     */
    vertretungErstellen(einsatzId, vertretenderMitarbeiterId, von, bis) {
        const vertretung = new Vertretung(null, einsatzId, vertretenderMitarbeiterId, von, bis);
        DataService.saveVertretung(vertretung);
        return vertretung;
    },

    /**
     * Gibt Statistiken für das Dashboard zurück
     */
    getDashboardStats(datum = Helpers.today()) {
        const mitarbeiter = DataService.getAllMitarbeiter();
        const objekte = DataService.getAllObjekte();
        const aktiveKrankmeldungen = this.getAktiveKrankmeldungen(datum);
        const aktiveVertretungen = this.getAktiveVertretungen(datum);
        const kommendeEvents = this.getAlleKommendenEvents(7);
        const unbesetzt = this.getUnbesetzteObjekte(datum);

        return {
            totalMitarbeiter: mitarbeiter.length,
            aktiveMitarbeiter: mitarbeiter.filter(m => m.status === 'aktiv').length,
            krankeMitarbeiter: aktiveKrankmeldungen.length,
            totalObjekte: objekte.length,
            aktiveVertretungen: aktiveVertretungen.length,
            kommendeEvents: kommendeEvents.length,
            unbesetzteObjekte: unbesetzt.length
        };
    }
};

window.PlanungsService = PlanungsService;
