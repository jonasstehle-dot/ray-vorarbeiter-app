/**
 * MitarbeiterView
 * CRUD-Oberfläche für Mitarbeiter
 */
const MitarbeiterView = {
    render() {
        const mitarbeiter = DataService.getAllMitarbeiter();
        const heute = Helpers.today();

        return `
            <div class="section-header">
                <h2 class="section-title">Alle Mitarbeiter</h2>
                <button class="btn btn-primary" onclick="App.showMitarbeiterModal()">
                    + Neuer Mitarbeiter
                </button>
            </div>

            ${mitarbeiter.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <h3>Keine Mitarbeiter vorhanden</h3>
                    <p>Erstellen Sie den ersten Mitarbeiter, um loszulegen.</p>
                </div>
            ` : `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Adresse</th>
                                <th>Status</th>
                                <th>Qualifikationen</th>
                                <th>Einsätze</th>
                                <th>Aktionen</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${mitarbeiter.map(m => {
            const einsaetze = DataService.getEinsaetzeFuerMitarbeiter(m.id);
            const aktiveEinsaetze = einsaetze.filter(e => e.isActiveOnDate(heute));
            const istKrank = PlanungsService.istMitarbeiterKrank(m.id, heute);
            const krankmeldung = istKrank ? PlanungsService.getAktiveKrankmeldung(m.id, heute) : null;
            const statusInfo = istKrank ? Helpers.mitarbeiterStatus.krank : Helpers.mitarbeiterStatus[m.status];

            return `
                                    <tr>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                                                <div class="list-item-avatar">${Helpers.getInitials(m.name)}</div>
                                                <div>
                                                    <strong class="clickable-name" onclick="App.showMitarbeiterZeitplan('${m.id}')" title="Wochenplan anzeigen">
                                                        ${Helpers.escapeHtml(m.name)}
                                                    </strong>
                                                    ${m.notizen ? `<br><small style="color: var(--text-muted);">${Helpers.escapeHtml(m.notizen)}</small>` : ''}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span style="font-size: 0.875rem; color: var(--text-secondary);">
                                                ${m.adresse ? `📍 ${Helpers.escapeHtml(m.adresse)}` : '-'}
                                            </span>
                                        </td>
                                        <td>
                                            <span class="badge ${statusInfo.class}">
                                                ${statusInfo.icon} ${statusInfo.label}
                                            </span>
                                        </td>
                                        <td>${Helpers.escapeHtml(m.qualifikationen) || '-'}</td>
                                        <td>
                                            <span class="clickable-name" onclick="App.showMitarbeiterZeitplan('${m.id}')" title="Wochenplan anzeigen">
                                                ${aktiveEinsaetze.length} aktiv
                                            </span>
                                        </td>
                                        <td>
                                            <div class="list-item-actions">
                                                <button class="btn-icon" onclick="App.showMitarbeiterZeitplan('${m.id}')" title="Wochenplan anzeigen">📅</button>
                                                <button class="btn-icon" onclick="App.showMitarbeiterModal('${m.id}')" title="Bearbeiten">✏️</button>
                                                ${!istKrank ? `
                                                    <button class="btn-icon" onclick="App.showKrankmeldungModal('${m.id}')" title="Krank melden">🤒</button>
                                                ` : `
                                                    <button class="btn-icon" onclick="App.aufhebenKrankmeldung('${krankmeldung.id}')" title="Krankmeldung aufheben" style="color: var(--status-success);">💚</button>
                                                `}
                                                <button class="btn-icon" onclick="App.deleteMitarbeiter('${m.id}')" title="Löschen">🗑️</button>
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

    renderForm(mitarbeiter = null) {
        const isEdit = mitarbeiter !== null;

        return `
            <form id="mitarbeiterForm" onsubmit="App.saveMitarbeiter(event)">
                <input type="hidden" name="id" value="${isEdit ? mitarbeiter.id : ''}">
                
                <div class="form-group">
                    <label for="name">Name *</label>
                    <input type="text" id="name" name="name" class="form-control" 
                        value="${isEdit ? Helpers.escapeHtml(mitarbeiter.name) : ''}" required>
                </div>

                <div class="form-group">
                    <label for="adresse">Wohnadresse</label>
                    <input type="text" id="adresse" name="adresse" class="form-control" 
                        placeholder="z.B. Musterstraße 10, 12345 Berlin"
                        value="${isEdit ? Helpers.escapeHtml(mitarbeiter.adresse || '') : ''}">
                </div>

                <div class="form-group">
                    <label for="status">Status</label>
                    <select id="status" name="status" class="form-control">
                        <option value="aktiv" ${isEdit && mitarbeiter.status === 'aktiv' ? 'selected' : ''}>Aktiv</option>
                        <option value="inaktiv" ${isEdit && mitarbeiter.status === 'inaktiv' ? 'selected' : ''}>Inaktiv</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="qualifikationen">Qualifikationen</label>
                    <input type="text" id="qualifikationen" name="qualifikationen" class="form-control" 
                        placeholder="z.B. Fenster, Grundreinigung, Teppich"
                        value="${isEdit ? Helpers.escapeHtml(mitarbeiter.qualifikationen) : ''}">
                </div>

                <div class="form-group">
                    <label for="notizen">Notizen</label>
                    <textarea id="notizen" name="notizen" class="form-control" rows="2"
                        placeholder="Optionale Bemerkungen">${isEdit ? Helpers.escapeHtml(mitarbeiter.notizen) : ''}</textarea>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Speichern' : 'Erstellen'}</button>
                </div>
            </form>
        `;
    },

    /**
     * Rendert den visuellen Wochenkalender eines Mitarbeiters
     */
    renderZeitplan(mitarbeiterId) {
        const mitarbeiter = DataService.getMitarbeiterById(mitarbeiterId);
        if (!mitarbeiter) return '<p>Mitarbeiter nicht gefunden</p>';

        const heute = Helpers.today();
        const einsaetze = DataService.getEinsaetzeFuerMitarbeiter(mitarbeiterId)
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

        // Ermittle aktuellen Wochentag (0=Mo, 6=So für unsere Anzeige)
        const heuteTag = (new Date().getDay() + 6) % 7; // Sonntag=0 -> 6, Montag=1 -> 0, etc.

        // Gruppiere Einsätze nach Wochentag mit Farbzuweisung
        const planNachTag = {};
        wochentage.forEach(tag => {
            planNachTag[tag.kurz] = [];
        });

        // Farben für verschiedene Objekte
        const objektFarben = {};
        let farbIndex = 1;

        einsaetze.forEach(einsatz => {
            const objekt = DataService.getObjektById(einsatz.objektId);

            // Weise jedem Objekt eine Farbe zu
            if (!objektFarben[einsatz.objektId]) {
                objektFarben[einsatz.objektId] = farbIndex;
                farbIndex = (farbIndex % 6) + 1;
            }

            const eintrag = {
                einsatz: einsatz,
                objekt: objekt,
                startZeit: einsatz.startZeit || '08:00',
                endZeit: einsatz.endZeit || '17:00',
                farbe: objektFarben[einsatz.objektId]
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

        // Prüfe auf Überschneidungen
        const findKonflikte = (eintraege) => {
            const konflikte = new Set();
            for (let i = 0; i < eintraege.length; i++) {
                for (let j = i + 1; j < eintraege.length; j++) {
                    const a = eintraege[i];
                    const b = eintraege[j];
                    if (a.startZeit < b.endZeit && a.endZeit > b.startZeit) {
                        konflikte.add(a.einsatz.id);
                        konflikte.add(b.einsatz.id);
                    }
                }
            }
            return konflikte;
        };

        // Sammle alle Konflikte
        let hatKonflikte = false;
        Object.values(planNachTag).forEach(eintraege => {
            if (findKonflikte(eintraege).size > 0) hatKonflikte = true;
        });

        // Erstelle Legende für Objekte
        const objekteListe = [...new Set(einsaetze.map(e => e.objektId))].map(id => {
            const objekt = DataService.getObjektById(id);
            return { id, name: objekt?.name, farbe: objektFarben[id] };
        });

        return `
            <div class="mitarbeiter-info" style="margin-bottom: var(--spacing-lg);">
                <div style="display: flex; align-items: center; gap: var(--spacing-md);">
                    <div class="list-item-avatar" style="width: 56px; height: 56px; font-size: 1.25rem;">
                        ${Helpers.getInitials(mitarbeiter.name)}
                    </div>
                    <div>
                        <h3 style="margin: 0;">${Helpers.escapeHtml(mitarbeiter.name)}</h3>
                        ${mitarbeiter.adresse ? `<p style="color: var(--text-muted); font-size: 0.875rem; margin: 4px 0 0;">📍 ${Helpers.escapeHtml(mitarbeiter.adresse)}</p>` : ''}
                    </div>
                </div>
            </div>

            ${hatKonflikte ? `
                <div class="alert alert-danger" style="margin-bottom: var(--spacing-md);">
                    <span>⚠️</span>
                    <span><strong>Achtung:</strong> Es gibt zeitliche Überschneidungen!</span>
                </div>
            ` : ''}

            ${objekteListe.length > 0 ? `
                <div class="calendar-legend">
                    <span style="font-weight: 600; color: var(--text-primary);">Legende:</span>
                    ${objekteListe.map(o => `
                        <div class="legend-item">
                            <div class="legend-color" style="background: var(--gradient-${o.farbe});"></div>
                            <span>🏢 ${Helpers.escapeHtml(o.name)}</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <h4 style="margin-bottom: var(--spacing-md); color: var(--text-secondary);">📅 Wochenübersicht</h4>

            ${einsaetze.length === 0 ? `
                <div class="alert alert-info">
                    <span>ℹ️</span>
                    <span>Keine aktiven Einsätze vorhanden</span>
                </div>
            ` : `
                <div class="schedule-simple">
                    ${wochentage.map(tag => {
            const eintraege = planNachTag[tag.kurz];
            const konflikte = findKonflikte(eintraege);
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
                                            frei
                                        </div>
                                    ` : eintraege.map(eintrag => `
                                        <div class="schedule-entry event-${eintrag.farbe} ${konflikte.has(eintrag.einsatz.id) ? 'sick' : ''}" 
                                             title="${Helpers.escapeHtml(eintrag.objekt?.name)} • ${eintrag.startZeit} - ${eintrag.endZeit}">
                                            <span class="time">${eintrag.startZeit} - ${eintrag.endZeit}</span>
                                            <span class="label">🏢 ${Helpers.escapeHtml(eintrag.objekt?.name || '?')}</span>
                                        </div>
                                    `).join('')}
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
                                <th>Objekt</th>
                                <th>Wochentage</th>
                                <th>Uhrzeit</th>
                                <th>Zeitraum</th>
                                <th>Aktion</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${einsaetze.map(e => {
            const objekt = DataService.getObjektById(e.objektId);
            return `
                                    <tr>
                                        <td>🏢 ${Helpers.escapeHtml(objekt?.name || 'Unbekannt')}</td>
                                        <td>${e.getWochentageText()}</td>
                                        <td><span class="badge badge-neutral">🕐 ${e.getZeitbereich()}</span></td>
                                        <td>${Helpers.formatDate(e.startDatum)} - ${e.endDatum ? Helpers.formatDate(e.endDatum) : 'laufend'}</td>
                                        <td>
                                            <button class="btn-icon" onclick="App.showEinsatzModal('${e.id}')" title="Bearbeiten">✏️</button>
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
                <button type="button" class="btn btn-primary" onclick="App.closeModal(); App.showEinsatzModal()">+ Neuer Einsatz</button>
            </div>
        `;
    }
};

window.MitarbeiterView = MitarbeiterView;
