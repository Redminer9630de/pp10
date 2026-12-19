import { actionIcon } from '../icons/app-icons'
import { tasks } from '../tasks/task-manager'

export type TaskAppId =
  | 'users' | 'network' | 'services' | 'events'
  | 'backups' | 'tickets' | 'monitoring' | 'updates'

type Device = {
  id: string
  role: string
  ip: string
  active: boolean
}

type SimFile = {
  device: string
  path: string
  kind: 'folder' | 'file'
  content: string
  deleted: boolean
  modified: number
  permissions: string
}

export type SimulationFileEntry = {
  id: string
  name: string
  kind: 'folder' | 'file'
  size: string
  device: string
  connected: boolean
}

type SimEvent = {
  time: string
  level: string
  device: string
  message: string
}

type SimService = {
  id: string
  name: string
  description: string
  active: boolean
  port: number | null
  pid: number
  config: string
}

type SimBackup = {
  id: string
  label: string
  date: string
  size: number
  snapshot: { path: string; content: string; permissions: string }[]
}

const devices: Device[] = [
  { id: 'WS-ADMIN-001', role: 'Administrations-PC', ip: '192.168.10.25', active: true },
  { id: 'NW-SRV-01', role: 'Dateiserver', ip: '192.168.10.20', active: true },
  { id: 'NW-DC-01', role: 'Domain Controller / DNS', ip: '192.168.10.10', active: true },
  { id: 'NW-BACKUP-01', role: 'Backup-Server', ip: '192.168.10.30', active: true },
]

const network = {
  ip: '192.168.10.25',
  dns: '192.168.10.10',
  gateway: '192.168.10.1',
  routerActive: true,
}

const users = [
  { name: 'administrator', role: 'Administratoren', active: true, permissions: 'Vollzugriff' },
  { name: 'm.mueller', role: 'Mitarbeiter', active: true, permissions: 'Standardzugriff' },
  { name: 's.schmidt', role: 'Mitarbeiter', active: true, permissions: 'Standardzugriff' },
]

const services: SimService[] = [
  {
    id: 'dns', name: 'DNS-Server', description: 'Namensauflösung',
    active: true, port: 53, pid: 812,
    config: 'listen=192.168.10.10\nforwarders=1.1.1.1,8.8.8.8\nallow-query=192.168.10.0/24',
  },
  {
    id: 'dhcp', name: 'DHCP-Server', description: 'Dynamische IP-Adressen',
    active: true, port: 67, pid: 834,
    config: 'subnet=192.168.10.0/24\nrange=192.168.10.100-192.168.10.200\nlease=86400',
  },
  {
    id: 'smb', name: 'Dateidienst (SMB)', description: 'Dateifreigaben',
    active: true, port: 445, pid: 905,
    config: '[global]\nworkgroup=NORDWERK\nsecurity=user\nmap-to-guest=never',
  },
  {
    id: 'web', name: 'Webserver', description: 'Interne Webseite',
    active: false, port: 80, pid: 0,
    config: 'server_name=intranet.nordwerk.local\nroot=/var/www/html\nlisten=80',
  },
  {
    id: 'ssh', name: 'SSH-Dienst', description: 'Administrativer Fernzugriff',
    active: true, port: 22, pid: 966,
    config: 'PermitRootLogin=no\nPasswordAuthentication=yes\nPort=22',
  },
  {
    id: 'cron', name: 'Cron-Dienst', description: 'Geplante Aufgaben',
    active: true, port: null, pid: 1042,
    config: '0 2 * * * /usr/local/bin/backup\n*/15 * * * * /usr/local/bin/health-check',
  },
]

const updates = [
  { name: 'security-core', version: '2.4.1', description: 'Sicherheitskorrekturen', status: 'Verfügbar' },
  { name: 'network-service', version: '1.8.3', description: 'Netzwerkdienst-Verbesserungen', status: 'Verfügbar' },
  { name: 'web-server', version: '4.2.0', description: 'Webserver-Aktualisierung', status: 'Verfügbar' },
]

const ticketStatuses: Record<string, string> = {}
const fileSystem: SimFile[] = []
const eventLog: SimEvent[] = []
const backups: SimBackup[] = []

let cpu = 23
let ram = 61
let disk = 48
let terminalCwd = '/home/administrator'

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]!)

