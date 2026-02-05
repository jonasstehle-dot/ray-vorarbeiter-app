/**
 * Krankmeldung Model
 * Erfasst Krankheitszeiträume von Mitarbeitern
 */
class Krankmeldung {
    constructor(id, mitarbeiterId, von, bis, notizen = '') {
        this.id = id || Helpers.generateId();
        this.mitarbeiterId = mitarbeiterId;
        this.von = von;
        this.bis = bis;
        this.notizen = notizen;
    }

    /**
     * Prüft ob die Krankmeldung an einem bestimmten Datum aktiv ist
     */
    isActiveOnDate(date) {
        return Helpers.isDateInRange(date, this.von, this.bis);
    }

    /**
     * Erstellt eine Krankmeldung-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Krankmeldung(
            obj.id,
            obj.mitarbeiterId,
            obj.von,
            obj.bis,
            obj.notizen
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            mitarbeiterId: this.mitarbeiterId,
            von: this.von,
            bis: this.bis,
            notizen: this.notizen
        };
    }
}

window.Krankmeldung = Krankmeldung;
