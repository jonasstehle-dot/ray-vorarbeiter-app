/**
 * Reinigungsplaner - Haupt-Applikation
 * Steuert Navigation, Modal-Handling und verbindet Views mit Services
 */
const App = {
    currentView: 'dashboard',

    /**
     * Initialisiert die Applikation
     */
    init() {
        // Aktuelles Datum in Header setzen
        this.updateDateDisplay();

        // Navigation initialisieren
        this.initNavigation();

        // Modal-Handler initialisieren
        this.initModal();

        // Demo-Daten Button
        document.getElementById('loadDemoData').addEventListener('click', () => {
            if (confirm('Alle bestehenden Daten werden durch Demo-Daten ersetzt. Fortfahren?')) {
                Beispieldaten.load();
                this.refresh();
            }
        });

        // Initial-View rendern
        this.navigate('dashboard');
    },

    /**
     * Aktualisiert die Datumsanzeige im Header
     */
    updateDateDisplay() {
        const dateEl = document.getElementById('currentDate');
        dateEl.textContent = Helpers.formatDateWithDay(new Date());
    },

    /**
     * Initialisiert die Sidebar-Navigation
     */
    initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                this.navigate(view);
            });
        });
    },

    /**
     * Navigiert zu einer View
     */
    navigate(viewName) {
        this.currentView = viewName;

        // Nav-Items aktualisieren
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.view === viewName);
        });

        // Titel aktualisieren
        const titles = {
            dashboard: 'Dashboard',
            mitarbeiter: 'Mitarbeiter',
            objekte: 'Objekte',
            einsaetze: 'Einsätze',
            events: 'Events'
        };
        document.getElementById('page-title').textContent = titles[viewName] || 'Dashboard';

        // View rendern
        this.refresh();
    },

    /**
     * Aktualisiert die aktuelle View
     */
    refresh() {
        const contentArea = document.getElementById('contentArea');

        switch (this.currentView) {
            case 'dashboard':
                contentArea.innerHTML = DashboardView.render();
                break;
            case 'mitarbeiter':
                contentArea.innerHTML = MitarbeiterView.render();
                break;
            case 'objekte':
                contentArea.innerHTML = ObjekteView.render();
                break;
            case 'einsaetze':
                contentArea.innerHTML = EinsaetzeView.render();
                break;
            case 'events':
                contentArea.innerHTML = EventsView.render();
                break;
            default:
                contentArea.innerHTML = DashboardView.render();
        }
    },

    // ==========================================
    // Modal-Handling
    // ==========================================

    initModal() {
        const overlay = document.getElementById('modalOverlay');
        const closeBtn = document.getElementById('modalClose');

        // Schließen bei Klick auf Overlay
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeModal();
            }
        });

        // Schließen bei Klick auf X
        closeBtn.addEventListener('click', () => {
            this.closeModal();
        });

        // Schließen bei ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    },

    openModal(title, content) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('modalOverlay').classList.add('active');
    },

    closeModal() {
        document.getElementById('modalOverlay').classList.remove('active');
        document.getElementById('modalOverlay').classList.remove('modal-wide');
    },

    // ==========================================
    // Mitarbeiter CRUD
    // ==========================================

    showMitarbeiterModal(id = null) {
        const mitarbeiter = id ? DataService.getMitarbeiterById(id) : null;
        const title = mitarbeiter ? 'Mitarbeiter bearbeiten' : 'Neuer Mitarbeiter';
        this.openModal(title, MitarbeiterView.renderForm(mitarbeiter));
    },

    saveMitarbeiter(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const mitarbeiter = new Mitarbeiter(
            formData.get('id') || null,
            formData.get('name'),
            formData.get('status'),
            formData.get('notizen'),
            formData.get('qualifikationen'),
            formData.get('adresse') // NEU: Adresse hinzugefügt
        );

        DataService.saveMitarbeiter(mitarbeiter);
        this.closeModal();
        this.refresh();
        Helpers.showToast('Mitarbeiter gespeichert', 'success');
    },

    deleteMitarbeiter(id) {
        if (!confirm('Mitarbeiter wirklich löschen? Zugehörige Einsätze bleiben erhalten.')) return;

        DataService.deleteMitarbeiter(id);
        this.refresh();
        Helpers.showToast('Mitarbeiter gelöscht', 'success');
    },

    /**
     * NEU: Zeigt den Wochenplan eines Mitarbeiters
     */
    showMitarbeiterZeitplan(mitarbeiterId) {
        const mitarbeiter = DataService.getMitarbeiterById(mitarbeiterId);
        if (!mitarbeiter) return;

        // Modal-Overlay mit extra Klasse für breiteres Modal
        document.getElementById('modalOverlay').classList.add('modal-wide');
        this.openModal(`📅 Zeitplan: ${mitarbeiter.name}`, MitarbeiterView.renderZeitplan(mitarbeiterId));
    },

    // ==========================================
    // Objekt CRUD
    // ==========================================

    showObjektModal(id = null) {
        const objekt = id ? DataService.getObjektById(id) : null;
        const title = objekt ? 'Objekt bearbeiten' : 'Neues Objekt';
        this.openModal(title, ObjekteView.renderForm(objekt));
    },

    saveObjekt(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const objekt = new Objekt(
            formData.get('id') || null,
            formData.get('name'),
            formData.get('adresse'),
            formData.get('beschreibung')
        );

        DataService.saveObjekt(objekt);
        this.closeModal();
        this.refresh();
        Helpers.showToast('Objekt gespeichert', 'success');
    },

    /**
     * NEU: Zeigt den Wochenplan eines Objekts
     */
    showObjektZeitplan(objektId) {
        const objekt = DataService.getObjektById(objektId);
        if (!objekt) return;

        document.getElementById('modalOverlay').classList.add('modal-wide');
        this.openModal(`📅 Wochenplan: ${objekt.name}`, ObjekteView.renderZeitplan(objektId));
    },

    deleteObjekt(id) {
        if (!confirm('Objekt wirklich löschen? Zugehörige Einsätze und Events werden ebenfalls gelöscht.')) return;

        // Zugehörige Einsätze löschen
        const einsaetze = DataService.getEinsaetzeFuerObjekt(id);
        einsaetze.forEach(e => DataService.deleteEinsatz(e.id));

        // Zugehörige Events löschen
        const events = DataService.getEventsFuerObjekt(id);
        events.forEach(e => DataService.deleteEvent(e.id));

        DataService.deleteObjekt(id);
        this.refresh();
        Helpers.showToast('Objekt gelöscht', 'success');
    },

    // ==========================================
    // Einsatz CRUD
    // ==========================================

    showEinsatzModal(id = null, preselectedObjektId = null) {
        const einsatz = id ? DataService.getEinsatzById(id) : null;
        const title = einsatz ? 'Einsatz bearbeiten' : 'Neuer Einsatz';
        this.openModal(title, EinsaetzeView.renderForm(einsatz, preselectedObjektId));
    },

    saveEinsatz(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        // Wochentage als Array sammeln
        const wochentage = formData.getAll('wochentage');

        const einsatz = new Einsatz(
            formData.get('id') || null,
            formData.get('mitarbeiterId'),
            formData.get('objektId'),
            formData.get('startDatum'),
            formData.get('endDatum') || null,
            'regulaer',
            formData.get('startZeit') || null,
            formData.get('endZeit') || null,
            wochentage.length > 0 ? wochentage : null
        );

        DataService.saveEinsatz(einsatz);
        this.closeModal();
        this.refresh();
        Helpers.showToast('Einsatz gespeichert', 'success');
    },

    deleteEinsatz(id) {
        if (!confirm('Einsatz wirklich löschen?')) return;

        // Zugehörige Vertretungen löschen
        const vertretungen = DataService.getVertretungenFuerEinsatz(id);
        vertretungen.forEach(v => DataService.deleteVertretung(v.id));

        DataService.deleteEinsatz(id);
        this.refresh();
        Helpers.showToast('Einsatz gelöscht', 'success');
    },

    // ==========================================
    // Event CRUD
    // ==========================================

    showEventModal(id = null) {
        const event = id ? DataService.getAllEvents().find(e => e.id === id) : null;
        const title = event ? 'Event bearbeiten' : 'Neues Event';
        this.openModal(title, EventsView.renderForm(event));
    },

    saveEvent(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        const event = new Event(
            formData.get('id') || null,
            formData.get('objektId'),
            formData.get('eventTyp'),
            formData.get('datum'),
            formData.get('bis') || null,
            formData.get('mitarbeiterId') || null,
            formData.get('notizen')
        );

        DataService.saveEvent(event);
        this.closeModal();
        this.refresh();
        Helpers.showToast('Event gespeichert', 'success');
    },

    deleteEvent(id) {
        if (!confirm('Event wirklich löschen?')) return;

        DataService.deleteEvent(id);
        this.refresh();
        Helpers.showToast('Event gelöscht', 'success');
    },

    // ==========================================
    // Krankmeldung & Vertretung
    // ==========================================

    showKrankmeldungModal(mitarbeiterId = null) {
        const mitarbeiter = DataService.getAllMitarbeiter().filter(m => m.status === 'aktiv');
        const heute = Helpers.today();
        const bisDefault = Helpers.addDays(heute, 3);

        const content = `
            <form id="krankmeldungForm" onsubmit="App.saveKrankmeldung(event)">
                <div class="form-group">
                    <label for="mitarbeiterId">Mitarbeiter *</label>
                    <select id="mitarbeiterId" name="mitarbeiterId" class="form-control" required>
                        <option value="">-- Mitarbeiter wählen --</option>
                        ${mitarbeiter.map(m => `
                            <option value="${m.id}" ${mitarbeiterId === m.id ? 'selected' : ''}>
                                ${Helpers.escapeHtml(m.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="von">Von *</label>
                        <input type="date" id="von" name="von" class="form-control" 
                            value="${heute}" required>
                    </div>

                    <div class="form-group">
                        <label for="bis">Bis *</label>
                        <input type="date" id="bis" name="bis" class="form-control" 
                            value="${bisDefault}" required>
                    </div>
                </div>

                <div class="form-group">
                    <label for="notizen">Notizen</label>
                    <textarea id="notizen" name="notizen" class="form-control" rows="2"
                        placeholder="z.B. Grund der Krankmeldung"></textarea>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-danger">Krank melden</button>
                </div>
            </form>
        `;

        this.openModal('Krankmeldung erfassen', content);
    },

    saveKrankmeldung(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const mitarbeiterId = formData.get('mitarbeiterId');
        const von = formData.get('von');
        const bis = formData.get('bis');
        const notizen = formData.get('notizen');

        // Krankmeldung erstellen (inkl. Status-Update)
        PlanungsService.mitarbeiterKrankmelden(mitarbeiterId, von, bis, notizen);

        this.closeModal();
        this.refresh();
        Helpers.showToast('Krankmeldung erfasst', 'success');
    },

    /**
     * NEU: Krankmeldung aufheben
     */
    aufhebenKrankmeldung(krankmeldungId) {
        if (!confirm('Krankmeldung wirklich aufheben? Zugehörige Vertretungen werden ebenfalls entfernt.')) return;

        PlanungsService.krankmeldungAufheben(krankmeldungId);
        this.refresh();
        Helpers.showToast('Krankmeldung aufgehoben', 'success');
    },

    showVertretungModal(krankMitarbeiterId, von, bis) {
        // Alle Einsätze des kranken Mitarbeiters finden
        const einsaetze = DataService.getEinsaetzeFuerMitarbeiter(krankMitarbeiterId);
        const aktiveEinsaetze = einsaetze.filter(e => e.isActiveOnDate(von));

        if (aktiveEinsaetze.length === 0) {
            Helpers.showToast('Keine aktiven Einsätze zum Vertreten gefunden', 'warning');
            return;
        }

        // Für jeden Einsatz passende Mitarbeiter mit Vorschlägen holen
        const content = `
            <form id="vertretungForm" onsubmit="App.saveVertretungen(event)">
                <input type="hidden" name="von" value="${von}">
                <input type="hidden" name="bis" value="${bis}">
                
                <div class="alert alert-info">
                    <span>ℹ️</span>
                    <span>Vertretungszeitraum: ${Helpers.formatDate(von)} - ${Helpers.formatDate(bis)}</span>
                </div>

                ${aktiveEinsaetze.map((e, index) => {
            const objekt = DataService.getObjektById(e.objektId);
            const vorschlaege = PlanungsService.getMitarbeiterVorschlaegeFuerObjekt(e.objektId, krankMitarbeiterId);

            return `
                        <div class="form-group">
                            <label>Vertretung für: 🏢 ${Helpers.escapeHtml(objekt?.name)}</label>
                            <input type="hidden" name="einsatzId_${index}" value="${e.id}">
                            <select name="vertreterId_${index}" class="form-control">
                                <option value="">-- Keine Vertretung --</option>
                                ${vorschlaege.map(v => `
                                    <option value="${v.mitarbeiter.id}" ${v.tags.includes('krank') ? 'disabled' : ''}>
                                        ${Helpers.escapeHtml(v.mitarbeiter.name)}
                                        ${v.tags.length > 0 ? ` (${v.tags.join(', ')})` : ''}
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                    `;
        }).join('')}

                <input type="hidden" name="anzahlEinsaetze" value="${aktiveEinsaetze.length}">

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">Vertretungen speichern</button>
                </div>
            </form>
        `;

        this.openModal('Vertretungen planen', content);
    },

    showVertretungModalForEinsatz(einsatzId, vertretungId = null) {
        const einsatz = DataService.getEinsatzById(einsatzId);
        if (!einsatz) return;

        const krankmeldung = PlanungsService.getAktiveKrankmeldung(einsatz.mitarbeiterId);
        if (!krankmeldung) {
            Helpers.showToast('Keine aktive Krankmeldung gefunden', 'warning');
            return;
        }

        const objekt = DataService.getObjektById(einsatz.objektId);
        const vorschlaege = PlanungsService.getMitarbeiterVorschlaegeFuerObjekt(einsatz.objektId, einsatz.mitarbeiterId);

        // Wenn eine Vertretung bearbeitet wird, diese laden
        const bestehendeVertretung = vertretungId ?
            DataService.getAllVertretungen().find(v => v.id === vertretungId) : null;

        const content = `
            <form id="vertretungEinzelForm" onsubmit="App.saveVertretungEinzel(event)">
                <input type="hidden" name="einsatzId" value="${einsatzId}">
                <input type="hidden" name="vertretungId" value="${vertretungId || ''}">
                <input type="hidden" name="von" value="${bestehendeVertretung?.von || krankmeldung.von}">
                <input type="hidden" name="bis" value="${bestehendeVertretung?.bis || krankmeldung.bis}">
                
                <div class="alert alert-info">
                    <span>ℹ️</span>
                    <span>Vertretung für 🏢 ${Helpers.escapeHtml(objekt?.name)}<br>
                    Zeitraum: ${Helpers.formatDate(bestehendeVertretung?.von || krankmeldung.von)} - ${Helpers.formatDate(bestehendeVertretung?.bis || krankmeldung.bis)}</span>
                </div>

                <div class="form-group">
                    <label for="vertreterId">Vertretender Mitarbeiter *</label>
                    <select id="vertreterId" name="vertreterId" class="form-control" required>
                        <option value="">-- Mitarbeiter wählen --</option>
                        ${vorschlaege.map(v => `
                            <option value="${v.mitarbeiter.id}" 
                                ${v.tags.includes('krank') ? 'disabled' : ''}
                                ${bestehendeVertretung?.vertretenderMitarbeiterId === v.mitarbeiter.id ? 'selected' : ''}>
                                ${Helpers.escapeHtml(v.mitarbeiter.name)}
                                ${v.tags.length > 0 ? ` (${v.tags.join(', ')})` : ''}
                            </option>
                        `).join('')}
                    </select>
                    <small style="color: var(--text-muted); font-size: 0.75rem; margin-top: 4px; display: block;">
                        💡 Mitarbeiter mit "bereits vor Ort" oder "gleiche PLZ" werden bevorzugt angezeigt
                    </small>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">${vertretungId ? 'Ändern' : 'Speichern'}</button>
                </div>
            </form>
        `;

        this.openModal(vertretungId ? 'Vertretung bearbeiten' : 'Vertretung planen', content);
    },

    /**
     * NEU: Vertretung bearbeiten
     */
    showVertretungEditModal(vertretungId) {
        const vertretung = DataService.getAllVertretungen().find(v => v.id === vertretungId);
        if (!vertretung) return;

        this.showVertretungModalForEinsatz(vertretung.einsatzId, vertretungId);
    },

    /**
     * NEU: Vertretung löschen
     */
    deleteVertretung(vertretungId) {
        if (!confirm('Vertretung wirklich löschen?')) return;

        DataService.deleteVertretung(vertretungId);
        this.refresh();
        Helpers.showToast('Vertretung gelöscht', 'success');
    },

    saveVertretungen(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const von = formData.get('von');
        const bis = formData.get('bis');
        const anzahl = parseInt(formData.get('anzahlEinsaetze'));

        let count = 0;
        for (let i = 0; i < anzahl; i++) {
            const einsatzId = formData.get(`einsatzId_${i}`);
            const vertreterId = formData.get(`vertreterId_${i}`);

            if (vertreterId) {
                PlanungsService.vertretungErstellen(einsatzId, vertreterId, von, bis);
                count++;
            }
        }

        this.closeModal();
        this.refresh();

        if (count > 0) {
            Helpers.showToast(`${count} Vertretung(en) gespeichert`, 'success');
        } else {
            Helpers.showToast('Keine Vertretungen ausgewählt', 'warning');
        }
    },

    saveVertretungEinzel(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        const einsatzId = formData.get('einsatzId');
        const vertreterId = formData.get('vertreterId');
        const von = formData.get('von');
        const bis = formData.get('bis');
        const vertretungId = formData.get('vertretungId');

        // Wenn existierende Vertretung bearbeitet wird, erst löschen
        if (vertretungId) {
            DataService.deleteVertretung(vertretungId);
        }

        PlanungsService.vertretungErstellen(einsatzId, vertreterId, von, bis);

        this.closeModal();
        this.refresh();
        Helpers.showToast('Vertretung gespeichert', 'success');
    }
};

// App starten wenn DOM bereit
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

window.App = App;