function normalizePath(path: string): string {
  const parts: string[] = []
  for (const part of path.replace(/\\/g, '/').split('/')) {
    if (!part || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }
  return '/' + parts.join('/')
}

function parentPath(path: string): string {
  const normalized = normalizePath(path)
  if (normalized === '/') return '/'
  const parts = normalized.split('/')
  parts.pop()
  return parts.join('/') || '/'
}

function baseName(path: string): string {
  return normalizePath(path).split('/').pop() || '/'
}

function fileRef(device: string, path: string): string {
  return `${device}::${normalizePath(path)}`
}

function parseRef(ref: string): { device: string; path: string } {
  const split = ref.indexOf('::')
  if (split < 0) return { device: 'WS-ADMIN-001', path: normalizePath(ref) }
  return {
    device: ref.slice(0, split),
    path: normalizePath(ref.slice(split + 2)),
  }
}

function connected(device: string): boolean {
  const item = devices.find(d => d.id === device)
  return Boolean(item?.active && network.routerActive)
}

function logEvent(level: string, device: string, message: string): void {
  eventLog.unshift({
    time: new Date().toLocaleString('de-DE'),
    level,
    device,
    message,
  })
  if (eventLog.length > 300) eventLog.length = 300
}

function ensureDirectory(device: string, path: string): void {
  const normalized = normalizePath(path)
  if (fileSystem.some(f => f.device === device && f.path === normalized)) return
  if (normalized !== '/') ensureDirectory(device, parentPath(normalized))
  fileSystem.push({
    device, path: normalized, kind: 'folder', content: '',
    deleted: false, modified: Date.now(), permissions: 'drwxr-xr-x',
  })
}

function addFile(device: string, path: string, content: string): void {
  const normalized = normalizePath(path)
  ensureDirectory(device, parentPath(normalized))
  const existing = fileSystem.find(f => f.device === device && f.path === normalized)
  if (existing) {
    existing.content = content
    existing.deleted = false
    existing.modified = Date.now()
    return
  }
  fileSystem.push({
    device, path: normalized, kind: 'file', content,
    deleted: false, modified: Date.now(), permissions: '-rw-r--r--',
  })
}

function seedFileSystem(): void {
  for (const device of devices) ensureDirectory(device.id, '/')

  addFile('WS-ADMIN-001', '/etc/hostname', 'ws-admin-001\n')
  addFile('WS-ADMIN-001', '/etc/os-release',
    'NAME="Nordwerk Server OS"\nVERSION="1.0"\nID=nordwerk\n')
  addFile('WS-ADMIN-001', '/etc/hosts',
    '127.0.0.1 localhost\n192.168.10.10 nw-dc-01\n192.168.10.20 nw-srv-01\n')
  addFile('WS-ADMIN-001', '/home/administrator/.bashrc',
    '# Nordwerk-Shell-Konfiguration\nalias ll="ls -la"\n')
  addFile('WS-ADMIN-001', '/home/administrator/Documents/systeminfo.txt',
    'Nordwerk GmbH\nArbeitsplatz: WS-ADMIN-001\nBetriebssystem: Nordwerk Desktop 1.0\nArbeitsspeicher: 8 GB\n')
  addFile('WS-ADMIN-001', '/home/administrator/Documents/netzwerk-config.txt',
    'Netzwerkkonfiguration\nIPv4-Adresse: 192.168.10.25\nSubnetzmaske: 255.255.255.0\nGateway: 192.168.10.1\nDNS-Server: 192.168.10.10\n')
  addFile('WS-ADMIN-001', '/home/administrator/Documents/it-notizen.txt',
    'Interne IT-Notizen\n\nZuständig: IT-Administration\nNetzwerk: 192.168.10.0/24\n')
  addFile('WS-ADMIN-001', '/home/administrator/Desktop/README.txt',
    'Willkommen beim Nordwerk-Administrationsarbeitsplatz.\n')
  addFile('WS-ADMIN-001', '/var/log/system.log',
    '[INFO] Systemstart erfolgreich\n[INFO] Benutzer administrator angemeldet\n[WARN] Webserver ist gestoppt\n')
  addFile('WS-ADMIN-001', '/var/www/html/index.html',
    '<h1>Nordwerk Intranet</h1>\n<p>Interner Systemstatus</p>\n')
  addFile('WS-ADMIN-001', '/etc/nordwerk/network.conf',
    'ADDRESS=192.168.10.25\nGATEWAY=192.168.10.1\nDNS=192.168.10.10\n')

  addFile('NW-SRV-01', '/srv/shared/Allgemein/README.txt',
    'Allgemeine Unternehmensfreigabe\n')
  addFile('NW-SRV-01', '/srv/shared/Buchhaltung/abrechnung-2026.txt',
    'Buchhaltung – Abrechnungsübersicht 2026\nDokument: ABR-2026-01\nStatus: Intern\n')
  addFile('NW-SRV-01', '/srv/shared/Buchhaltung/kostenstellen.csv',
    'Kostenstelle;Bezeichnung;Status\n100;Verwaltung;Aktiv\n200;Buchhaltung;Aktiv\n')
  addFile('NW-SRV-01', '/srv/shared/Personal/mitarbeiterliste.txt',
    'Interne Mitarbeiterübersicht\nZugriff nur für Personalverwaltung.\n')
  addFile('NW-SRV-01', '/etc/samba/smb.conf',
    '[global]\nworkgroup=NORDWERK\nsecurity=user\n')
  addFile('NW-SRV-01', '/var/log/samba.log',
    '[INFO] SMB-Dienst gestartet\n[INFO] Freigabe Buchhaltung geladen\n')

  addFile('NW-DC-01', '/etc/hostname', 'nw-dc-01\n')
  addFile('NW-DC-01', '/etc/dns/zones/nordwerk.local',
    'nordwerk.local. IN SOA nw-dc-01.nordwerk.local.\nws-admin-001 IN A 192.168.10.25\nnw-srv-01 IN A 192.168.10.20\n')
  addFile('NW-DC-01', '/var/log/dns.log',
    '[INFO] DNS-Zone nordwerk.local geladen\n[INFO] Forwarder erreichbar\n')

  for (const service of services) {
    addFile(
      'NW-SRV-01',
      `/etc/nordwerk/services/${service.id}.conf`,
      service.config + '\n',
    )
  }
}

seedFileSystem()
logEvent('INFO', 'NW-DC-01', 'Domain Controller und DNS betriebsbereit')
logEvent('INFO', 'NW-SRV-01', 'Dateiserver und Freigaben verfügbar')
logEvent('WARN', 'NW-SRV-01', 'Webserver ist gestoppt')
logEvent('INFO', 'WS-ADMIN-001', 'Administrationsarbeitsplatz gestartet')

function makeBackup(label: string): SimBackup | null {
  if (!connected('NW-BACKUP-01')) {
    logEvent('ERROR', 'NW-BACKUP-01', 'Sicherung fehlgeschlagen: Backup-Server nicht erreichbar')
    return null
  }

  const snapshot = fileSystem
    .filter(f => f.device === 'WS-ADMIN-001' && f.kind === 'file' && !f.deleted)
    .map(f => ({ path: f.path, content: f.content, permissions: f.permissions }))

  const id = `backup-${Date.now().toString(36)}-${backups.length + 1}`
  const folder = `/backups/WS-ADMIN-001/${id}`
  ensureDirectory('NW-BACKUP-01', folder)

  addFile(
    'NW-BACKUP-01',
    `${folder}/manifest.txt`,
    `Nordwerk-Dateisicherung\nID: ${id}\nErstellt: ${new Date().toLocaleString('de-DE')}\nDateien: ${snapshot.length}\n`,
  )

  for (const file of snapshot) {
    addFile('NW-BACKUP-01', `${folder}/files${file.path}`, file.content)
  }

  const size = snapshot.reduce((sum, f) => sum + new TextEncoder().encode(f.content).length, 0)
  const backup: SimBackup = {
    id,
    label,
    date: new Date().toLocaleString('de-DE'),
    size,
    snapshot,
  }
  backups.unshift(backup)
  logEvent('INFO', 'NW-BACKUP-01', `Sicherung erstellt: ${id} (${snapshot.length} Dateien)`)
  return backup
}

makeBackup('Automatische Vollsicherung')

export function getSimulationUsers() {
  return users.map(user => ({ ...user }))
}

export function getSimulationNetwork() {
  return {
    ip: network.ip,
    dns: network.dns,
    gateway: network.gateway,
    routerActive: network.routerActive,
    connected: connected('WS-ADMIN-001'),
  }
}

export function getSimulationDevices() {
  return devices.map(device => ({
    ...device,
    connected: connected(device.id),
  }))
}

export function getSimulationEvents() {
  return eventLog.map(event => ({ ...event }))
}

export function getSimulationBackups() {
  return backups.map(backup => ({
    id: backup.id,
    label: backup.label,
    date: backup.date,
    size: backup.size,
    files: backup.snapshot.length,
  }))
}

function sizeLabel(file: SimFile): string {
  if (file.kind === 'folder') return '—'
  const bytes = new TextEncoder().encode(file.content).length
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

export function getSimulationFileEntries(folderRef: string): SimulationFileEntry[] {
  if (folderRef === 'trash') {
    return fileSystem.filter(f => f.deleted).map(f => ({
      id: fileRef(f.device, f.path),
      name: baseName(f.path),
      kind: f.kind,
      size: sizeLabel(f),
      device: f.device,
      connected: connected(f.device),
    }))
  }

  const { device, path } = parseRef(folderRef)

  if (device === 'WS-ADMIN-001' && path === '/network') {
    return devices.filter(d => d.id !== 'WS-ADMIN-001').map(d => ({
      id: fileRef(d.id, '/'),
      name: d.id,
      kind: 'folder',
      size: d.role,
      device: d.id,
      connected: connected(d.id),
    }))
  }

  return fileSystem
    .filter(f => f.device === device && parentPath(f.path) === path && !f.deleted)
    .map(f => ({
      id: fileRef(f.device, f.path),
      name: baseName(f.path),
      kind: f.kind,
      size: sizeLabel(f),
      device: f.device,
      connected: connected(f.device),
    }))
}

export function findSimulationFiles(query: string): SimulationFileEntry[] {
  const needle = query.trim().toLocaleLowerCase('de-DE')
  if (!needle) return []
  return fileSystem
    .filter(f => !f.deleted &&
      (baseName(f.path).toLocaleLowerCase('de-DE').includes(needle) ||
       f.path.toLocaleLowerCase('de-DE').includes(needle) ||
       f.device.toLocaleLowerCase('de-DE').includes(needle)))
    .map(f => ({
      id: fileRef(f.device, f.path),
      name: baseName(f.path),
      kind: f.kind,
      size: sizeLabel(f),
      device: f.device,
      connected: connected(f.device),
    }))
    .slice(0, 100)
}

export function getSimulationFile(ref: string) {
  const parsed = parseRef(ref)
  const file = fileSystem.find(f =>
    f.device === parsed.device && f.path === parsed.path
  )
  return file ? { ...file } : undefined
}

export function saveSimulationFile(ref: string, content: string): boolean {
  const parsed = parseRef(ref)
  if (!connected(parsed.device)) return false
  const file = fileSystem.find(f =>
    f.device === parsed.device && f.path === parsed.path && !f.deleted
  )
  if (!file || file.kind !== 'file') return false
  file.content = content
  file.modified = Date.now()
  logEvent('INFO', parsed.device, `Datei gespeichert: ${parsed.path}`)
  return true
}

export function createSimulationFile(
  folderRef: string,
  name: string,
  kind: 'file' | 'folder',
): string | null {
  const { device, path } = parseRef(folderRef)
  const safeName = name.trim().replace(/[\\/]/g, '-')
  if (!safeName || safeName === '.' || safeName === '..' || !connected(device)) return null
  const pathName = normalizePath(`${path}/${safeName}`)
  if (fileSystem.some(f => f.device === device && f.path === pathName && !f.deleted)) return null
  if (kind === 'folder') ensureDirectory(device, pathName)
  else addFile(device, pathName, '')
  logEvent('INFO', device, `${kind === 'folder' ? 'Ordner' : 'Datei'} erstellt: ${pathName}`)
  return fileRef(device, pathName)
}

export function moveSimulationFileToTrash(ref: string): boolean {
  const parsed = parseRef(ref)
  if (!connected(parsed.device)) return false
  const file = fileSystem.find(f =>
    f.device === parsed.device && f.path === parsed.path && !f.deleted
  )
  if (!file || file.path === '/') return false
  for (const item of fileSystem) {
    if (item.device === parsed.device &&
        (item.path === parsed.path || item.path.startsWith(`${parsed.path}/`))) {
      item.deleted = true
    }
  }
  logEvent('WARN', parsed.device, `In den Papierkorb verschoben: ${parsed.path}`)
  return true
}

export function restoreSimulationFile(ref: string): boolean {
  const parsed = parseRef(ref)
  const file = fileSystem.find(f =>
    f.device === parsed.device && f.path === parsed.path && f.deleted
  )
  if (!file) return false
  for (const item of fileSystem) {
    if (item.device === parsed.device &&
        (item.path === parsed.path || item.path.startsWith(`${parsed.path}/`))) {
      item.deleted = false
    }
  }
  logEvent('INFO', parsed.device, `Datei wiederhergestellt: ${parsed.path}`)
  return true
}

export function permanentlyDeleteSimulationFile(ref: string): boolean {
  const parsed = parseRef(ref)
  const before = fileSystem.length
  for (let i = fileSystem.length - 1; i >= 0; i--) {
    const item = fileSystem[i]
    if (item.device === parsed.device &&
        (item.path === parsed.path || item.path.startsWith(`${parsed.path}/`))) {
      fileSystem.splice(i, 1)
    }
  }
  if (fileSystem.length === before) return false
  logEvent('WARN', parsed.device, `Endgültig gelöscht: ${parsed.path}`)
  return true
}

function terminalFile(path: string): SimFile | undefined {
  const normalized = normalizePath(path)
  return fileSystem.find(f =>
    f.device === 'WS-ADMIN-001' && f.path === normalized && !f.deleted
  )
}

function terminalChildren(path: string): SimFile[] {
  const normalized = normalizePath(path)
  return fileSystem.filter(f =>
    f.device === 'WS-ADMIN-001' &&
    parentPath(f.path) === normalized &&
    !f.deleted
  )
}

function resolveTerminalPath(path: string): string {
  if (!path || path === '~') return '/home/administrator'
  if (path.startsWith('~/')) path = `/home/administrator/${path.slice(2)}`
  return normalizePath(path.startsWith('/') ? path : `${terminalCwd}/${path}`)
}

function tokenize(command: string): string[] {
  return (command.match(/"[^"]*"|'[^']*'|[^\s]+/g) ?? [])
    .map(part => part.replace(/^["']|["']$/g, ''))
}

const commandHelp: Record<string, string> = {
  ls: 'ls [OPTION] [PFAD] – Dateien und Ordner auflisten. Optionen: -a, -l, -la.',
  cd: 'cd [PFAD] – Arbeitsverzeichnis wechseln. cd .. geht eine Ebene zurück.',
  pwd: 'pwd – Aktuelles Arbeitsverzeichnis anzeigen.',
  cat: 'cat DATEI – Dateiinhalt anzeigen.',
  touch: 'touch DATEI – Leere Datei erstellen.',
  mkdir: 'mkdir [-p] ORDNER – Ordner erstellen.',
  rm: 'rm [-r] DATEI – Element in den simulierten Papierkorb verschieben.',
  cp: 'cp QUELLE ZIEL – Datei kopieren.',
  mv: 'mv QUELLE ZIEL – Datei verschieben oder umbenennen.',
  grep: 'grep SUCHTEXT DATEI – Text in einer Datei suchen.',
  find: 'find PFAD -name MUSTER – Dateien und Ordner suchen.',
  ip: 'ip addr | ip route – Simulierte Netzwerkkonfiguration anzeigen.',
  ping: 'ping HOST – Erreichbarkeit eines simulierten Netzwerkgeräts prüfen.',
  systemctl: 'systemctl status|start|stop|list-units DIENST – Simulierte Dienste verwalten.',
  ss: 'ss -tulpen – Aktive simulierte Netzwerkports anzeigen.',
  df: 'df -h – Simulierte Datenträgerbelegung anzeigen.',
  free: 'free -h – Simulierte Speichernutzung anzeigen.',
  ps: 'ps aux – Simulierte Prozesse anzeigen.',
  journalctl: 'journalctl [-n ANZAHL] – Ereignisprotokoll anzeigen.',
  chmod: 'chmod RECHTE DATEI – Dateirechte ändern.',
  chown: 'chown BENUTZER DATEI – Eigentümer simuliert ändern.',
}

export function executeSimulationCommand(raw: string, username: string): string {
  const args = tokenize(raw.trim())
  const command = args.shift() ?? ''
  if (!command) return ''

  if (command === 'clear') return '__CLEAR__'
  if (command === 'help' || command === 'man') {
    if (args[0] && commandHelp[args[0]]) return commandHelp[args[0]]
    return [
      'Nordwerk Server OS – simulierte Linux-Befehle',
      'Dateien: ls, cd, pwd, cat, touch, mkdir, rm, cp, mv, grep, find, head, tail, wc',
      'System: whoami, id, groups, hostname, uname, date, uptime, who, ps, df, free',
      'Netzwerk: ip, ping, ss',
      'Dienste und Protokolle: systemctl, journalctl',
      'Weitere: echo, printf, chmod, chown, clear, history, help, man',
      'Hinweis: Alle Befehle wirken nur auf das simulierte Nordwerk-System.',
    ].join('\n')
  }

  if (args.includes('--help') || args.includes('-h')) {
    return commandHelp[command] ?? `Hilfe für ${command}: help`
  }

  const pathArgs = args.filter(a => !a.startsWith('-'))
  const firstPath = pathArgs[0] ?? ''
  const secondPath = pathArgs[1] ?? ''

  switch (command) {
    case 'pwd':
      return terminalCwd
    case 'whoami':
      return username
    case 'hostname':
      return 'ws-admin-001'
    case 'id':
      return `uid=1000(${username}) gid=1000(it-admin) groups=1000(it-admin),27(sudo)`
    case 'groups':
      return 'it-admin sudo nordwerk'
    case 'uname':
      return args.includes('-a')
        ? 'Linux ws-admin-001 6.8.0-nordwerk x86_64 GNU/Linux'
        : 'Linux'
    case 'date':
      return new Date().toString()
    case 'uptime':
      return ' 20:00:00 up 12 days,  3:21,  2 users,  load average: 0.23, 0.18, 0.12'
    case 'who':
      return `${username}  pts/0  ${new Date().toLocaleTimeString('de-DE')} (192.168.10.25)`
    case 'echo':
      return args.join(' ')
    case 'printf':
      return args.join(' ').replace(/\\n/g, '\n').replace(/\\t/g, '\t')
    case 'ls': {
      const path = resolveTerminalPath(firstPath || terminalCwd)
      const node = terminalFile(path)
      if (node?.kind === 'file') return baseName(path)
      if (node && node.kind !== 'folder') return `ls: ${path}: Kein Verzeichnis`
      if (!node) return `ls: Zugriff auf '${path}' nicht möglich: Datei oder Verzeichnis nicht gefunden`
      const children = terminalChildren(path)
      return args.includes('-l') || args.includes('-la') || args.includes('-al')
        ? children.map(f => `${f.permissions}  ${f.kind === 'folder' ? 2 : 1} ${f.kind === 'folder' ? 'root' : 'administrator'} ${f.kind === 'folder' ? 'root' : 'it-admin'} ${sizeLabel(f).padStart(6)} ${baseName(f.path)}${f.kind === 'folder' ? '/' : ''}`).join('\n') || 'Verzeichnis leer'
        : children.map(f => `${baseName(f.path)}${f.kind === 'folder' ? '/' : ''}`).join('  ') || 'Verzeichnis leer'
    }
    case 'cd': {
      const path = resolveTerminalPath(firstPath || '/home/administrator')
      const node = terminalFile(path)
      if (!node || node.kind !== 'folder') return `cd: ${firstPath}: Kein Verzeichnis`
      terminalCwd = path
      return ''
    }
    case 'cat': {
      if (!firstPath) return 'cat: Dateiname fehlt'
      const file = terminalFile(resolveTerminalPath(firstPath))
      return file?.kind === 'file'
        ? file.content
        : `cat: ${firstPath}: Datei nicht gefunden`
    }
    case 'touch': {
      if (!firstPath) return commandHelp.touch
      const path = resolveTerminalPath(firstPath)
      if (terminalFile(path)) return ''
      const folder = parentPath(path)
      if (!terminalFile(folder)) return `touch: Verzeichnis nicht gefunden: ${folder}`
      addFile('WS-ADMIN-001', path, '')
      logEvent('INFO', 'WS-ADMIN-001', `Datei erstellt: ${path}`)
      return ''
    }
    case 'mkdir': {
      if (!firstPath) return commandHelp.mkdir
      const path = resolveTerminalPath(firstPath)
      if (terminalFile(path)) return `mkdir: kann Verzeichnis '${path}' nicht erstellen: existiert bereits`
      if (!args.includes('-p') && !terminalFile(parentPath(path))) {
        return `mkdir: übergeordnetes Verzeichnis fehlt: ${parentPath(path)}`
      }
      ensureDirectory('WS-ADMIN-001', path)
      logEvent('INFO', 'WS-ADMIN-001', `Ordner erstellt: ${path}`)
      return ''
    }
    case 'rm': {
      if (!firstPath) return commandHelp.rm
      const path = resolveTerminalPath(firstPath)
      const file = terminalFile(path)
      if (!file) return `rm: kann '${firstPath}' nicht entfernen: Datei nicht gefunden`
      if (file.kind === 'folder' && !args.includes('-r')) return `rm: '${firstPath}' ist ein Verzeichnis; verwenden Sie rm -r`
      moveSimulationFileToTrash(fileRef('WS-ADMIN-001', path))
      return ''
    }
    case 'cp':
    case 'mv': {
      if (!firstPath || !secondPath) return commandHelp[command]
      const sourcePath = resolveTerminalPath(firstPath)
      const source = terminalFile(sourcePath)
      if (!source || source.kind !== 'file') return `${command}: Quelldatei nicht gefunden`
      let destPath = resolveTerminalPath(secondPath)
      if (terminalFile(destPath)?.kind === 'folder') destPath = `${destPath}/${baseName(sourcePath)}`
      if (command === 'mv') {
        source.path = destPath
        source.modified = Date.now()
      } else {
        addFile('WS-ADMIN-001', destPath, source.content)
      }
      logEvent('INFO', 'WS-ADMIN-001', `${command}: ${sourcePath} -> ${destPath}`)
      return ''
    }
    case 'grep': {
      const search = firstPath
      const file = terminalFile(resolveTerminalPath(secondPath))
      if (!search || !file || file.kind !== 'file') return commandHelp.grep
      return file.content.split('\n')
        .map((line, i) => line.includes(search) ? `${i + 1}:${line}` : '')
        .filter(Boolean).join('\n') || 'Keine Treffer.'
    }
    case 'find': {
      const root = resolveTerminalPath(firstPath || '.')
      const patternIndex = args.indexOf('-name')
      const pattern = patternIndex >= 0 ? args[patternIndex + 1] : ''
      const all = fileSystem.filter(f =>
        f.device === 'WS-ADMIN-001' && !f.deleted &&
        (f.path === root || f.path.startsWith(`${root}/`)) &&
        (!pattern || baseName(f.path).includes(pattern.replace(/\*/g, '')))
      )
      return all.map(f => f.path).join('\n') || 'Keine Treffer.'
    }
    case 'head':
    case 'tail':
    case 'wc': {
      const file = terminalFile(resolveTerminalPath(firstPath))
      if (!file || file.kind !== 'file') return `${command}: Datei nicht gefunden`
      const lines = file.content.split('\n')
      if (command === 'head') return lines.slice(0, 10).join('\n')
      if (command === 'tail') return lines.slice(-10).join('\n')
      return `${lines.length} Zeilen ${file.content.split(/\s+/).filter(Boolean).length} Wörter ${new TextEncoder().encode(file.content).length} Bytes`
    }
    case 'ip': {
      const net = getSimulationNetwork()
      if (args[0] === 'route') {
        return net.routerActive
          ? `default via ${net.gateway} dev eth0\n192.168.10.0/24 dev eth0`
          : 'Keine Standardroute vorhanden.'
      }
      if (args[0] === 'addr' || args[0] === 'a') {
        return `1: lo: <LOOPBACK,UP> inet 127.0.0.1/8\n2: eth0: <BROADCAST,MULTICAST,${net.connected ? 'UP' : 'DOWN'}> inet ${net.ip}/24`
      }
      return commandHelp.ip
    }
    case 'ping': {
      const host = firstPath
      const device = devices.find(d => d.id.toLowerCase() === host.toLowerCase() || d.ip === host)
      if (!network.routerActive) return `ping: Netzwerk nicht erreichbar – Router/Gateway ist ausgefallen.`
      if (!device || !device.active) return `ping: ${host}: Zielhost nicht erreichbar`
      return `PING ${host}\n64 bytes from ${device.ip}: icmp_seq=1 ttl=64 time=1.2 ms\n64 bytes from ${device.ip}: icmp_seq=2 ttl=64 time=1.0 ms\n--- ${host} ping statistics ---\n2 Pakete übertragen, 2 empfangen, 0% Verlust`
    }
    case 'systemctl': {
      const sub = args[0]
      if (sub === 'list-units') return services.map(s => `${s.active ? 'active' : 'inactive'}  ${s.id}.service  ${s.name}`).join('\n')
      const service = services.find(s => s.id === args[1] || `${s.id}.service` === args[1] || s.name.toLowerCase() === (args[1] ?? '').toLowerCase())
      if (!service) return 'Dienst nicht gefunden. Verwenden Sie systemctl list-units.'
      if (sub === 'status') return `● ${service.id}.service - ${service.name}\n   Loaded: loaded (/etc/systemd/system/${service.id}.service)\n   Active: ${service.active ? 'active (running)' : 'inactive (dead)'}\n   Main PID: ${service.active ? service.pid : '—'}`
      if (sub === 'start' || sub === 'stop') {
        service.active = sub === 'start'
        service.pid = service.active ? 1100 + services.indexOf(service) : 0
        logEvent('INFO', 'NW-SRV-01', `Dienst ${service.name} ${service.active ? 'gestartet' : 'gestoppt'}`)
        return `${service.name}: ${service.active ? 'gestartet' : 'gestoppt'}`
      }
      return commandHelp.systemctl
    }
    case 'ss':
      return [
        'Netid State   Local Address:Port   Prozess',
        ...services.filter(s => s.active && s.port).map(s => `tcp   LISTEN  0.0.0.0:${s.port}   ${s.name}`),
      ].join('\n')
    case 'ps':
      return `USER         PID  COMMAND\nroot           1  systemd\nroot         812  dns-server\nroot         834  dhcp-server\nroot         905  smbd\n${username.padEnd(12)} 1100  nordwerk-terminal`
    case 'df':
      return 'Dateisystem      Größe Benutzt Verfügbar Verw% Eingehängt auf\n/dev/sda1        120G    58G       56G   51% /'
    case 'free':
      return '              Gesamt  Belegt  Frei\nSpeicher:      8192M   4980M  3212M\nSwap:          2048M      0M  2048M'
    case 'journalctl': {
      const limit = args.includes('-n') ? Math.max(1, Number(args[args.indexOf('-n') + 1]) || 10) : 10
      return eventLog.slice(0, limit).reverse()
        .map(e => `${e.time} ${e.device} ${e.level}: ${e.message}`).join('\n')
    }
    case 'chmod': {
      if (!firstPath || !secondPath) return commandHelp.chmod
      const file = terminalFile(resolveTerminalPath(secondPath))
      if (!file) return 'chmod: Datei nicht gefunden'
      file.permissions = firstPath
      logEvent('INFO', 'WS-ADMIN-001', `Rechte geändert: ${secondPath} (${firstPath})`)
      return ''
    }
    case 'chown': {
      if (!firstPath || !secondPath) return commandHelp.chown
      if (!terminalFile(resolveTerminalPath(secondPath))) return 'chown: Datei nicht gefunden'
      logEvent('INFO', 'WS-ADMIN-001', `Eigentümer geändert: ${secondPath} (${firstPath})`)
      return ''
    }
    case 'history':
      return 'Die Befehlshistorie wird im Terminalfenster geführt.'
    case 'sudo':
      return `Simulierter Administratorzugriff für ${username}.`
    default:
      return `Befehl nicht gefunden: ${command}\n${commandHelp[command] ?? 'Verwenden Sie help für eine Befehlsübersicht.'}`
  }
}

const button = (action: string, label: string, index = -1) =>
  `<button class="sim-button" data-task-action="${action}" data-index="${index}">${actionIcon(action)}<span>${label}</span></button>`

export function renderTaskApp(id: TaskAppId): string {
  switch (id) {
    case 'users':
      return `<div class="sim-page">
        <h2>Benutzerverwaltung</h2>
        <p>Konten, Gruppen und Berechtigungen</p>
        ${button('add-user', 'Benutzer anlegen')}
        ${users.map((u, i) => `
          <div class="sim-service">
            <span><strong>${esc(u.name)}</strong><small>${esc(u.role)} · ${esc(u.permissions)}</small></span>
            <span class="${u.active ? 'online' : 'offline'}">${u.active ? 'Aktiv' : 'Deaktiviert'}</span>
            ${button('toggle-user', u.active ? 'Deaktivieren' : 'Aktivieren', i)}
            ${button('change-user-role', 'Berechtigungen', i)}
            ${button('rename-user', 'Umbenennen', i)}
            ${button('delete-user', 'Löschen', i)}
          </div>`).join('')}
      </div>`

    case 'network':
      return `<div class="sim-page">
        <h2>Netzwerkverwaltung</h2>
        <p>Gateway, Netzwerkkarte und Geräte im Unternehmensnetz</p>
        <div class="sim-service">
          <span><strong>Router / Gateway</strong><small>${esc(network.gateway)}</small></span>
          <span class="${network.routerActive ? 'online' : 'offline'}">${network.routerActive ? 'Online' : 'Ausgefallen'}</span>
          ${button('toggle-router', network.routerActive ? 'Router ausschalten' : 'Router einschalten')}
        </div>
        <div class="sim-form-grid">
          <label>IPv4-Adresse<input id="sim-ip" value="${esc(network.ip)}"></label>
          <label>DNS-Server<input id="sim-dns" value="${esc(network.dns)}"></label>
          <label>Gateway<input id="sim-gateway" value="${esc(network.gateway)}"></label>
        </div>
        ${button('save-network', 'Einstellungen übernehmen')}
        <h3>Netzwerkgeräte</h3>
        ${devices.map((d, i) => `
          <div class="sim-service">
            <span><strong>${esc(d.id)}</strong><small>${esc(d.role)} · ${esc(d.ip)}</small></span>
            <span class="${connected(d.id) ? 'online' : 'offline'}">${connected(d.id) ? 'Verbunden' : 'Nicht erreichbar'}</span>
            ${button('toggle-device', d.active ? 'Gerät deaktivieren' : 'Gerät aktivieren', i)}
          </div>`).join('')}
        ${!network.routerActive ? '<p class="sim-warning">Gateway ausgefallen: Netzwerkverbindungen sind unterbrochen.</p>' : ''}
      </div>`

    case 'services':
      return `<div class="sim-page">
        <h2>Diensteverwaltung</h2>
        <p>Systemdienste, Cron-Aufgaben, Konfigurationen und Ports</p>
        ${services.map((s, i) => `
          <div class="sim-service service-config-row">
            <span><strong>${esc(s.name)}</strong><small>${esc(s.description)} · ${s.port ? `TCP/UDP ${s.port}` : 'Geplanter Dienst'}</small></span>
            <span class="${s.active ? 'online' : 'offline'}">${s.active ? 'Aktiv' : 'Gestoppt'}</span>
            ${button('toggle-service', s.active ? 'Stoppen' : 'Starten', i)}
            <details class="service-config-details">
              <summary>Konfiguration bearbeiten</summary>
              <textarea class="service-config" data-index="${i}" rows="5">${esc(s.config)}</textarea>
              ${button('save-service-config', 'Konfiguration speichern', i)}
            </details>
          </div>`).join('')}
        <h3>Offene Netzwerkports</h3>
        <div class="sim-log">
          ${services.filter(s => s.active && s.port).map(s =>
            `<p>TCP ${s.port} · ${esc(s.name)} · LISTEN</p>`
          ).join('') || '<p>Keine offenen Ports.</p>'}
        </div>
        <h3>Cron-Aufgaben</h3>
        <div class="sim-log">
          <p>0 2 * * * · Automatische Datensicherung</p>
          <p>*/15 * * * * · Systemstatus prüfen</p>
        </div>
      </div>`

    case 'events':
      return `<div class="sim-page">
        <h2>Netzwerkweite Ereignisanzeige</h2>
        <p>Protokolle aller simulierten Geräte</p>
        ${button('refresh-events', 'Aktualisieren')}
        <div class="sim-log">
          ${eventLog.map(e => `<p><strong>${esc(e.time)}</strong> · ${esc(e.device)} · ${esc(e.level)} · ${esc(e.message)}</p>`).join('')}
        </div>
      </div>`

    case 'backups':
      return `<div class="sim-page">
        <h2>Sicherungen</h2>
        <p>Snapshots des Administrationsarbeitsplatzes auf NW-BACKUP-01</p>
        ${button('create-backup', 'Neue Vollsicherung erstellen')}
        ${backups.map((b, i) => `
          <div class="sim-service">
            <span><strong>${esc(b.label)}</strong><small>${esc(b.date)} · ${b.snapshot.length} Dateien · ${(b.size / 1024).toFixed(1)} KB</small></span>
            ${button('restore-backup', 'Wiederherstellen', i)}
            ${button('delete-backup', 'Löschen', i)}
          </div>`).join('')}
      </div>`

    case 'tickets':
      return `<div class="sim-page">
        <h2>IT-Service-Desk</h2>
        <p>Aufgaben und Störungen aus dem Unternehmen</p>
        ${tasks.map((task, i) => {
          const status = ticketStatuses[task.id] ?? 'Offen'
          return `<article class="ticket-card">
            <div class="ticket-heading">
              <strong>${esc(task.id)} · ${esc(task.title)}</strong>
              <span class="task-priority ${task.priority === 'Dringend' ? 'urgent' : ''}">${esc(task.priority)}</span>
            </div>
            <p>${esc(task.description)}</p>
            <div class="ticket-meta">
              <span>Eingereicht von: ${esc(task.submitter ?? 'IT-Service-Desk')}</span>
              <span>Status: ${esc(status)}</span>
            </div>
            <div class="ticket-actions">
              ${button('next-ticket', 'Status ändern', i)}
              <button class="sim-button" data-task-hint="${esc(task.id)}">Tipp anzeigen</button>
            </div>
          </article>`
        }).join('')}
      </div>`

    case 'monitoring':
      return `<div class="sim-page">
        <h2>Systemüberwachung</h2>
        <p>Simulierte Live-Messwerte</p>
        ${[['CPU-Auslastung', cpu], ['Arbeitsspeicher', ram], ['Datenträger', disk]]
          .map(([name, value]) => `
            <div class="sim-metric">
              <div><span>${name}</span><strong>${value}%</strong></div>
              <div class="sim-track"><i style="width:${value}%"></i></div>
            </div>`).join('')}
        <h3>Gerätestatus</h3>
        ${devices.map(d => `
          <div class="sim-service">
            <strong>${esc(d.id)}</strong>
            <span class="${connected(d.id) ? 'online' : 'offline'}">${connected(d.id) ? 'Erreichbar' : 'Nicht erreichbar'}</span>
          </div>`).join('')}
      </div>`

    case 'updates':
      return `<div class="sim-page">
        <h2>Systemupdates</h2>
        <p>${updates.filter(u => u.status === 'Verfügbar').length} verfügbare Updates</p>
        ${updates.map((u, i) => `
          <div class="sim-service">
            <span><strong>${esc(u.name)} (${esc(u.version)})</strong><small>${esc(u.description)}</small></span>
            <span class="${u.status === 'Installiert' ? 'online' : u.status === 'Abgelehnt' ? 'offline' : ''}">${esc(u.status)}</span>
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
  fields: {
    ip: string
    dns: string
    gateway: string
    name?: string
    role?: string
    config?: string
  },
): string {
  switch (action) {
    case 'add-user': {
      const name = fields.name?.trim()
      if (!name) return 'Kein Benutzername angegeben.'
      if (users.some(u => u.name.toLowerCase() === name.toLowerCase())) return 'Benutzername bereits vergeben.'
      users.push({
        name,
        role: fields.role || 'Mitarbeiter',
        active: true,
        permissions: fields.role === 'Administratoren' ? 'Vollzugriff' : 'Standardzugriff',
      })
      logEvent('INFO', 'NW-DC-01', `Benutzerkonto angelegt: ${name}`)
      return `Benutzer ${name} angelegt.`
    }
    case 'toggle-user': {
      const user = users[index]
      if (!user) return ''
      user.active = !user.active
      logEvent('INFO', 'NW-DC-01', `Benutzer ${user.name} ${user.active ? 'aktiviert' : 'deaktiviert'}`)
      return `Benutzer ${user.name}: ${user.active ? 'aktiviert' : 'deaktiviert'}`
    }
    case 'change-user-role': {
      const user = users[index]
      if (!user || !fields.role) return ''
      user.role = fields.role
      user.permissions = fields.role === 'Administratoren'
        ? 'Vollzugriff'
        : fields.role === 'Gäste' ? 'Nur Lesen' : 'Standardzugriff'
      logEvent('WARN', 'NW-DC-01', `Berechtigungen für ${user.name} geändert: ${user.role}`)
      return `Berechtigungen für ${user.name} geändert.`
    }
    case 'rename-user': {
      const user = users[index]
      const name = fields.name?.trim()
      if (!user || !name) return ''
      if (users.some((u, i) => i !== index && u.name.toLowerCase() === name.toLowerCase()))
        return 'Dieser Benutzername ist bereits vergeben.'
      const old = user.name
      user.name = name
      logEvent('INFO', 'NW-DC-01', `Benutzer ${old} umbenannt in ${name}`)
      return `Benutzer ${old} wurde in ${name} umbenannt.`
    }
    case 'delete-user': {
      const user = users[index]
      if (!user) return ''
      if (user.role === 'Administratoren' || user.name === 'administrator')
        return 'Das Administratorkonto kann nicht gelöscht werden.'
      users.splice(index, 1)
      logEvent('WARN', 'NW-DC-01', `Benutzerkonto gelöscht: ${user.name}`)
      return `Benutzer ${user.name} gelöscht.`
    }
    case 'save-network': {
      if (![fields.ip, fields.dns, fields.gateway].every(v => /^\d{1,3}(\.\d{1,3}){3}$/.test(v)))
        return 'Bitte gültige IPv4-Adressen eingeben.'
      network.ip = fields.ip
      network.dns = fields.dns
      network.gateway = fields.gateway
      logEvent('INFO', 'NW-DC-01', 'Netzwerkkonfiguration geändert')
      return 'Netzwerkeinstellungen gespeichert.'
    }
    case 'toggle-router':
      network.routerActive = !network.routerActive
      logEvent(network.routerActive ? 'INFO' : 'ERROR', 'NW-RTR-01',
        `Router ${network.routerActive ? 'wieder erreichbar' : 'ausgefallen'}`)
      return network.routerActive ? 'Router aktiviert. Netzwerkverbindungen wiederhergestellt.' : 'Router deaktiviert. Netzwerkverbindungen unterbrochen.'
    case 'toggle-device': {
      const device = devices[index]
      if (!device) return ''
      device.active = !device.active
      logEvent(device.active ? 'INFO' : 'ERROR', device.id,
        `Gerät ${device.active ? 'aktiviert' : 'deaktiviert'}`)
      return `${device.id}: ${device.active ? 'aktiviert' : 'deaktiviert'}`
    }
    case 'toggle-service': {
      const service = services[index]
      if (!service) return ''
      service.active = !service.active
      service.pid = service.active ? 1100 + index : 0
      logEvent(service.active ? 'INFO' : 'WARN', 'NW-SRV-01',
        `Dienst ${service.name} ${service.active ? 'gestartet' : 'gestoppt'}`)
      return `${service.name}: ${service.active ? 'gestartet' : 'gestoppt'}`
    }
    case 'save-service-config': {
      const service = services[index]
      if (!service || fields.config === undefined) return ''
      service.config = fields.config
      addFile('NW-SRV-01', `/etc/nordwerk/services/${service.id}.conf`, fields.config + '\n')
      logEvent('INFO', 'NW-SRV-01', `Konfiguration geändert: ${service.name}`)
      return `Konfiguration für ${service.name} gespeichert.`
    }
    case 'refresh-events':
      logEvent('INFO', 'WS-ADMIN-001', 'Ereignisanzeige aktualisiert')
      return 'Ereignisanzeige aktualisiert.'
    case 'create-backup': {
      const backup = makeBackup('Manuelle Vollsicherung')
      return backup ? `Sicherung erstellt: ${backup.id}` : 'Backup-Server nicht erreichbar.'
    }
    case 'restore-backup': {
      const backup = backups[index]
      if (!backup) return 'Sicherung nicht gefunden.'
      if (!connected('NW-BACKUP-01')) return 'Backup-Server nicht erreichbar.'
      for (let i = fileSystem.length - 1; i >= 0; i--) {
        if (fileSystem[i].device === 'WS-ADMIN-001' && fileSystem[i].kind === 'file') {
          fileSystem.splice(i, 1)
        }
      }
      for (const file of backup.snapshot) {
        addFile('WS-ADMIN-001', file.path, file.content)
        const restored = fileSystem.find(f => f.device === 'WS-ADMIN-001' && f.path === file.path)
        if (restored) restored.permissions = file.permissions
      }
      logEvent('WARN', 'WS-ADMIN-001', `Wiederherstellung aus Sicherung ${backup.id}`)
      return `Wiederherstellung abgeschlossen: ${backup.label}`
    }
    case 'delete-backup': {
      const backup = backups[index]
      if (!backup) return ''
      for (let i = fileSystem.length - 1; i >= 0; i--) {
        if (fileSystem[i].device === 'NW-BACKUP-01' &&
            fileSystem[i].path.startsWith(`/backups/WS-ADMIN-001/${backup.id}`)) {
          fileSystem.splice(i, 1)
        }
      }
      backups.splice(index, 1)
      logEvent('WARN', 'NW-BACKUP-01', `Sicherung gelöscht: ${backup.id}`)
      return 'Sicherung gelöscht.'
    }
    case 'next-ticket': {
      const task = tasks[index]
      if (!task) return ''
      const current = ticketStatuses[task.id] ?? 'Offen'
      ticketStatuses[task.id] = current === 'Offen'
        ? 'In Bearbeitung'
        : current === 'In Bearbeitung' ? 'Erledigt' : 'Offen'
      logEvent('INFO', 'WS-ADMIN-001', `Ticket ${task.id}: ${ticketStatuses[task.id]}`)
      return `${task.id}: ${ticketStatuses[task.id]}`
    }
    case 'refresh-monitor':
      cpu = Math.max(4, Math.min(95, cpu + Math.floor(Math.random() * 17) - 8))
      ram = Math.max(30, Math.min(90, ram + Math.floor(Math.random() * 9) - 4))
      disk = Math.min(95, disk + (Math.random() > 0.96 ? 1 : 0))
      return 'Messwerte aktualisiert.'
    case 'install-update': {
      const update = updates[index]
      if (!update || update.status !== 'Verfügbar') return ''
      update.status = 'Installiert'
      logEvent('INFO', 'NW-SRV-01', `Update installiert: ${update.name} ${update.version}`)
      return `${update.name} erfolgreich installiert.`
    }
    case 'reject-update': {
      const update = updates[index]
      if (!update || update.status !== 'Verfügbar') return ''
      update.status = 'Abgelehnt'
      logEvent('WARN', 'NW-SRV-01', `Update zurückgestellt: ${update.name}`)
      return `${update.name} wurde zurückgestellt.`
    }
    default:
      return ''
  }
}
