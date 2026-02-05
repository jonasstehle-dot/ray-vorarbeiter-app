/**
 * Objekt Model
 * Repräsentiert ein Gebäude/Kundenobjekt
 */
class Objekt {
    constructor(id, name, adresse = '', beschreibung = '') {
        this.id = id || Helpers.generateId();
        this.name = name;
        this.adresse = adresse;
        this.beschreibung = beschreibung;
    }

    /**
     * Erstellt eine Objekt-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Objekt(
            obj.id,
            obj.name,
            obj.adresse,
            obj.beschreibung
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            name: this.name,
            adresse: this.adresse,
            beschreibung: this.beschreibung
        };
    }
}

window.Objekt = Objekt;
