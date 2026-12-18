import { actionIcon } from '../icons/app-icons'

export type TaskAppId =
  | 'users' | 'network' | 'services' | 'events'
  | 'backups' | 'tickets' | 'monitoring' | 'updates'

const state = {
  users: [
    { name: 'administrator', role: 'Administratoren', active: true },
    { name: 'm.mueller', role: 'Mitarbeiter', active: true },
    { name: 's.schmidt', role: 'Mitarbeiter', active: true },
  ],
  ip: '192.168.10.25',
  dns: '192.168.10.10',
  gateway: '192.168.10.1',
  services: [
    { name: 'DNS-Server', active: true },
    { name: 'DHCP-Server', active: true },
    { name: 'Dateidienst', active: true },
    { name: 'Webserver', active: false },
  ],
  events: ['[INFO] Systemstart erfolgreich', '[WARN] Webserver ist gestoppt'],
  backups: ['Vollsicherung – Heute, 02:00'],
  tickets: [
    { id: 'NW-1042', title: 'Arbeitsplatz ohne Netzwerk', status: 'Offen' },
    { id: 'NW-1043', title: 'Neuen Benutzer einrichten', status: 'In Bearbeitung' },
  ],
  cpu: 23,
  ram: 61,
  disk: 48,
  updates: [
    { name: 'security-core', version: '2.4.1', description: 'Sicherheitskorrekturen', status: 'Verfügbar' },
    { name: 'network-service', version: '1.8.3', description: 'Netzwerkdienst-Verbesserungen', status: 'Verfügbar' },
    { name: 'web-server', version: '4.2.0', description: 'Webserver-Aktualisierung', status: 'Verfügbar' },
  ],
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]!)

export function getSimulationUsers() {
  return state.users.map(user => ({ ...user }))
}

export function getSimulationNetwork() {
  return {
    ip: state.ip,
    dns: state.dns,
    gateway: state.gateway,
  }
}

const button = (action: string, label: string, index = -1) =>
  `<button class="sim-button" data-task-action="${action}" data-index="${index}">${actionIcon(action)}<span>${label}</span></button>`

export function renderTaskApp(id: TaskAppId): string {
  switch (id) {
    case 'users':
      return `<div class="sim-page">
        <h2>Benutzerverwaltung</h2>
        <p>Lokale Konten und Gruppenrechte</p>
        ${button('add-user', '+ Benutzer anlegen')}
        ${state.users.map((u, i) => `
          <div class="sim-service">
            <span><strong>${esc(u.name)}</strong><small>${esc(u.role)}</small></span>
            <span class="${u.active ? 'online' : 'offline'}">${u.active ? 'Aktiv' : 'Deaktiviert'}</span>
            ${button('toggle-user', u.active ? 'Deaktivieren' : 'Aktivieren', i)}
            ${button('rename-user', 'Umbenennen', i)}
            ${button('delete-user', 'Löschen', i)}
          </div>`).join('')}
      </div>`

    case 'network':
      return `<div class="sim-page">
        <h2>Netzwerkverwaltung</h2>
        <p>Simulierte Netzwerkkarte: Ethernet 1</p>
        <div class="sim-form-grid">
          <label>IPv4-Adresse<input id="sim-ip" value="${esc(state.ip)}"></label>
          <label>DNS-Server<input id="sim-dns" value="${esc(state.dns)}"></label>
          <label>Gateway<input id="sim-gateway" value="${esc(state.gateway)}"></label>
        </div>
        ${button('save-network', 'Einstellungen übernehmen')}
        <div class="sim-service"><strong>Verbindung</strong><span class="online">Verbunden</span></div>
      </div>`

    case 'services':
      return `<div class="sim-page">
        <h2>Diensteverwaltung</h2>
        ${state.services.map((s, i) => `
          <div class="sim-service">
            <strong>${esc(s.name)}</strong>
            <span class="${s.active ? 'online' : 'offline'}">${s.active ? 'Aktiv' : 'Gestoppt'}</span>
            ${button('toggle-service', s.active ? 'Stoppen' : 'Starten', i)}
          </div>`).join('')}
      </div>`

    case 'events':
      return `<div class="sim-page">
        <h2>Ereignisanzeige</h2>
        ${button('refresh-events', 'Aktualisieren')}
        <div class="sim-log">${state.events.map(e => `<p>${esc(e)}</p>`).join('')}</div>
      </div>`

    case 'backups':
      return `<div class="sim-page">
        <h2>Sicherungen</h2>
        <p>${state.backups.length} gespeicherte Sicherung(en)</p>
        ${button('create-backup', '+ Sicherung erstellen')}
        ${state.backups.map((b, i) => `
          <div class="sim-service">
            <strong>${esc(b)}</strong>
            ${button('restore-backup', 'Wiederherstellen', i)}
            ${button('delete-backup', 'Löschen', i)}
          </div>`).join('')}
      </div>`

    case 'tickets':
      return `<div class="sim-page">
        <h2>IT-Service-Desk</h2>
        ${state.tickets.map((t, i) => `
          <div class="sim-service">
            <span><strong>${esc(t.id)}</strong><small>${esc(t.title)}</small></span>
            <span>${esc(t.status)}</span>
            ${button('next-ticket', 'Status ändern', i)}
          </div>`).join('')}
      </div>`

    case 'monitoring':
      return `<div class="sim-page">
        <h2>Systemüberwachung</h2>
        <p>Live-Simulation · Aktualisierung alle 2,5 Sekunden</p>
        ${[['CPU-Auslastung', state.cpu], ['Arbeitsspeicher', state.ram], ['Datenträger', state.disk]]
          .map(([name, value]) => `
            <div class="sim-metric">
              <div><span>${name}</span><strong>${value}%</strong></div>
              <div class="sim-track"><i style="width:${value}%"></i></div>
            </div>`).join('')}
      </div>`

    case 'updates':
      return `<div class="sim-page">
        <h2>Systemupdates</h2>
        <p>${state.updates.filter(u => u.status === 'Verfügbar').length} verfügbare Updates</p>
        ${state.updates.map((u, i) => `
          <div class="sim-service">
            <span><strong>${esc(u.name)} (${esc(u.version)})</strong><small>${esc(u.description)}</small></span>
            <span class="${u.status === 'Installiert' ? 'online' : u.status === 'Abgelehnt' ? 'offline' : ''}">${u.status}</span>
            ${u.status === 'Verfügbar'
              ? `${button('install-update', 'Installieren', i)}${button('reject-update', 'Ablehnen', i)}`
              : ''}
          </div>`).join('')}
      </div>`
  }
}

