/**
 * Mitarbeiter Model
 * Repräsentiert einen Mitarbeiter der Reinigungsfirma
 */
class Mitarbeiter {
    constructor(id, name, status = 'aktiv', notizen = '', qualifikationen = '', adresse = '') {
        this.id = id || Helpers.generateId();
        this.name = name;
        this.status = status; // 'aktiv', 'krank', 'inaktiv'
        this.notizen = notizen;
        this.qualifikationen = qualifikationen;
        this.adresse = adresse; // NEU: Wohnadresse des Mitarbeiters
    }

    /**
     * Erstellt eine Mitarbeiter-Instanz aus einem Plain Object
     */
    static fromObject(obj) {
        return new Mitarbeiter(
            obj.id,
            obj.name,
            obj.status,
            obj.notizen,
            obj.qualifikationen,
            obj.adresse || ''
        );
    }

    /**
     * Konvertiert zu Plain Object für JSON-Speicherung
     */
    toObject() {
        return {
            id: this.id,
            name: this.name,
            status: this.status,
            notizen: this.notizen,
            qualifikationen: this.qualifikationen,
            adresse: this.adresse
        };
    }
}

window.Mitarbeiter = Mitarbeiter;
