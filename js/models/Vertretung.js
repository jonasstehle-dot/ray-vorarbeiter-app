/**
 * Vertretung Model
 * Erfasst wer einen kranken Mitarbeiter bei einem Einsatz vertritt
 */
class Vertretung {
    constructor(id, einsatzId, vertretenderMitarbeiterId, von, bis) {
        this.id = id || Helpers.generateId();
        this.einsatzId = einsatzId; // Referenz auf den Original-Einsatz
        this.vertretenderMitarbeiterId = vertretenderMitarbeiterId;
        this.von = von;
        this.bis = bis;
    }

    /**
     * Prüft ob die Vertretung an einem bestimmten Datum aktiv ist
     */
    isActiveOnDate(date) {
        return Helpers.isDateInRange(date, this.von, this.bis);
    }

    /**
     * Erstellt eine Vertretung-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Vertretung(
            obj.id,
            obj.einsatzId,
            obj.vertretenderMitarbeiterId,
            obj.von,
            obj.bis
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            einsatzId: this.einsatzId,
            vertretenderMitarbeiterId: this.vertretenderMitarbeiterId,
            von: this.von,
            bis: this.bis
        };
    }
}

window.Vertretung = Vertretung;
