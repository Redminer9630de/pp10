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
  updates: 3,
}

export function getSimulationUsers() {
  return state.users.map(user => ({ ...user }))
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
            <span><strong>${u.name}</strong><small>${u.role}</small></span>
            <span>${u.active ? 'Aktiv' : 'Deaktiviert'}</span>
            ${button('toggle-user', u.active ? 'Deaktivieren' : 'Aktivieren', i)}
          </div>`).join('')}
      </div>`

    case 'network':
      return `<div class="sim-page">
        <h2>Netzwerkverwaltung</h2>
        <p>Simulierte Netzwerkkarte: Ethernet 1</p>
        <div class="sim-form-grid">
          <label>IPv4-Adresse<input id="sim-ip" value="${state.ip}"></label>
          <label>DNS-Server<input id="sim-dns" value="${state.dns}"></label>
          <label>Gateway<input id="sim-gateway" value="${state.gateway}"></label>
        </div>
        ${button('save-network', 'Einstellungen übernehmen')}
      </div>`

    case 'services':
      return `<div class="sim-page">
        <h2>Diensteverwaltung</h2>
        ${state.services.map((s, i) => `
          <div class="sim-service">
            <strong>${s.name}</strong>
            <span class="${s.active ? 'online' : 'offline'}">${s.active ? 'Aktiv' : 'Gestoppt'}</span>
            ${button('toggle-service', s.active ? 'Stoppen' : 'Starten', i)}
          </div>`).join('')}
      </div>`

    case 'events':
      return `<div class="sim-page">
        <h2>Ereignisanzeige</h2>
        ${button('refresh-events', 'Aktualisieren')}
        <div class="sim-log">${state.events.map(e => `<p>${e}</p>`).join('')}</div>
      </div>`

    case 'backups':
      return `<div class="sim-page">
        <h2>Sicherungen</h2>
        ${button('create-backup', '+ Sicherung erstellen')}
        ${state.backups.map((b, i) => `
          <div class="sim-service">
            <strong>${b}</strong>
            ${button('restore-backup', 'Wiederherstellen', i)}
          </div>`).join('')}
      </div>`

    case 'tickets':
      return `<div class="sim-page">
        <h2>IT-Service-Desk</h2>
        ${state.tickets.map((t, i) => `
          <div class="sim-service">
            <span><strong>${t.id}</strong><small>${t.title}</small></span>
            <span>${t.status}</span>
            ${button('next-ticket', 'Status ändern', i)}
          </div>`).join('')}
      </div>`

    case 'monitoring':
      return `<div class="sim-page">
        <h2>Systemüberwachung</h2>
        ${button('refresh-monitor', 'Messwerte aktualisieren')}
        ${[['CPU', state.cpu], ['RAM', state.ram], ['Datenträger', state.disk]]
          .map(([name, value]) => `
            <div class="sim-metric">
              <div><span>${name}</span><strong>${value}%</strong></div>
              <div class="sim-track"><i style="width:${value}%"></i></div>
            </div>`).join('')}
      </div>`

    case 'updates':
      return `<div class="sim-page">
        <h2>Systemupdates</h2>
        <p>${state.updates} verfügbare Updates</p>
        ${button('install-updates', state.updates ? 'Updates installieren' : 'System ist aktuell')}
      </div>`
  }
}

export function handleTaskAction(
  action: string,
  index: number,
  fields: { ip: string; dns: string; gateway: string },
): string {
  switch (action) {
    case 'add-user': {
      const name = `user${state.users.length + 1}`
      state.users.push({ name, role: 'Mitarbeiter', active: true })
      return `Benutzer ${name} angelegt`
    }
    case 'toggle-user': {
      const user = state.users[index]
      if (!user) return ''
      user.active = !user.active
      return `Benutzer ${user.name}: ${user.active ? 'aktiviert' : 'deaktiviert'}`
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
    case 'next-ticket': {
      const ticket = state.tickets[index]
      if (!ticket) return ''
      ticket.status = ticket.status === 'Offen' ? 'In Bearbeitung' : 'Erledigt'
      return `${ticket.id}: ${ticket.status}`
    }
    case 'refresh-monitor':
      state.cpu = 15 + Math.floor(Math.random() * 35)
      state.ram = 45 + Math.floor(Math.random() * 30)
      state.disk = Math.min(95, state.disk + 1)
      return 'Messwerte aktualisiert'
    case 'install-updates':
      state.updates = 0
      return 'Updates installiert'
    default:
      return ''
  }
}
