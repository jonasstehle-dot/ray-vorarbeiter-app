/**
 * DataService
 * Verwaltet die Datenpersistenz mit LocalStorage
 */
const DataService = {
    // LocalStorage Keys
    KEYS: {
        MITARBEITER: 'reinigungsplaner_mitarbeiter',
        OBJEKTE: 'reinigungsplaner_objekte',
        EINSAETZE: 'reinigungsplaner_einsaetze',
        KRANKMELDUNGEN: 'reinigungsplaner_krankmeldungen',
        VERTRETUNGEN: 'reinigungsplaner_vertretungen',
        EVENTS: 'reinigungsplaner_events'
    },

    /**
     * Speichert Daten im LocalStorage
     */
    save(key, data) {
        try {
            const jsonData = JSON.stringify(data.map(item =>
                typeof item.toObject === 'function' ? item.toObject() : item
            ));
            localStorage.setItem(key, jsonData);
            return true;
        } catch (e) {
            console.error('Fehler beim Speichern:', e);
            return false;
        }
    },

    /**
     * Lädt Daten aus dem LocalStorage
     */
    load(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Fehler beim Laden:', e);
            return [];
        }
    },

    /**
     * Löscht alle Daten
     */
    clearAll() {
        Object.values(this.KEYS).forEach(key => localStorage.removeItem(key));
    },

    // ==========================================
    // Mitarbeiter CRUD
    // ==========================================

    getAllMitarbeiter() {
        return this.load(this.KEYS.MITARBEITER).map(m => Mitarbeiter.fromObject(m));
    },

    getMitarbeiterById(id) {
        return this.getAllMitarbeiter().find(m => m.id === id);
    },

    saveMitarbeiter(mitarbeiter) {
        const all = this.getAllMitarbeiter();
        const index = all.findIndex(m => m.id === mitarbeiter.id);

        if (index >= 0) {
            all[index] = mitarbeiter;
        } else {
            all.push(mitarbeiter);
        }

        return this.save(this.KEYS.MITARBEITER, all);
    },

    deleteMitarbeiter(id) {
        const all = this.getAllMitarbeiter().filter(m => m.id !== id);
        return this.save(this.KEYS.MITARBEITER, all);
    },

    // ==========================================
    // Objekte CRUD
    // ==========================================

    getAllObjekte() {
        return this.load(this.KEYS.OBJEKTE).map(o => Objekt.fromObject(o));
    },

    getObjektById(id) {
        return this.getAllObjekte().find(o => o.id === id);
    },

    saveObjekt(objekt) {
        const all = this.getAllObjekte();
        const index = all.findIndex(o => o.id === objekt.id);

        if (index >= 0) {
            all[index] = objekt;
        } else {
            all.push(objekt);
        }

        return this.save(this.KEYS.OBJEKTE, all);
    },

    deleteObjekt(id) {
        const all = this.getAllObjekte().filter(o => o.id !== id);
        return this.save(this.KEYS.OBJEKTE, all);
    },

    // ==========================================
    // Einsätze CRUD
    // ==========================================

    getAllEinsaetze() {
        return this.load(this.KEYS.EINSAETZE).map(e => Einsatz.fromObject(e));
    },

    getEinsatzById(id) {
        return this.getAllEinsaetze().find(e => e.id === id);
    },

    getEinsaetzeFuerObjekt(objektId) {
        return this.getAllEinsaetze().filter(e => e.objektId === objektId);
    },

    getEinsaetzeFuerMitarbeiter(mitarbeiterId) {
        return this.getAllEinsaetze().filter(e => e.mitarbeiterId === mitarbeiterId);
    },

    saveEinsatz(einsatz) {
        const all = this.getAllEinsaetze();
        const index = all.findIndex(e => e.id === einsatz.id);

        if (index >= 0) {
            all[index] = einsatz;
        } else {
            all.push(einsatz);
        }

        return this.save(this.KEYS.EINSAETZE, all);
    },

    deleteEinsatz(id) {
        const all = this.getAllEinsaetze().filter(e => e.id !== id);
        return this.save(this.KEYS.EINSAETZE, all);
    },

    // ==========================================
    // Krankmeldungen CRUD
    // ==========================================

    getAllKrankmeldungen() {
        return this.load(this.KEYS.KRANKMELDUNGEN).map(k => Krankmeldung.fromObject(k));
    },

    getKrankmeldungenFuerMitarbeiter(mitarbeiterId) {
        return this.getAllKrankmeldungen().filter(k => k.mitarbeiterId === mitarbeiterId);
    },

    saveKrankmeldung(krankmeldung) {
        const all = this.getAllKrankmeldungen();
        const index = all.findIndex(k => k.id === krankmeldung.id);

        if (index >= 0) {
            all[index] = krankmeldung;
        } else {
            all.push(krankmeldung);
        }

        return this.save(this.KEYS.KRANKMELDUNGEN, all);
    },

    deleteKrankmeldung(id) {
        const all = this.getAllKrankmeldungen().filter(k => k.id !== id);
        return this.save(this.KEYS.KRANKMELDUNGEN, all);
    },

    // ==========================================
    // Vertretungen CRUD
    // ==========================================

    getAllVertretungen() {
        return this.load(this.KEYS.VERTRETUNGEN).map(v => Vertretung.fromObject(v));
    },

    getVertretungenFuerEinsatz(einsatzId) {
        return this.getAllVertretungen().filter(v => v.einsatzId === einsatzId);
    },

    saveVertretung(vertretung) {
        const all = this.getAllVertretungen();
        const index = all.findIndex(v => v.id === vertretung.id);

        if (index >= 0) {
            all[index] = vertretung;
        } else {
            all.push(vertretung);
        }

        return this.save(this.KEYS.VERTRETUNGEN, all);
    },

    deleteVertretung(id) {
        const all = this.getAllVertretungen().filter(v => v.id !== id);
        return this.save(this.KEYS.VERTRETUNGEN, all);
    },

    // ==========================================
    // Events CRUD
    // ==========================================

    getAllEvents() {
        return this.load(this.KEYS.EVENTS).map(e => Event.fromObject(e));
    },

    getEventsFuerObjekt(objektId) {
        return this.getAllEvents().filter(e => e.objektId === objektId);
    },

    saveEvent(event) {
        const all = this.getAllEvents();
        const index = all.findIndex(e => e.id === event.id);

        if (index >= 0) {
            all[index] = event;
        } else {
            all.push(event);
        }

        return this.save(this.KEYS.EVENTS, all);
    },

    deleteEvent(id) {
        const all = this.getAllEvents().filter(e => e.id !== id);
        return this.save(this.KEYS.EVENTS, all);
    }
};

window.DataService = DataService;
