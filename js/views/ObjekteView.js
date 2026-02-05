/**
 * ObjekteView
 * CRUD-Oberfläche für Objekte (Gebäude/Kunden)
 */
const ObjekteView = {
    render() {
        const objekte = DataService.getAllObjekte();
        const heute = Helpers.today();

        return `
            <div class="section-header">
                <h2 class="section-title">Alle Objekte</h2>
                <button class="btn btn-primary" onclick="App.showObjektModal()">
                    + Neues Objekt
                </button>
            </div>

            ${objekte.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-state-icon">🏢</div>
                    <h3>Keine Objekte vorhanden</h3>
                    <p>Erstellen Sie das erste Objekt, um loszulegen.</p>
                </div>
            ` : `
                <div class="objekt-detail-grid">
                    ${objekte.map(objekt => {
            const einsaetze = DataService.getEinsaetzeFuerObjekt(objekt.id);
            const aktiveEinsaetze = einsaetze.filter(e => e.isActiveOnDate(heute));
            const mitarbeiterInfos = PlanungsService.getAktuelleMitarbeiterFuerObjekt(objekt.id, heute);
            const events = PlanungsService.getKommendeEventsFuerObjekt(objekt.id, 7);

            return `
                            <div class="card">
                                <div class="card-header">
                                    <span class="card-title clickable-name" onclick="App.showObjektZeitplan('${objekt.id}')" title="Wochenplan anzeigen">
                                        🏢 ${Helpers.escapeHtml(objekt.name)}
                                    </span>
                                    <div class="list-item-actions">
                                        <button class="btn-icon" onclick="App.showObjektZeitplan('${objekt.id}')" title="Wochenplan">📅</button>
                                        <button class="btn-icon" onclick="App.showObjektModal('${objekt.id}')" title="Bearbeiten">✏️</button>
                                        <button class="btn-icon" onclick="App.deleteObjekt('${objekt.id}')" title="Löschen">🗑️</button>
                                    </div>
                                </div>
                                <div class="card-body">
                                    ${objekt.adresse ? `
                                        <p style="margin-bottom: var(--spacing-sm);">
                                            <strong>📍 Adresse:</strong> ${Helpers.escapeHtml(objekt.adresse)}
                                        </p>
                                    ` : ''}
                                    ${objekt.beschreibung ? `
                                        <p style="margin-bottom: var(--spacing-sm); color: var(--text-secondary);">
                                            ${Helpers.escapeHtml(objekt.beschreibung)}
                                        </p>
                                    ` : ''}

                                    <div style="margin-top: var(--spacing-md);">
                                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-xs);">
                                            <strong style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">
                                                Zugeordnete Mitarbeiter (${aktiveEinsaetze.length})
                                            </strong>
                                            <button class="btn btn-secondary btn-sm" onclick="App.showEinsatzModal(null, '${objekt.id}')">
                                                + Zuordnung
                                            </button>
                                        </div>
                                        ${mitarbeiterInfos.length === 0 ? `
                                            <p style="color: var(--text-muted); font-size: 0.875rem;">Keine aktiven Zuordnungen</p>
                                        ` : `
                                            ${mitarbeiterInfos.map(info => {
                if (info.unbesetzt) {
                    return `
                                                    <div class="mitarbeiter-assignment" style="background: rgba(239, 68, 68, 0.1);">
                                                        <span style="color: var(--status-danger);">
                                                            ⚠️ ${Helpers.escapeHtml(info.originalMitarbeiter?.name)} (krank)
                                                        </span>
                                                        <button class="btn btn-secondary btn-sm" 
                                                            onclick="App.showVertretungModalForEinsatz('${info.einsatz.id}')">
                                                            Vertretung
                                                        </button>
                                                    </div>
                                                `;
                }
                return `
                                                <div class="mitarbeiter-assignment">
                                                    <span>
                                                        ${Helpers.escapeHtml(info.mitarbeiter?.name)}
                                                        ${info.istVertretung ? `<span class="vertretung-badge">vertritt ${Helpers.escapeHtml(info.originalMitarbeiter?.name)}</span>` : ''}
                                                    </span>
                                                    <button class="btn-icon" onclick="App.deleteEinsatz('${info.einsatz.id}')" title="Zuordnung entfernen">🗑️</button>
                                                </div>
                                            `;
            }).join('')}
                                        `}
                                    </div>

                                    ${events.length > 0 ? `
                                        <div style="margin-top: var(--spacing-md);">
                                            <strong style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">
                                                Anstehende Events
                                            </strong>
                                            ${events.map(e => {
                const eventInfo = Helpers.eventTypes[e.eventTyp] || Helpers.eventTypes.sonstiges;
                return `
                                                    <div class="mitarbeiter-assignment">
                                                        <span>${eventInfo.icon} ${eventInfo.label}</span>
                                                        <span style="font-size: 0.75rem; color: var(--text-muted);">${Helpers.formatDate(e.datum)}</span>
                                                    </div>
                                                `;
            }).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        `;
        }).join('')}
                </div>
            `}
        `;
    },

    renderForm(objekt = null) {
        const isEdit = objekt !== null;

        return `
            <form id="objektForm" onsubmit="App.saveObjekt(event)">
                <input type="hidden" name="id" value="${isEdit ? objekt.id : ''}">
                
                <div class="form-group">
                    <label for="name">Name *</label>
                    <input type="text" id="name" name="name" class="form-control" 
                        placeholder="z.B. Bürogebäude Musterstraße"
                        value="${isEdit ? Helpers.escapeHtml(objekt.name) : ''}" required>
                </div>

                <div class="form-group">
                    <label for="adresse">Adresse</label>
                    <input type="text" id="adresse" name="adresse" class="form-control" 
                        placeholder="z.B. Musterstraße 1, 12345 Stadt"
                        value="${isEdit ? Helpers.escapeHtml(objekt.adresse) : ''}">
                </div>

                <div class="form-group">
                    <label for="beschreibung">Beschreibung</label>
                    <textarea id="beschreibung" name="beschreibung" class="form-control" rows="3"
                        placeholder="Optionale Bemerkungen zum Objekt">${isEdit ? Helpers.escapeHtml(objekt.beschreibung) : ''}</textarea>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Speichern' : 'Erstellen'}</button>
                </div>
            </form>
        `;
    },

    /**
     * Rendert den visuellen Wochenkalender eines Objekts
     */
    renderZeitplan(objektId) {
        const objekt = DataService.getObjektById(objektId);
        if (!objekt) return '<p>Objekt nicht gefunden</p>';

        const heute = Helpers.today();
        const einsaetze = DataService.getEinsaetzeFuerObjekt(objektId)
            .filter(e => e.isActiveOnDate(heute));

        const wochentage = [
            { kurz: 'Mo', lang: 'Montag', index: 0 },
            { kurz: 'Di', lang: 'Dienstag', index: 1 },
            { kurz: 'Mi', lang: 'Mittwoch', index: 2 },
            { kurz: 'Do', lang: 'Donnerstag', index: 3 },
            { kurz: 'Fr', lang: 'Freitag', index: 4 },
            { kurz: 'Sa', lang: 'Samstag', index: 5 },
            { kurz: 'So', lang: 'Sonntag', index: 6 }
        ];

        // Ermittle aktuellen Wochentag
        const heuteTag = (new Date().getDay() + 6) % 7;

        // Gruppiere Einsätze nach Wochentag
        const planNachTag = {};
        wochentage.forEach(tag => {
            planNachTag[tag.kurz] = [];
        });

        // Farben für verschiedene Mitarbeiter
        const mitarbeiterFarben = {};
        let farbIndex = 1;

        einsaetze.forEach(einsatz => {
            const mitarbeiter = DataService.getMitarbeiterById(einsatz.mitarbeiterId);
            const istKrank = PlanungsService.istMitarbeiterKrank(einsatz.mitarbeiterId, heute);
            const vertretung = PlanungsService.getAktiveVertretungFuerEinsatz(einsatz.id, heute);
            const vertreter = vertretung ? DataService.getMitarbeiterById(vertretung.vertretenderMitarbeiterId) : null;

            // Weise jedem Mitarbeiter eine Farbe zu
            if (!mitarbeiterFarben[einsatz.mitarbeiterId]) {
                mitarbeiterFarben[einsatz.mitarbeiterId] = farbIndex;
                farbIndex = (farbIndex % 6) + 1;
            }

            const eintrag = {
                einsatz: einsatz,
                mitarbeiter: mitarbeiter,
                istKrank: istKrank,
                istVertretung: !!vertretung,
                vertreter: vertreter,
                startZeit: einsatz.startZeit || '08:00',
                endZeit: einsatz.endZeit || '17:00',
                farbe: mitarbeiterFarben[einsatz.mitarbeiterId]
            };

            // Prüfe welche Wochentage dieser Einsatz hat
            const einsatzTage = einsatz.wochentage && einsatz.wochentage.length > 0
                ? einsatz.wochentage
                : wochentage.map(t => t.kurz);

            einsatzTage.forEach(tag => {
                if (planNachTag[tag]) {
                    planNachTag[tag].push(eintrag);
                }
            });
        });

        // Sortiere Einträge pro Tag nach Startzeit
        Object.keys(planNachTag).forEach(tag => {
            planNachTag[tag].sort((a, b) => a.startZeit.localeCompare(b.startZeit));
        });

        // Prüfe auf unbesetzte Schichten (krank ohne Vertretung)
        let hatUnbesetzt = false;
        Object.values(planNachTag).forEach(eintraege => {
            eintraege.forEach(e => {
                if (e.istKrank && !e.istVertretung) hatUnbesetzt = true;
            });
        });

        // Erstelle Legende für Mitarbeiter
        const mitarbeiterListe = [...new Set(einsaetze.map(e => e.mitarbeiterId))].map(id => {
            const mitarbeiter = DataService.getMitarbeiterById(id);
            return { id, name: mitarbeiter?.name, farbe: mitarbeiterFarben[id] };
        });

        return `
            <div class="objekt-info" style="margin-bottom: var(--spacing-lg);">
                <div style="display: flex; align-items: center; gap: var(--spacing-md);">
                    <div class="list-item-avatar" style="width: 56px; height: 56px; font-size: 1.5rem; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);">
                        🏢
                    </div>
                    <div>
                        <h3 style="margin: 0;">${Helpers.escapeHtml(objekt.name)}</h3>
                        ${objekt.adresse ? `<p style="color: var(--text-muted); font-size: 0.875rem; margin: 4px 0 0;">📍 ${Helpers.escapeHtml(objekt.adresse)}</p>` : ''}
                    </div>
                </div>
            </div>

            ${hatUnbesetzt ? `
                <div class="alert alert-danger" style="margin-bottom: var(--spacing-md);">
                    <span>⚠️</span>
                    <span><strong>Achtung:</strong> Es gibt unbesetzte Schichten (Mitarbeiter krank ohne Vertretung)!</span>
                </div>
            ` : ''}

            ${mitarbeiterListe.length > 0 ? `
                <div class="calendar-legend">
                    <span style="font-weight: 600; color: var(--text-primary);">Mitarbeiter:</span>
                    ${mitarbeiterListe.map(m => `
                        <div class="legend-item">
                            <div class="legend-color" style="background: var(--gradient-${m.farbe});"></div>
                            <span>👤 ${Helpers.escapeHtml(m.name)}</span>
                        </div>
                    `).join('')}
                    <div class="legend-item">
                        <div class="legend-color" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);"></div>
                        <span>🤒 Krank</span>
                    </div>
                    <div class="legend-item">
                        <div class="legend-color" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);"></div>
                        <span>🔄 Vertretung</span>
                    </div>
                </div>
            ` : ''}

            <h4 style="margin-bottom: var(--spacing-md); color: var(--text-secondary);">📅 Wochenübersicht - Wer arbeitet wann?</h4>

            ${einsaetze.length === 0 ? `
                <div class="alert alert-info">
                    <span>ℹ️</span>
                    <span>Keine aktiven Mitarbeiter zugeordnet</span>
                </div>
            ` : `
                <div class="schedule-simple">
                    ${wochentage.map(tag => {
            const eintraege = planNachTag[tag.kurz];
            const istHeute = tag.index === heuteTag;

            return `
                            <div class="schedule-day-col">
                                <div class="schedule-day-header ${istHeute ? 'today' : ''}">
                                    ${tag.kurz}
                                    ${istHeute ? '<br><small>heute</small>' : ''}
                                </div>
                                <div class="schedule-day-content">
                                    ${eintraege.length === 0 ? `
                                        <div style="color: var(--text-muted); font-size: 0.75rem; text-align: center; padding: var(--spacing-md);">
                                            keine
                                        </div>
                                    ` : eintraege.map(eintrag => {
                let cssClass = `event-${eintrag.farbe}`;
                let displayName = Helpers.escapeHtml(eintrag.mitarbeiter?.name || '?');
                let prefix = '👤';

                if (eintrag.istKrank && !eintrag.istVertretung) {
                    cssClass = 'sick';
                    prefix = '🤒';
                    displayName += ' (unbesetzt!)';
                } else if (eintrag.istVertretung) {
                    cssClass = 'vertretung';
                    prefix = '🔄';
                    displayName = Helpers.escapeHtml(eintrag.vertreter?.name || '?');
                }

                return `
                                            <div class="schedule-entry ${cssClass}" 
                                                 title="${eintrag.startZeit} - ${eintrag.endZeit}: ${displayName}">
                                                <span class="time">${eintrag.startZeit} - ${eintrag.endZeit}</span>
                                                <span class="label">${prefix} ${displayName}</span>
                                            </div>
                                        `;
            }).join('')}
                                </div>
                            </div>
                        `;
        }).join('')}
                </div>
            `}

            <h4 style="margin: var(--spacing-lg) 0 var(--spacing-md); color: var(--text-secondary);">📋 Einsatz-Details</h4>
            
            ${einsaetze.length === 0 ? '' : `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Mitarbeiter</th>
                                <th>Wochentage</th>
                                <th>Uhrzeit</th>
                                <th>Status</th>
                                <th>Aktion</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${einsaetze.map(e => {
            const mitarbeiter = DataService.getMitarbeiterById(e.mitarbeiterId);
            const istKrank = PlanungsService.istMitarbeiterKrank(e.mitarbeiterId, heute);
            const vertretung = PlanungsService.getAktiveVertretungFuerEinsatz(e.id, heute);
            const vertreter = vertretung ? DataService.getMitarbeiterById(vertretung.vertretenderMitarbeiterId) : null;

            let statusBadge = '<span class="badge badge-success">Aktiv</span>';
            if (istKrank && vertretung) {
                statusBadge = `<span class="badge badge-info">🔄 ${Helpers.escapeHtml(vertreter?.name)}</span>`;
            } else if (istKrank) {
                statusBadge = '<span class="badge badge-danger">Unbesetzt</span>';
            }

            return `
                                    <tr>
                                        <td>👤 ${Helpers.escapeHtml(mitarbeiter?.name || 'Unbekannt')}</td>
                                        <td>${e.getWochentageText()}</td>
                                        <td><span class="badge badge-neutral">🕐 ${e.getZeitbereich()}</span></td>
                                        <td>${statusBadge}</td>
                                        <td>
                                            <button class="btn-icon" onclick="App.showEinsatzModal('${e.id}')" title="Bearbeiten">✏️</button>
                                            ${istKrank && !vertretung ? `
                                                <button class="btn-icon" onclick="App.showVertretungModalForEinsatz('${e.id}')" title="Vertretung">🔄</button>
                                            ` : ''}
                                        </td>
                                    </tr>
                                `;
        }).join('')}
                        </tbody>
                    </table>
                </div>
            `}

            <div class="form-actions" style="margin-top: var(--spacing-lg);">
                <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Schließen</button>
                <button type="button" class="btn btn-primary" onclick="App.closeModal(); App.showEinsatzModal(null, '${objektId}')">+ Mitarbeiter zuordnen</button>
            </div>
        `;
    }
};

window.ObjekteView = ObjekteView;
