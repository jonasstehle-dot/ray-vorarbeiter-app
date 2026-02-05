/**
 * EinsaetzeView
 * Übersicht und Verwaltung der Mitarbeiter-Objekt-Zuordnungen
 */
const EinsaetzeView = {
    render() {
        const einsaetze = DataService.getAllEinsaetze();
        const heute = Helpers.today();

        return `
            <div class="section-header">
                <h2 class="section-title">Alle Einsätze</h2>
                <button class="btn btn-primary" onclick="App.showEinsatzModal()">
                    + Neuer Einsatz
                </button>
            </div>

            ${einsaetze.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <h3>Keine Einsätze vorhanden</h3>
                    <p>Ordnen Sie Mitarbeiter Objekten zu, um Einsätze zu erstellen.</p>
                </div>
            ` : `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Mitarbeiter</th>
                                <th>Objekt</th>
                                <th>Zeitraum</th>
                                <th>Arbeitszeit</th>
                                <th>Wochentage</th>
                                <th>Status</th>
                                <th>Aktionen</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${einsaetze.map(e => {
            const mitarbeiter = DataService.getMitarbeiterById(e.mitarbeiterId);
            const objekt = DataService.getObjektById(e.objektId);
            const isActive = e.isActiveOnDate(heute);
            const istKrank = PlanungsService.istMitarbeiterKrank(e.mitarbeiterId, heute);
            const vertretung = PlanungsService.getAktiveVertretungFuerEinsatz(e.id, heute);
            const vertreter = vertretung ? DataService.getMitarbeiterById(vertretung.vertretenderMitarbeiterId) : null;

            let statusBadge = '';
            if (!isActive) {
                statusBadge = '<span class="badge badge-warning">Inaktiv</span>';
            } else if (istKrank && vertretung) {
                statusBadge = `<span class="badge badge-info">Vertretung: ${Helpers.escapeHtml(vertreter?.name)}</span>`;
            } else if (istKrank) {
                statusBadge = '<span class="badge badge-danger">Unbesetzt (krank)</span>';
            } else {
                statusBadge = '<span class="badge badge-success">Aktiv</span>';
            }

            return `
                                    <tr>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                                                <div class="list-item-avatar">${Helpers.getInitials(mitarbeiter?.name)}</div>
                                                <span>${Helpers.escapeHtml(mitarbeiter?.name || 'Unbekannt')}</span>
                                            </div>
                                        </td>
                                        <td>🏢 ${Helpers.escapeHtml(objekt?.name || 'Unbekannt')}</td>
                                        <td>
                                            ${Helpers.formatDate(e.startDatum)} - ${e.endDatum ? Helpers.formatDate(e.endDatum) : 'laufend'}
                                        </td>
                                        <td>
                                            <span class="badge badge-neutral">🕐 ${e.getZeitbereich()}</span>
                                        </td>
                                        <td>
                                            <span style="font-size: 0.8rem; color: var(--text-secondary);">${e.getWochentageText()}</span>
                                        </td>
                                        <td>${statusBadge}</td>
                                        <td>
                                            <div class="list-item-actions">
                                                <button class="btn-icon" onclick="App.showEinsatzModal('${e.id}')" title="Bearbeiten">✏️</button>
                                                ${istKrank && !vertretung ? `
                                                    <button class="btn-icon" onclick="App.showVertretungModalForEinsatz('${e.id}')" title="Vertretung planen">🔄</button>
                                                ` : ''}
                                                <button class="btn-icon" onclick="App.deleteEinsatz('${e.id}')" title="Löschen">🗑️</button>
                                            </div>
                                        </td>
                                    </tr>
                                `;
        }).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        `;
    },

    renderForm(einsatz = null, preselectedObjektId = null) {
        const isEdit = einsatz !== null;
        const mitarbeiter = DataService.getAllMitarbeiter().filter(m => m.status === 'aktiv');
        const objekte = DataService.getAllObjekte();

        const wochentage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
        const selectedWochentage = einsatz?.wochentage || [];

        return `
            <form id="einsatzForm" onsubmit="App.saveEinsatz(event)">
                <input type="hidden" name="id" value="${isEdit ? einsatz.id : ''}">
                
                <div class="form-group">
                    <label for="mitarbeiterId">Mitarbeiter *</label>
                    <select id="mitarbeiterId" name="mitarbeiterId" class="form-control" required>
                        <option value="">-- Mitarbeiter wählen --</option>
                        ${mitarbeiter.map(m => `
                            <option value="${m.id}" ${isEdit && einsatz.mitarbeiterId === m.id ? 'selected' : ''}>
                                ${Helpers.escapeHtml(m.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-group">
                    <label for="objektId">Objekt *</label>
                    <select id="objektId" name="objektId" class="form-control" required>
                        <option value="">-- Objekt wählen --</option>
                        ${objekte.map(o => `
                            <option value="${o.id}" ${(isEdit && einsatz.objektId === o.id) ||
                (!isEdit && preselectedObjektId === o.id) ? 'selected' : ''}>
                                ${Helpers.escapeHtml(o.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="startDatum">Start-Datum *</label>
                        <input type="date" id="startDatum" name="startDatum" class="form-control" 
                            value="${isEdit ? einsatz.startDatum : Helpers.today()}" required>
                    </div>

                    <div class="form-group">
                        <label for="endDatum">End-Datum</label>
                        <input type="date" id="endDatum" name="endDatum" class="form-control" 
                            value="${isEdit && einsatz.endDatum ? einsatz.endDatum : ''}"
                            placeholder="Leer = laufend">
                        <small style="color: var(--text-muted); font-size: 0.75rem;">Leer lassen für unbefristete Zuordnung</small>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="startZeit">Arbeitszeit von</label>
                        <input type="time" id="startZeit" name="startZeit" class="form-control" 
                            value="${isEdit && einsatz.startZeit ? einsatz.startZeit : ''}">
                    </div>

                    <div class="form-group">
                        <label for="endZeit">Arbeitszeit bis</label>
                        <input type="time" id="endZeit" name="endZeit" class="form-control" 
                            value="${isEdit && einsatz.endZeit ? einsatz.endZeit : ''}">
                    </div>
                </div>

                <div class="form-group">
                    <label>Wochentage</label>
                    <div class="wochentage-container">
                        ${wochentage.map(tag => `
                            <label class="wochentag-checkbox">
                                <input type="checkbox" name="wochentage" value="${tag}" 
                                    ${selectedWochentage.includes(tag) || (!isEdit && selectedWochentage.length === 0) ? 'checked' : ''}>
                                <span>${tag}</span>
                            </label>
                        `).join('')}
                    </div>
                    <small style="color: var(--text-muted); font-size: 0.75rem;">Alle auswählen = täglich</small>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Speichern' : 'Erstellen'}</button>
                </div>
            </form>
        `;
    }
};

window.EinsaetzeView = EinsaetzeView;