export function handleTaskAction(
  action: string,
  index: number,
  fields: { ip: string; dns: string; gateway: string; name?: string },
): string {
  switch (action) {
    case 'add-user': {
      const name = fields.name?.trim()
      if (!name) return 'Kein Benutzername angegeben'
      if (state.users.some(user => user.name.toLowerCase() === name.toLowerCase()))
        return 'Dieser Benutzername ist bereits vergeben'
      state.users.push({ name, role: 'Mitarbeiter', active: true })
      return `Benutzer ${name} angelegt`
    }
    case 'toggle-user': {
      const user = state.users[index]
      if (!user) return ''
      user.active = !user.active
      return `Benutzer ${user.name}: ${user.active ? 'aktiviert' : 'deaktiviert'}`
    }
    case 'rename-user': {
      const user = state.users[index]
      const name = fields.name?.trim()
      if (!user || !name) return ''
      if (state.users.some((u, i) => i !== index && u.name.toLowerCase() === name.toLowerCase()))
        return 'Dieser Benutzername ist bereits vergeben'
      const old = user.name
      user.name = name
      return `Benutzer ${old} wurde in ${name} umbenannt`
    }
    case 'delete-user': {
      const user = state.users[index]
      if (!user) return ''
      if (user.role === 'Administratoren') return 'Das Administratorkonto kann nicht gelöscht werden'
      state.users.splice(index, 1)
      return `Benutzer ${user.name} gelöscht`
    }
    case 'save-network':
      if (!fields.ip || !fields.dns || !fields.gateway) return 'Netzwerkdaten fehlen'
      state.ip = fields.ip
      state.dns = fields.dns
      state.gateway = fields.gateway
      return 'Netzwerkeinstellungen gespeichert'
    case 'toggle-service': {
      const service = state.services[index]
      if (!service) return ''
      service.active = !service.active
      return `${service.name}: ${service.active ? 'gestartet' : 'gestoppt'}`
    }
    case 'refresh-events':
      state.events.unshift('[INFO] Protokoll aktualisiert')
      return 'Ereignisanzeige aktualisiert'
    case 'create-backup':
      state.backups.unshift(`Manuelle Sicherung – ${new Date().toLocaleString('de-DE')}`)
      return 'Sicherung erstellt'
    case 'restore-backup': {
      const backup = state.backups[index]
      if (!backup) return 'Sicherung nicht gefunden'
      state.events.unshift(`[INFO] Wiederherstellung simuliert: ${backup}`)
      return `Wiederherstellung durchgeführt: ${backup}`
    }
    case 'delete-backup': {
      const backup = state.backups[index]
      if (!backup) return ''
      state.backups.splice(index, 1)
      return `Sicherung gelöscht: ${backup}`
    }
    case 'next-ticket': {
      const ticket = state.tickets[index]
      if (!ticket) return ''
      ticket.status = ticket.status === 'Offen' ? 'In Bearbeitung' : 'Erledigt'
      return `${ticket.id}: ${ticket.status}`
    }
    case 'refresh-monitor':
      state.cpu = Math.max(4, Math.min(95, state.cpu + Math.floor(Math.random() * 17) - 8))
      state.ram = Math.max(30, Math.min(90, state.ram + Math.floor(Math.random() * 9) - 4))
      state.disk = Math.min(95, state.disk + (Math.random() > 0.96 ? 1 : 0))
      return 'Messwerte aktualisiert'
    case 'install-update': {
      const update = state.updates[index]
      if (!update || update.status !== 'Verfügbar') return ''
      update.status = 'Installiert'
      state.events.unshift(`[INFO] Update installiert: ${update.name} ${update.version}`)
      return `${update.name} erfolgreich installiert`
    }
    case 'reject-update': {
      const update = state.updates[index]
      if (!update || update.status !== 'Verfügbar') return ''
      update.status = 'Abgelehnt'
      state.events.unshift(`[WARN] Update zurückgestellt: ${update.name}`)
      return `${update.name} wurde zurückgestellt`
    }
    default:
      return ''
  }
}
