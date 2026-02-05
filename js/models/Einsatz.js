/**
 * Einsatz Model
 * Verbindet Mitarbeiter mit Objekten für reguläre Einsätze
 */
class Einsatz {
    constructor(id, mitarbeiterId, objektId, startDatum, endDatum = null, typ = 'regulaer', startZeit = null, endZeit = null, wochentage = null) {
        this.id = id || Helpers.generateId();
        this.mitarbeiterId = mitarbeiterId;
        this.objektId = objektId;
        this.startDatum = startDatum;
        this.endDatum = endDatum; // null = laufend/unbefristet
        this.typ = typ; // 'regulaer'
        this.startZeit = startZeit; // z.B. "08:00"
        this.endZeit = endZeit; // z.B. "12:00"
        this.wochentage = wochentage; // z.B. ["Mo", "Mi", "Fr"] oder null = täglich
    }

    /**
     * Prüft ob der Einsatz an einem bestimmten Datum aktiv ist
     */
    isActiveOnDate(date) {
        return Helpers.isDateInRange(date, this.startDatum, this.endDatum);
    }

    /**
     * Formatierte Zeitanzeige
     */
    getZeitbereich() {
        if (this.startZeit && this.endZeit) {
            return `${this.startZeit} - ${this.endZeit}`;
        } else if (this.startZeit) {
            return `ab ${this.startZeit}`;
        } else if (this.endZeit) {
            return `bis ${this.endZeit}`;
        }
        return 'keine Zeitangabe';
    }

    /**
     * Formatierte Wochentage
     */
    getWochentageText() {
        if (!this.wochentage || this.wochentage.length === 0 || this.wochentage.length === 7) {
            return 'täglich';
        }
        return this.wochentage.join(', ');
    }

    /**
     * Erstellt eine Einsatz-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Einsatz(
            obj.id,
            obj.mitarbeiterId,
            obj.objektId,
            obj.startDatum,
            obj.endDatum,
            obj.typ,
            obj.startZeit || null,
            obj.endZeit || null,
            obj.wochentage || null
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            mitarbeiterId: this.mitarbeiterId,
            objektId: this.objektId,
            startDatum: this.startDatum,
            endDatum: this.endDatum,
            typ: this.typ,
            startZeit: this.startZeit,
            endZeit: this.endZeit,
            wochentage: this.wochentage
        };
    }
}

window.Einsatz = Einsatz;
