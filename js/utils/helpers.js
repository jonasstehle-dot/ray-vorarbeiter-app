/**
 * Hilfsfunktionen für das Reinigungsplaner-Tool
 */

const Helpers = {
    /**
     * Generiert eine eindeutige UUID
     */
    generateId() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },

    /**
     * Formatiert ein Datum als deutsches Datumsformat
     */
    formatDate(date) {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    },

    /**
     * Formatiert ein Datum mit Wochentag
     */
    formatDateWithDay(date) {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('de-DE', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    },

    /**
     * Gibt das heutige Datum als ISO-String (YYYY-MM-DD) zurück
     */
    today() {
        return new Date().toISOString().split('T')[0];
    },

    /**
     * Prüft ob ein Datum in einem Zeitraum liegt
     */
    isDateInRange(date, startDate, endDate) {
        const d = new Date(date);
        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : new Date('2099-12-31');
        
        // Reset time to compare dates only
        d.setHours(0, 0, 0, 0);
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        
        return d >= start && d <= end;
    },

    /**
     * Prüft ob ein Datum heute ist
     */
    isToday(date) {
        const d = new Date(date);
        const today = new Date();
        return d.toDateString() === today.toDateString();
    },

    /**
     * Prüft ob ein Datum in der Zukunft liegt
     */
    isFuture(date) {
        const d = new Date(date);
        const today = new Date();
        d.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        return d > today;
    },

    /**
     * Berechnet die Anzahl der Tage zwischen zwei Daten
     */
    daysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    /**
     * Gibt ein Datum X Tage in der Zukunft zurück
     */
    addDays(date, days) {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d.toISOString().split('T')[0];
    },

    /**
     * Erstellt die Initialen aus einem Namen
     */
    getInitials(name) {
        if (!name) return '??';
        return name.split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    },

    /**
     * Escaped HTML-Sonderzeichen um XSS zu verhindern
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Zeigt eine Toast-Benachrichtigung an
     */
    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || '•'}</span>
            <span class="toast-message">${this.escapeHtml(message)}</span>
        `;
        
        container.appendChild(toast);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    /**
     * Event-Typ Icons und Labels
     */
    eventTypes: {
        waeschetausch: { icon: '🧺', label: 'Wäschetausch' },
        kontrolle: { icon: '🔍', label: 'Kontrolle' },
        sonderreinigung: { icon: '✨', label: 'Sonderreinigung' },
        lieferung: { icon: '📦', label: 'Lieferung' },
        sonstiges: { icon: '📝', label: 'Sonstiges' }
    },

    /**
     * Status Icons und Labels für Mitarbeiter
     */
    mitarbeiterStatus: {
        aktiv: { icon: '🟢', label: 'Aktiv', class: 'badge-success' },
        krank: { icon: '🔴', label: 'Krank', class: 'badge-danger' },
        inaktiv: { icon: '⚪', label: 'Inaktiv', class: 'badge-warning' }
    }
};

// Make Helpers globally available
window.Helpers = Helpers;
