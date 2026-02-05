/**
 * EventsView
 * Übersicht und Verwaltung von Events (Sonderaufgaben)
 */
const EventsView = {
    render() {
        const events = DataService.getAllEvents();
        const heute = Helpers.today();

        // Sortiere Events nach Datum
        events.sort((a, b) => new Date(a.datum) - new Date(b.datum));

        return `
            <div class="section-header">
                <h2 class="section-title">Alle Events</h2>
                <button class="btn btn-primary" onclick="App.showEventModal()">
                    + Neues Event
                </button>
            </div>

            ${events.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-state-icon">⚡</div>
                    <h3>Keine Events vorhanden</h3>
                    <p>Erstellen Sie Events für Sonderaufgaben wie Wäschetausch, Kontrollen, etc.</p>
                </div>
            ` : `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Typ</th>
                                <th>Objekt</th>
                                <th>Datum</th>
                                <th>Zugewiesen an</th>
                                <th>Notizen</th>
                                <th>Aktionen</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${events.map(e => {
            const objekt = DataService.getObjektById(e.objektId);
            const mitarbeiter = e.mitarbeiterId ? DataService.getMitarbeiterById(e.mitarbeiterId) : null;
            const eventInfo = Helpers.eventTypes[e.eventTyp] || Helpers.eventTypes.sonstiges;
            const isToday = Helpers.isToday(e.datum);
            const isPast = new Date(e.datum) < new Date(heute);

            return `
                                    <tr style="${isPast ? 'opacity: 0.6;' : ''}">
                                        <td>
                                            <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                                                <div class="event-type-icon event-type-${e.eventTyp}">
                                                    ${eventInfo.icon}
                                                </div>
                                                <span>${eventInfo.label}</span>
                                            </div>
                                        </td>
                                        <td>🏢 ${Helpers.escapeHtml(objekt?.name || 'Unbekannt')}</td>
                                        <td>
                                            ${Helpers.formatDate(e.datum)}
                                            ${e.bis ? ` - ${Helpers.formatDate(e.bis)}` : ''}
                                            ${isToday ? '<span class="badge badge-danger" style="margin-left: 8px;">Heute</span>' : ''}
                                            ${isPast ? '<span class="badge badge-warning" style="margin-left: 8px;">Vergangen</span>' : ''}
                                        </td>
                                        <td>
                                            ${mitarbeiter ? `
                                                <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                                                    <div class="list-item-avatar" style="width: 28px; height: 28px; font-size: 0.7rem;">
                                                        ${Helpers.getInitials(mitarbeiter.name)}
                                                    </div>
                                                    <span>${Helpers.escapeHtml(mitarbeiter.name)}</span>
                                                </div>
                                            ` : '<span style="color: var(--text-muted);">-</span>'}
                                        </td>
                                        <td>
                                            <span style="color: var(--text-muted); font-size: 0.875rem;">
                                                ${Helpers.escapeHtml(e.notizen) || '-'}
                                            </span>
                                        </td>
                                        <td>
                                            <div class="list-item-actions">
                                                <button class="btn-icon" onclick="App.showEventModal('${e.id}')" title="Bearbeiten">✏️</button>
                                                <button class="btn-icon" onclick="App.deleteEvent('${e.id}')" title="Löschen">🗑️</button>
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

    renderForm(event = null) {
        const isEdit = event !== null;
        const objekte = DataService.getAllObjekte();
        const mitarbeiter = DataService.getAllMitarbeiter().filter(m => m.status === 'aktiv');

        return `
            <form id="eventForm" onsubmit="App.saveEvent(event)">
                <input type="hidden" name="id" value="${isEdit ? event.id : ''}">
                
                <div class="form-group">
                    <label for="eventTyp">Event-Typ *</label>
                    <select id="eventTyp" name="eventTyp" class="form-control" required>
                        ${Object.entries(Helpers.eventTypes).map(([key, info]) => `
                            <option value="${key}" ${isEdit && event.eventTyp === key ? 'selected' : ''}>
                                ${info.icon} ${info.label}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-group">
                    <label for="objektId">Objekt *</label>
                    <select id="objektId" name="objektId" class="form-control" required>
                        <option value="">-- Objekt wählen --</option>
                        ${objekte.map(o => `
                            <option value="${o.id}" ${isEdit && event.objektId === o.id ? 'selected' : ''}>
                                ${Helpers.escapeHtml(o.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="datum">Datum *</label>
                        <input type="date" id="datum" name="datum" class="form-control" 
                            value="${isEdit ? event.datum : Helpers.today()}" required>
                    </div>

                    <div class="form-group">
                        <label for="bis">Bis (optional)</label>
                        <input type="date" id="bis" name="bis" class="form-control" 
                            value="${isEdit && event.bis ? event.bis : ''}">
                        <small style="color: var(--text-muted); font-size: 0.75rem;">Nur bei mehrtägigen Events</small>
                    </div>
                </div>

                <div class="form-group">
                    <label for="mitarbeiterId">Zugewiesen an (optional)</label>
                    <select id="mitarbeiterId" name="mitarbeiterId" class="form-control">
                        <option value="">-- Nicht zugewiesen --</option>
                        ${mitarbeiter.map(m => `
                            <option value="${m.id}" ${isEdit && event.mitarbeiterId === m.id ? 'selected' : ''}>
                                ${Helpers.escapeHtml(m.name)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="form-group">
                    <label for="notizen">Notizen</label>
                    <textarea id="notizen" name="notizen" class="form-control" rows="2"
                        placeholder="Optionale Details zum Event">${isEdit ? Helpers.escapeHtml(event.notizen) : ''}</textarea>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="App.closeModal()">Abbrechen</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Speichern' : 'Erstellen'}</button>
                </div>
            </form>
        `;
    }
};

window.EventsView = EventsView;
