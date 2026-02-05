/**
 * Event Model
 * Sonderaufgaben wie Wäschetausch, Kontrollen, etc.
 */
class Event {
    constructor(id, objektId, eventTyp, datum, bis = null, mitarbeiterId = null, notizen = '') {
        this.id = id || Helpers.generateId();
        this.objektId = objektId;
        this.eventTyp = eventTyp; // 'waeschetausch', 'kontrolle', 'sonderreinigung', 'lieferung', 'sonstiges'
        this.datum = datum;
        this.bis = bis; // Optional für Zeiträume
        this.mitarbeiterId = mitarbeiterId; // Optional: zugewiesener Mitarbeiter
        this.notizen = notizen;
    }

    /**
     * Prüft ob das Event an einem bestimmten Datum stattfindet
     */
    isOnDate(date) {
        if (this.bis) {
            return Helpers.isDateInRange(date, this.datum, this.bis);
        }
        const d1 = new Date(date).toDateString();
        const d2 = new Date(this.datum).toDateString();
        return d1 === d2;
    }

    /**
     * Gibt das Icon für den Event-Typ zurück
     */
    getIcon() {
        return Helpers.eventTypes[this.eventTyp]?.icon || '📝';
    }

    /**
     * Gibt das Label für den Event-Typ zurück
     */
    getLabel() {
        return Helpers.eventTypes[this.eventTyp]?.label || 'Sonstiges';
    }

    /**
     * Erstellt eine Event-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Event(
            obj.id,
            obj.objektId,
            obj.eventTyp,
            obj.datum,
            obj.bis,
            obj.mitarbeiterId,
            obj.notizen
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            objektId: this.objektId,
            eventTyp: this.eventTyp,
            datum: this.datum,
            bis: this.bis,
            mitarbeiterId: this.mitarbeiterId,
            notizen: this.notizen
        };
    }
}

window.Event = Event;
