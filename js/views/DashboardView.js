/**
 * DashboardView
 * Zeigt die Tagesübersicht mit allen wichtigen Informationen
 */
const DashboardView = {
    render() {
        const heute = Helpers.today();
        const stats = PlanungsService.getDashboardStats(heute);
        const krankmeldungen = PlanungsService.getAktiveKrankmeldungen(heute);
        const vertretungen = PlanungsService.getAktiveVertretungen(heute);
        const events = PlanungsService.getAlleKommendenEvents(7);
        const objekte = DataService.getAllObjekte();
        const unbesetzt = PlanungsService.getUnbesetzteObjekte(heute);

        return `
            <div class="dashboard">
                <!-- Statistik-Karten -->
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <div class="stat-icon">👥</div>
                        <div class="stat-content">
                            <h3>Mitarbeiter</h3>
                            <div class="stat-value">${stats.aktiveMitarbeiter} <small>/ ${stats.totalMitarbeiter}</small></div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🏢</div>
                        <div class="stat-content">
                            <h3>Objekte</h3>
                            <div class="stat-value">${stats.totalObjekte}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">🤒</div>
                        <div class="stat-content">
                            <h3>Krank heute</h3>
                            <div class="stat-value">${stats.krankeMitarbeiter}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">🔄</div>
                        <div class="stat-content">
                            <h3>Vertretungen</h3>
                            <div class="stat-value">${stats.aktiveVertretungen}</div>
                        </div>
                    </div>
                </div>

                <!-- Warnungen -->
                ${unbesetzt.length > 0 ? `
                    <div class="alert alert-warning" style="margin-top: var(--spacing-lg);">
                        <span>⚠️</span>
                        <span><strong>${unbesetzt.length} Objekt(e) heute ohne Besetzung:</strong> 
                            ${unbesetzt.map(o => Helpers.escapeHtml(o.name)).join(', ')}
                        </span>
                    </div>
                ` : ''}

                <!-- Krankmeldungen -->
                <div class="card" style="margin-top: var(--spacing-lg);">
                    <div class="card-header">
                        <span class="card-title">🤒 Aktuelle Krankmeldungen</span>
                        <button class="btn btn-primary btn-sm" onclick="App.showKrankmeldungModal()">
                            + Krankmeldung
                        </button>
                    </div>
                    <div class="card-body">
                        ${krankmeldungen.length === 0 ? `
                            <p style="color: var(--text-muted);">Keine aktiven Krankmeldungen</p>
                        ` : `
                            <div class="list-container">
                                ${krankmeldungen.map(k => {
            const mitarbeiter = DataService.getMitarbeiterById(k.mitarbeiterId);
            return `
                                        <div class="list-item">
                                            <div class="list-item-info">
                                                <div class="list-item-avatar" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
                                                    ${Helpers.getInitials(mitarbeiter?.name)}
                                                </div>
                                                <div class="list-item-details">
                                                    <h4>${Helpers.escapeHtml(mitarbeiter?.name || 'Unbekannt')}</h4>
                                                    <p>${Helpers.formatDate(k.von)} - ${Helpers.formatDate(k.bis)}
                                                        ${k.notizen ? ` • ${Helpers.escapeHtml(k.notizen)}` : ''}</p>
                                                </div>
                                            </div>
                                            <div class="list-item-actions">
                                                <button class="btn btn-secondary btn-sm" onclick="App.showVertretungModal('${k.mitarbeiterId}', '${k.von}', '${k.bis}')">
                                                    Vertretung planen
                                                </button>
                                                <button class="btn-icon" onclick="App.aufhebenKrankmeldung('${k.id}')" title="Krankmeldung aufheben" style="color: var(--status-success);">💚</button>
                                            </div>
                                        </div>
                                    `;
        }).join('')}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Vertretungen -->
                <div class="card" style="margin-top: var(--spacing-lg);">
                    <div class="card-header">
                        <span class="card-title">🔄 Aktive Vertretungen</span>
                    </div>
                    <div class="card-body">
                        ${vertretungen.length === 0 ? `
                            <p style="color: var(--text-muted);">Keine aktiven Vertretungen</p>
                        ` : `
                            <div class="list-container">
                                ${vertretungen.map(v => {
            const vertreter = DataService.getMitarbeiterById(v.vertretenderMitarbeiterId);
            const einsatz = DataService.getEinsatzById(v.einsatzId);
            const original = einsatz ? DataService.getMitarbeiterById(einsatz.mitarbeiterId) : null;
            const objekt = einsatz ? DataService.getObjektById(einsatz.objektId) : null;
            return `
                                        <div class="list-item">
                                            <div class="list-item-info">
                                                <div class="list-item-avatar" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
                                                    ${Helpers.getInitials(vertreter?.name)}
                                                </div>
                                                <div class="list-item-details">
                                                    <h4>${Helpers.escapeHtml(vertreter?.name || 'Unbekannt')} 
                                                        <small style="color: var(--text-muted);">vertritt ${Helpers.escapeHtml(original?.name || '?')}</small>
                                                    </h4>
                                                    <p>📍 ${Helpers.escapeHtml(objekt?.name || 'Unbekannt')} • ${Helpers.formatDate(v.von)} - ${Helpers.formatDate(v.bis)}</p>
                                                </div>
                                            </div>
                                            <div class="list-item-actions">
                                                <button class="btn-icon" onclick="App.showVertretungEditModal('${v.id}')" title="Bearbeiten">✏️</button>
                                                <button class="btn-icon" onclick="App.deleteVertretung('${v.id}')" title="Löschen">🗑️</button>
                                            </div>
                                        </div>
                                    `;
        }).join('')}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Anstehende Events -->
                <div class="card" style="margin-top: var(--spacing-lg);">
                    <div class="card-header">
                        <span class="card-title">⚡ Anstehende Events (7 Tage)</span>
                        <button class="btn btn-primary btn-sm" onclick="App.navigate('events')">
                            Alle Events
                        </button>
                    </div>
                    <div class="card-body">
                        ${events.length === 0 ? `
                            <p style="color: var(--text-muted);">Keine Events in den nächsten 7 Tagen</p>
                        ` : `
                            <div class="list-container">
                                ${events.slice(0, 5).map(e => {
            const objekt = DataService.getObjektById(e.objektId);
            const eventInfo = Helpers.eventTypes[e.eventTyp] || Helpers.eventTypes.sonstiges;
            const isToday = Helpers.isToday(e.datum);
            return `
                                        <div class="list-item">
                                            <div class="list-item-info">
                                                <div class="event-type-icon event-type-${e.eventTyp}">
                                                    ${eventInfo.icon}
                                                </div>
                                                <div class="list-item-details">
                                                    <h4>
                                                        ${eventInfo.label}
                                                        ${isToday ? '<span class="badge badge-danger">Heute</span>' : ''}
                                                    </h4>
                                                    <p>📍 ${Helpers.escapeHtml(objekt?.name || 'Unbekannt')} • ${Helpers.formatDate(e.datum)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    `;
        }).join('')}
                            </div>
                        `}
                    </div>
                </div>

                <!-- Objekt-Übersicht -->
                <div class="section-header" style="margin-top: var(--spacing-xl);">
                    <h2 class="section-title">🏢 Objektübersicht</h2>
                </div>
                <div class="objekt-detail-grid">
                    ${objekte.map(objekt => {
            const mitarbeiterInfos = PlanungsService.getAktuelleMitarbeiterFuerObjekt(objekt.id, heute);
            const objektEvents = PlanungsService.getKommendeEventsFuerObjekt(objekt.id, 3);
            const hatWarnung = mitarbeiterInfos.some(m => m.unbesetzt);

            return `
                            <div class="card ${hatWarnung ? 'card-warning' : ''}" style="${hatWarnung ? 'border-color: var(--status-warning);' : ''}">
                                <div class="card-header">
                                    <span class="card-title">
                                        🏢 ${Helpers.escapeHtml(objekt.name)}
                                    </span>
                                    ${hatWarnung ? '<span class="badge badge-warning">Unterbesetzt</span>' : ''}
                                </div>
                                <div class="card-body">
                                    ${objekt.adresse ? `<p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: var(--spacing-sm);">📍 ${Helpers.escapeHtml(objekt.adresse)}</p>` : ''}
                                    
                                    <div style="margin-top: var(--spacing-sm);">
                                        <strong style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Mitarbeiter:</strong>
                                        ${mitarbeiterInfos.length === 0 ? `
                                            <p style="color: var(--text-muted); font-size: 0.875rem;">Keine Zuordnungen</p>
                                        ` : `
                                            ${mitarbeiterInfos.map(info => {
                if (info.unbesetzt) {
                    return `
                                                        <div class="mitarbeiter-assignment" style="background: rgba(239, 68, 68, 0.1);">
                                                            <span style="color: var(--status-danger);">
                                                                ⚠️ ${Helpers.escapeHtml(info.originalMitarbeiter?.name)} (krank, keine Vertretung)
                                                            </span>
                                                            <button class="btn btn-secondary btn-sm" onclick="App.showVertretungModalForEinsatz('${info.einsatz?.id}')">
                                                                Vertretung
                                                            </button>
                                                        </div>
                                                    `;
                }
                return `
                                                    <div class="mitarbeiter-assignment">
                                                        <span>${Helpers.escapeHtml(info.mitarbeiter?.name)}</span>
                                                        ${info.istVertretung ? `<span class="vertretung-badge">Vertretung für ${Helpers.escapeHtml(info.originalMitarbeiter?.name)}</span>` : ''}
                                                    </div>
                                                `;
            }).join('')}
                                        `}
                                    </div>

                                    ${objektEvents.length > 0 ? `
                                        <div style="margin-top: var(--spacing-md);">
                                            <strong style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Events:</strong>
                                            ${objektEvents.map(e => {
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
            </div>
        `;
    }
};

window.DashboardView = DashboardView;
