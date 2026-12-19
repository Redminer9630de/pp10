import { appIcon } from '../icons/app-icons'
import './desktop.css'
import { renderTaskApp, handleTaskAction, getSimulationUsers, type TaskAppId } from './task-apps'
import { renderTaskList, revealTaskHint } from '../tasks/task-manager'

type AppId = 'files' | 'terminal' | 'settings' | 'trash' | TaskAppId

const RUN_DURATION_MS = 30 * 60 * 1000

const apps: { id: AppId; name: string; icon: string }[] = [
  { id: 'files', name: 'Datei-Manager', icon: '▤' },
  { id: 'terminal', name: 'Terminal', icon: '>_' },
  { id: 'settings', name: 'Einstellungen', icon: '⚙' },
  { id: 'trash', name: 'Papierkorb', icon: '▥' },
  { id: 'users', name: 'Benutzer', icon: 'BE' },
  { id: 'network', name: 'Netzwerk', icon: 'NW' },
  { id: 'services', name: 'Dienste', icon: 'DI' },
  { id: 'events', name: 'Ereignisanzeige', icon: 'EV' },
  { id: 'backups', name: 'Sicherungen', icon: 'SI' },
  { id: 'tickets', name: 'IT-Tickets', icon: 'IT' },
  { id: 'monitoring', name: 'Monitoring', icon: 'MO' },
  { id: 'updates', name: 'Updates', icon: 'UP' },
]

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;',
  })[char] ?? char)
}


type VirtualFile = {
  name: string
  kind: 'folder' | 'file'
  size: string
  target?: string
}

const virtualFolders: Record<string, VirtualFile[]> = {
  home: [
    { name: 'Administrator', kind: 'folder', size: '—', target: 'administrator' },
    { name: 'Dokumente', kind: 'folder', size: '—', target: 'documents' },
    { name: 'Downloads', kind: 'folder', size: '—', target: 'downloads' },
    { name: 'Desktop', kind: 'folder', size: '—', target: 'desktop' },
    { name: 'systeminfo.txt', kind: 'file', size: '2 KB' },
    { name: 'netzwerk-config.txt', kind: 'file', size: '1 KB' },
  ],
  administrator: [
    { name: 'Dokumente', kind: 'folder', size: '—', target: 'documents' },
    { name: 'Desktop', kind: 'folder', size: '—', target: 'desktop' },
    { name: 'Downloads', kind: 'folder', size: '—', target: 'downloads' },
    { name: 'systeminfo.txt', kind: 'file', size: '2 KB' },
  ],
  desktop: [
    { name: 'Systeminformationen.txt', kind: 'file', size: '2 KB' },
    { name: 'Netzwerkkonfiguration.txt', kind: 'file', size: '1 KB' },
  ],
  documents: [
    { name: 'netzwerk-config.txt', kind: 'file', size: '1 KB' },
    { name: 'systeminfo.txt', kind: 'file', size: '2 KB' },
  ],
  downloads: [],
  system: [
    { name: 'Benutzer', kind: 'folder', size: '—', target: 'home' },
    { name: 'Programme', kind: 'folder', size: '—', target: 'system' },
    { name: 'Windows', kind: 'folder', size: '—', target: 'system' },
  ],
  network: [
    { name: 'NW-SRV-01', kind: 'folder', size: 'Server', target: 'system' },
    { name: 'NW-DC-01', kind: 'folder', size: 'Server', target: 'system' },
    { name: 'Benutzerkonten', kind: 'folder', size: 'Freigabe', target: 'network-users' },
  ],
  'network-users': [],
}

const folderLabels: Record<string, string> = {
  home: 'Benutzer',
  administrator: 'Administrator',
  desktop: 'Desktop',
  documents: 'Dokumente',
  downloads: 'Downloads',
  system: 'System (C:)',
  network: 'Netzwerk',
  'network-users': 'Netzwerk / Benutzerkonten',
}

const virtualFileContents: Record<string, string> = {
  'systeminfo.txt':
    'Nordwerk GmbH\\nArbeitsplatz: WS-ADMIN-001\\nBetriebssystem: Nordwerk Desktop 1.0\\nBenutzer: Administrator\\nArbeitsspeicher: 8 GB',
  'netzwerk-config.txt':
    'Netzwerkkonfiguration\\nIPv4-Adresse: 192.168.10.25\\nSubnetzmaske: 255.255.255.0\\nGateway: 192.168.10.1\\nDNS-Server: 192.168.10.10',
  'Systeminformationen.txt':
    'Nordwerk GmbH\\nArbeitsplatz: WS-ADMIN-001\\nBetriebssystem: Nordwerk Desktop 1.0',
  'Netzwerkkonfiguration.txt':
    'IPv4-Adresse: 192.168.10.25\\nGateway: 192.168.10.1\\nDNS: 192.168.10.10',
}

function renderFileManager(folder: string, user: string): string {
  const current = folderLabels[folder] ? folder : 'home'
  const items: VirtualFile[] = current === 'network-users'
    ? getSimulationUsers().map(user => ({
        name: `${user.name}.account`,
        kind: 'file' as const,
        size: user.active ? 'Aktiv' : 'Deaktiviert',
      }))
    : (virtualFolders[current] ?? [])
  const rows = items.map(item => {
    const isFolder = item.kind === 'folder'
    const icon = appIcon(isFolder ? 'folder' : 'file')
    const action = isFolder
      ? `data-folder="${escapeHtml(item.target ?? 'home')}"`
      : `data-file="${escapeHtml(item.name)}"`
    return `<button class="file-item" ${action}>
      <span>${icon}${escapeHtml(item.name)}</span>
      <span>${isFolder ? 'Dateiordner' : 'Textdokument'}</span>
      <span>${escapeHtml(item.size)}</span>
    </button>`
  }).join('')

  return `
    <div class="file-layout">
      <aside class="file-sidebar">
        <div class="file-sidebar-heading">Schnellzugriff</div>
        <button class="file-nav ${current === 'home' ? 'selected' : ''}" data-folder="home">${appIcon('home')}Startseite</button>
        <button class="file-nav ${current === 'desktop' ? 'selected' : ''}" data-folder="desktop">${appIcon('folder')}Desktop</button>
        <button class="file-nav ${current === 'documents' ? 'selected' : ''}" data-folder="documents">${appIcon('folder')}Dokumente</button>
        <button class="file-nav ${current === 'downloads' ? 'selected' : ''}" data-folder="downloads">${appIcon('download')}Downloads</button>
        <div class="file-sidebar-heading">Dieser PC</div>
        <button class="file-nav ${current === 'system' ? 'selected' : ''}" data-folder="system">${appIcon('folder')}System (C:)</button>
        <button class="file-nav ${current === 'network' ? 'selected' : ''}" data-folder="network">${appIcon('network')}Netzwerk</button>
      </aside>
      <section class="file-main">
        <div class="file-toolbar">
          <button class="file-back" aria-label="Zurück">‹</button>
          <button class="file-forward" aria-label="Vorwärts">›</button>
          <span class="file-path">${appIcon('home')} Dieser PC / ${escapeHtml(folderLabels[current])}</span>
          <input class="file-search" type="search" placeholder="Suchen"
            aria-label="Diesen Ordner durchsuchen">
        </div>
        <div class="file-table">
          <div class="file-table-head"><span>Name</span><span>Typ</span><span>Größe</span></div>
          ${rows || '<div class="file-empty">Dieser Ordner ist leer.</div>'}
        </div>
        <div class="file-status">${items.length} Elemente · ${escapeHtml(user)}</div>
      </section>
    </div>`
}

function renderSettingsPage(page: string, user: string): string {
  const network = getSimulationNetwork()

  if (page === 'network') {
    return `
      <h2>Netzwerk</h2>
      <div><span>IPv4-Adresse</span><strong>${escapeHtml(network.ip)}</strong></div>
      <div><span>Gateway</span><strong>${escapeHtml(network.gateway)}</strong></div>
      <div><span>DNS-Server</span><strong>${escapeHtml(network.dns)}</strong></div>
      <p>Diese Werte stammen aus der Netzwerkverwaltung.</p>
      <button type="button" data-app="network">Netzwerkverwaltung öffnen</button>`
  }

  if (page === 'users') {
    return `
      <h2>Benutzerkonten</h2>
      ${getSimulationUsers().map(u => `
        <div><span>${escapeHtml(u.name)}</span>
        <strong>${escapeHtml(u.role)} · ${u.active ? 'Aktiv' : 'Deaktiviert'}</strong></div>
      `).join('')}
      <button type="button" data-app="users">Benutzerverwaltung öffnen</button>`
  }

  if (page === 'display') {
    return `
      <h2>Anzeige</h2>
      <p>Darstellungseinstellungen der Arbeitsoberfläche.</p>
      <button type="button" data-display-contrast>
        Kontrast umschalten
      </button>`
  }

  return `
    <h2>Systeminformationen</h2>
    <div><span>Betriebssystem</span><strong>Nordwerk Desktop 1.0</strong></div>
    <div><span>Gerätename</span><strong>WS-ADMIN-001</strong></div>
    <div><span>Benutzer</span><strong>${escapeHtml(user)}</strong></div>
    <div><span>Status</span><strong class="online">● Online (Simulation)</strong></div>`
}

function appContent(id: AppId, user: string): string {
  switch (id) {
    case 'files':
      return renderFileManager('home', user)

    case 'terminal':
      return `
        <div class="terminal">
          <div class="terminal-output" tabindex="0" aria-label="Terminalausgabe">
            <p>Nordwerk Server Terminal [Version 1.0.0]</p>
            <p>Simulationsumgebung – keine echten Systembefehle.</p>
            <p class="muted">Nordwerk Server OS · Simulationssystem · Geben Sie help ein.</p>
          </div>
        </div>`

    case 'settings':
      return `
        <div class="settings-layout">
          <aside class="settings-sidebar">
            <button class="selected" data-settings-page="system">▧　System</button>
            <button data-settings-page="network">◉　Netzwerk</button>
            <button data-settings-page="users">♙　Benutzer</button>
            <button data-settings-page="display">▣　Anzeige</button>
          </aside>
          <section class="settings-main">
            ${renderSettingsPage('system', user)}
          </section>
        </div>`

    case 'trash':
      return `
        <div class="empty-state">
          <span>▥</span>
          <h2>Der Papierkorb ist leer</h2>
          <p>Gelöschte Elemente erscheinen hier.</p>
        </div>`
    default:
      return renderTaskApp(id as TaskAppId)
  }
}

export function renderDesktop(
  root: HTMLDivElement,
  username: string,
  difficulty = 'Sehr einfach',
): void {
  let zIndex = 10
  const runEndsAt = Date.now() + RUN_DURATION_MS

  root.innerHTML = `
    <main class="desktop">
      <section class="desktop-area">
        <div class="desktop-icons">
          ${apps.map(app => `
            <button class="desktop-icon" data-app="${app.id}">
              ${appIcon(app.id)}${app.name}
            </button>
          `).join('')}
        </div>
        <div class="window-layer"></div>
        <div class="desktop-watermark">
          <strong>NORDWERK</strong>
          <small>IT-ARBEITSPLATZ · SIMULATION</small>
        </div>
      </section>

      <footer class="taskbar">
        <button class="start-button" aria-label="Startmenü" aria-expanded="false">
          <span class="windows-logo"><i></i><i></i><i></i><i></i></span>
        </button>
        <div class="taskbar-apps">
          ${apps.slice(0, 3).map(app => `
            <button class="pinned-app" data-app="${app.id}" title="${app.name}">${appIcon(app.id)}</button>
          `).join('')}
        </div>
        <div class="taskbar-spacer"></div>
        <div class="system-tray">
          <span title="Netzwerk verbunden">${appIcon("wifi")}</span>
          <span title="Lautstärke">${appIcon("volume")}</span>
          <span>${escapeHtml(username)}</span>
          <time class="clock"></time>
        </div>
      </footer>

      <section class="start-menu" hidden>
        <div class="start-content">
          <div class="start-profile">
            <span class="user-avatar">${appIcon('users')}</span>
            <span class="start-profile-details">
              <strong>${escapeHtml(username)}</strong>
              <small>Administrator · Nordwerk GmbH</small>
            </span>
          </div>
          <div class="start-run-info">
            <span>Schwierigkeit</span><strong>${escapeHtml(difficulty)}</strong>
            <span>Verbleibende Zeit</span><strong class="remaining-time">30:00</strong>
          </div>
          <section class="start-tasks">
            <h2>Offene Aufgaben</h2>
            <div class="start-task-list">${renderTaskList()}</div>
          </section>
          <div class="start-bottom">
            <span>Nordwerk Desktop</span>
            <button class="logout-button" title="Abmelden">⏻</button>
          </div>
        </div>
      </section>
      <div class="context-menu" hidden role="menu"></div>
      <div class="logout-confirm" hidden>
        <section class="logout-dialog" role="alertdialog" aria-modal="true"
          aria-labelledby="logout-title">
          <h2 id="logout-title">Durchlauf beenden?</h2>
          <p>Wenn Sie sich jetzt abmelden, wird der aktuelle Durchlauf verworfen.
          Dieser Vorgang kann nicht rückgängig gemacht werden.</p>
          <div class="logout-actions">
            <button class="logout-cancel">Abbrechen</button>
            <button class="logout-confirm-button">Abmelden und verwerfen</button>
          </div>
        </section>
      </div>
    </main>
  `

  const layer = root.querySelector<HTMLElement>('.window-layer')!
  const menu = root.querySelector<HTMLElement>('.start-menu')!
  const startButton = root.querySelector<HTMLButtonElement>('.start-button')!
  const clock = root.querySelector<HTMLTimeElement>('.clock')!
  const remainingTime = root.querySelector<HTMLElement>('.remaining-time')!
  const contextMenu = root.querySelector<HTMLElement>('.context-menu')!
  const logoutConfirm = root.querySelector<HTMLElement>('.logout-confirm')!

  // Tipps im Startmenü schrittweise freischalten.
  menu.addEventListener('click', event => {
    const target = event.target
    if (!(target instanceof Element)) return

    const button = target.closest<HTMLButtonElement>('[data-task-hint]')
    if (!button) return

    const taskId = button.dataset.taskHint
    if (!taskId || !revealTaskHint(taskId)) return

    const list = menu.querySelector<HTMLElement>('.start-task-list')
    if (list) list.innerHTML = renderTaskList()
  })


  // Safari-Gesten für Pinch-Zoom innerhalb der Simulation blockieren.
  const preventGestureZoom = (event: Event) => event.preventDefault()
  root.addEventListener('gesturestart', preventGestureZoom)
  root.addEventListener('gesturechange', preventGestureZoom)
  root.addEventListener('gestureend', preventGestureZoom)
  root.addEventListener('touchmove', event => {
    if (event.touches.length > 1) event.preventDefault()
  }, { passive: false })

  let activeEditor: HTMLElement | null = null
  let clipboardMemory = ''

  const formatTime = (milliseconds: number) => {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  }

  const updateClock = () => {
    const now = new Date()
    clock.textContent =
      `${now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}  ` +
      now.toLocaleDateString('de-DE')

    remainingTime.textContent = formatTime(runEndsAt - Date.now())
    if (Date.now() >= runEndsAt) {
      remainingTime.textContent = '00:00'
      remainingTime.classList.add('time-expired')
    }
  }

  updateClock()
  const clockTimer = window.setInterval(updateClock, 1000)

  function closeMenu() {
    menu.hidden = true
    startButton.setAttribute('aria-expanded', 'false')
  }

  function closeContextMenu() {
    contextMenu.hidden = true
    contextMenu.innerHTML = ''
  }

  function showContextMenu(
    x: number,
    y: number,
    entries: { label: string; action: () => void; disabled?: boolean }[],
  ) {
    contextMenu.innerHTML = ''
    for (const entry of entries) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = entry.label
      button.disabled = Boolean(entry.disabled)
      button.setAttribute('role', 'menuitem')
      button.addEventListener('click', () => {
        closeContextMenu()
        entry.action()
      })
      contextMenu.append(button)
    }

    contextMenu.hidden = false
    const width = 210
    const height = entries.length * 36 + 12
    contextMenu.style.left = `${Math.max(4, Math.min(x, window.innerWidth - width - 8))}px`
    contextMenu.style.top = `${Math.max(4, Math.min(y, window.innerHeight - height - 8))}px`
  }

  async function copyText(value: string) {
    clipboardMemory = value
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // Interner Zwischenspeicher bleibt verfügbar, wenn Browserrechte fehlen.
    }
  }

  async function pasteText() {
    try {
      return await navigator.clipboard.readText()
    } catch {
      return clipboardMemory
    }
  }

  function updateTaskbarState(id: AppId, active: boolean) {
    const pinned = root.querySelector<HTMLElement>(`.taskbar-apps [data-app="${id}"]`)
    const windowButton = root.querySelector<HTMLElement>(`.taskbar-window[data-id="${id}"]`)
    ;[pinned, windowButton].forEach(button =>
      button?.classList.toggle('active', active)
    )
  }

  function openApp(id: AppId, toggleExisting = false) {
    closeMenu()
    closeContextMenu()

    const existing = layer.querySelector<HTMLElement>(`.os-window[data-id="${id}"]`)
    if (existing) {
      const isFocused = existing.style.zIndex === String(zIndex)
      if (toggleExisting && !existing.classList.contains('minimized') && isFocused) {
        existing.classList.add('minimized')
        updateTaskbarState(id, false)
      } else {
        existing.classList.remove('minimized')
        existing.style.zIndex = String(++zIndex)
        updateTaskbarState(id, true)
      }
      return
    }

    const app = apps.find(item => item.id === id)
    if (!app) return

    const width = Math.min(id === 'terminal' ? 900 : 760, window.innerWidth - 24)
    const height = Math.min(id === 'terminal' ? 620 : 490, window.innerHeight - 80)
    const win = document.createElement('section')
    win.className = 'os-window'
    win.dataset.id = id
    win.style.width = `${width}px`
    win.style.height = `${height}px`
    win.style.left = `${Math.max(8, (window.innerWidth - width) / 2)}px`
    win.style.top = `${Math.max(8, (window.innerHeight - height - 48) / 2)}px`
    win.style.zIndex = String(++zIndex)

    win.innerHTML = `
      <header class="window-titlebar">
        ${appIcon(app.id)}
        <span class="window-title">${app.name}</span>
        <div class="window-controls">
          <button class="minimize" aria-label="Minimieren">${appIcon('minimize')}</button>
          <button class="maximize" aria-label="Maximieren">${appIcon('maximize')}</button>
          <button class="close" aria-label="Schließen">${appIcon('close')}</button>
        </div>
      </header>
      <div class="window-content">${appContent(id, username)}</div>
    `
    layer.append(win)

    let monitorTimer: number | undefined

    win.addEventListener('pointerdown', () => {
      win.style.zIndex = String(++zIndex)
      updateTaskbarState(id, true)
      root.querySelectorAll('.taskbar-window, .taskbar-apps [data-app]').forEach(button => {
        if (button !== root.querySelector(`.taskbar-apps [data-app="${id}"]`) &&
            button !== root.querySelector(`.taskbar-window[data-id="${id}"]`)) {
          button.classList.remove('active')
        }
      })
    })

    win.querySelector('.close')?.addEventListener('click', () => {
      if (monitorTimer !== undefined) window.clearInterval(monitorTimer)
      win.remove()
      root.querySelector(`.taskbar-window[data-id="${id}"]`)?.remove()
      updateTaskbarState(id, false)
    })

    win.querySelector('.minimize')?.addEventListener('click', () => {
      win.classList.add('minimized')
      updateTaskbarState(id, false)
    })

    const maximize = win.querySelector<HTMLButtonElement>('.maximize')!
    maximize.addEventListener('click', () => {
      const active = win.classList.toggle('maximized')
      maximize.innerHTML = appIcon(active ? 'restore' : 'maximize')
    })
    updateTaskbarState(id, true)

    const content = win.querySelector<HTMLElement>('.window-content')!

    if (id === 'monitoring') {
      monitorTimer = window.setInterval(() => {
        handleTaskAction('refresh-monitor', -1, {
          ip: '', dns: '', gateway: '',
        })
        if (win.isConnected && !win.classList.contains('minimized')) {
          content.innerHTML = renderTaskApp('monitoring')
        }
      }, 2500)
    }

    let fileHistory = ['home']
    let fileHistoryIndex = 0

    const showFolder = (folder: string, addHistory = true) => {
      if (!folderLabels[folder]) return
      if (addHistory) {
        fileHistory = fileHistory.slice(0, fileHistoryIndex + 1)
        fileHistory.push(folder)
        fileHistoryIndex = fileHistory.length - 1
      }
      content.innerHTML = renderFileManager(folder, username)
    }

    content.addEventListener('input', event => {
      if (id !== 'files') return
      const target = event.target
      if (!(target instanceof HTMLInputElement) || !target.classList.contains('file-search')) return

      const query = target.value.trim().toLocaleLowerCase('de-DE')
      const rows = [...content.querySelectorAll<HTMLElement>('.file-item')]
      let visible = 0

      rows.forEach(row => {
        const match = row.textContent?.toLocaleLowerCase('de-DE').includes(query) ?? false
        row.hidden = !match
        if (match) visible++
      })

      let empty = content.querySelector<HTMLElement>('.file-search-empty')
      if (!empty) {
        empty = document.createElement('div')
        empty.className = 'file-search-empty'
        empty.textContent = 'Keine passenden Einträge gefunden.'
        content.querySelector('.file-table')?.append(empty)
      }
      empty.hidden = !query || visible > 0
    })

    content.addEventListener('click', event => {
      const target = event.target
      if (!(target instanceof Element)) return

      const settingsButton = target.closest<HTMLButtonElement>('[data-settings-page]')
      if (settingsButton && id === 'settings') {
        content.querySelectorAll('.settings-sidebar button').forEach(button => {
          button.classList.remove('selected')
        })
        settingsButton.classList.add('selected')

        const main = content.querySelector<HTMLElement>('.settings-main')
        if (main) {
          main.innerHTML = renderSettingsPage(
            settingsButton.dataset.settingsPage ?? 'system',
            username,
          )
        }
        return
      }

      const contrastButton = target.closest<HTMLButtonElement>('[data-display-contrast]')
      if (contrastButton) {
        root.classList.toggle('high-contrast')
        contrastButton.textContent = root.classList.contains('high-contrast')
          ? 'Kontrast zurücksetzen'
          : 'Kontrast umschalten'
        return
      }

      const taskButton = target.closest<HTMLButtonElement>('[data-task-action]')
      if (taskButton && content.contains(taskButton)) {
        event.preventDefault()
        const action = taskButton.dataset.taskAction ?? ''
        const index = Number(taskButton.dataset.index ?? -1)

        const fields = {
          ip: content.querySelector<HTMLInputElement>('#sim-ip')?.value.trim() ?? '',
          dns: content.querySelector<HTMLInputElement>('#sim-dns')?.value.trim() ?? '',
          gateway: content.querySelector<HTMLInputElement>('#sim-gateway')?.value.trim() ?? '',
          name: '',
        }

        if (action === 'add-user') {
          const name = window.prompt('Name des neuen Benutzers:')
          if (name === null || !name.trim()) return
          fields.name = name.trim()
        }

        if (action === 'rename-user') {
          const currentUser = getSimulationUsers()[index]
          if (!currentUser) return
          const name = window.prompt('Neuer Benutzername:', currentUser.name)
          if (name === null || !name.trim()) return
          fields.name = name.trim()
        }

        if (action === 'delete-user' &&
            !window.confirm('Diesen Benutzer wirklich löschen?')) return

        const message = handleTaskAction(action, index, fields)

        content.innerHTML = appContent(id, username)
        if (message) {
          const feedback = document.createElement('div')
          feedback.className = 'sim-feedback'
          feedback.textContent = message
          content.querySelector('.sim-page')?.prepend(feedback)
          const tray = root.querySelector<HTMLElement>('.system-tray')
          if (tray) tray.title = message
        }
        return
      }

      if (id === 'files') {
        const navButton = target.closest<HTMLButtonElement>('.file-nav')
        if (navButton?.dataset.folder) {
          showFolder(navButton.dataset.folder)
          return
        }

        const backButton = target.closest<HTMLButtonElement>('.file-back')
        if (backButton && fileHistoryIndex > 0) {
          fileHistoryIndex--
          showFolder(fileHistory[fileHistoryIndex], false)
          return
        }

        const forwardButton = target.closest<HTMLButtonElement>('.file-forward')
        if (forwardButton && fileHistoryIndex < fileHistory.length - 1) {
          fileHistoryIndex++
          showFolder(fileHistory[fileHistoryIndex], false)
          return
        }

        const fileItem = target.closest<HTMLButtonElement>('.file-item')
        if (fileItem?.dataset.folder) {
          showFolder(fileItem.dataset.folder)
          return
        }

        if (fileItem?.dataset.file) {
          content.querySelector('.file-preview')?.remove()
          const name = fileItem.dataset.file
          const preview = document.createElement('section')
          preview.className = 'file-preview'
          const heading = document.createElement('div')
          heading.className = 'file-preview-heading'
          const title = document.createElement('strong')
          title.textContent = name
          const close = document.createElement('button')
          close.type = 'button'
          close.textContent = 'Schließen'
          close.addEventListener('click', () => preview.remove())
          const body = document.createElement('pre')
          const accountName = name.endsWith('.account') ? name.slice(0, -8) : ''
          const account = accountName
            ? getSimulationUsers().find(item => item.name === accountName)
            : undefined
          body.textContent = account
            ? `Benutzerkonto: ${account.name}\nGruppe: ${account.role}\nStatus: ${account.active ? 'Aktiv' : 'Deaktiviert'}`
            : (virtualFileContents[name] ?? 'Keine Vorschau verfügbar.')
          heading.append(title, close)
          preview.append(heading, body)
          content.querySelector('.file-main')?.append(preview)
        }
        return
      }

      const navButton = target.closest<HTMLButtonElement>('.settings-sidebar button')
      if (navButton) {
        navButton.parentElement?.querySelectorAll('button').forEach(b => b.classList.remove('selected'))
        navButton.classList.add('selected')
      }
    })

    const titlebar = win.querySelector<HTMLElement>('.window-titlebar')!

    let dragging = false
    let offsetX = 0
    let offsetY = 0

    titlebar.addEventListener('pointerdown', event => {
      if ((event.target as HTMLElement).closest('.window-controls')) return
      if (win.classList.contains('maximized')) return
      dragging = true
      offsetX = event.clientX - win.offsetLeft
      offsetY = event.clientY - win.offsetTop
      titlebar.setPointerCapture(event.pointerId)
    })

    titlebar.addEventListener('pointermove', event => {
      if (!dragging) return
      win.style.left = `${Math.max(0, event.clientX - offsetX)}px`
      win.style.top = `${Math.max(0, event.clientY - offsetY)}px`
    })

    titlebar.addEventListener('pointerup', () => dragging = false)
    titlebar.addEventListener('pointercancel', () => dragging = false)

    if (id === 'terminal') {
      const output = win.querySelector<HTMLElement>('.terminal-output')!
      const history: string[] = []
      let historyIndex = 0

      const appendPrompt = (initialText = '') => {
        const line = document.createElement('div')
        line.className = 'terminal-input-line'

        const prompt = document.createElement('span')
        prompt.className = 'terminal-prompt'
        prompt.textContent = `${username}@nw-srv-01:~$`

        const editor = document.createElement('span')
        editor.className = 'terminal-editor'
        editor.contentEditable = 'true'
        editor.spellcheck = false
        editor.setAttribute('role', 'textbox')
        editor.setAttribute('aria-label', 'Terminaleingabe')
        editor.textContent = initialText

        line.append(prompt, editor)
        output.append(line)
        activeEditor = editor
        editor.focus()
        output.scrollTop = output.scrollHeight

        editor.addEventListener('keydown', event => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            const command = editor.innerText.replace(/\n/g, ' ').trim()
            editor.contentEditable = 'false'
            if (command) {
              history.push(command)
              historyIndex = history.length
              executeCommand(command)
            }
            appendPrompt()
          } else if (event.key === 'ArrowUp' && history.length) {
            event.preventDefault()
            historyIndex = Math.max(0, historyIndex - 1)
            editor.textContent = history[historyIndex] ?? ''
          } else if (event.key === 'ArrowDown' && history.length) {
            event.preventDefault()
            historyIndex = Math.min(history.length, historyIndex + 1)
            editor.textContent = history[historyIndex] ?? ''
          } else if (event.ctrlKey && event.key.toLowerCase() === 'l') {
            event.preventDefault()
            output.innerHTML = ''
            appendPrompt()
          }
        })
      }

      const executeCommand = (rawCommand: string) => {
        const [command, ...args] = rawCommand.split(/\s+/)
        const commands: Record<string, string> = {
          help: 'Befehle: help, whoami, hostname, ipconfig, systeminfo, ls, pwd, date, clear',
          whoami: username,
          hostname: 'WS-ADMIN-001',
          ipconfig: 'IPv4-Adresse: 192.168.10.25\nSubnetzmaske: 255.255.255.0\nGateway: 192.168.10.1',
          systeminfo: 'Nordwerk Desktop 1.0\nGerät: WS-ADMIN-001\nRAM: 8 GB (simuliert)',
          ls: 'Desktop  Dokumente  Downloads  Bilder',
          pwd: `/home/${username}`,
          date: new Date().toLocaleString('de-DE'),
        }

        if (command === 'clear') {
          output.innerHTML = ''
          return
        }

        let response = commands[command]
        if (command === 'uname') response = args.includes('-a')
          ? 'Linux nw-srv-01 6.8.0-nordwerk x86_64 GNU/Linux'
          : 'Linux'
        if (command === 'ip' && args[0] === 'addr') response =
          '1: lo: <LOOPBACK,UP>\\n    inet 127.0.0.1/8\\n2: eth0: <BROADCAST,MULTICAST,UP>\\n    inet 192.168.10.25/24'
        if (command === 'ip' && args[0] === 'route') response =
          'default via 192.168.10.1 dev eth0\\n192.168.10.0/24 dev eth0'
        if (command === 'systemctl') response = args[0] === 'status'
          ? '● nordwerk-network.service - Nordwerk Network Service\\n   Active: active (running)\\n   Status: Netzwerkdienst betriebsbereit'
          : 'Verwendung: systemctl status <dienst>'
        if (command === 'journalctl') response =
          'Dec 18 08:42:11 nw-srv-01 systemd[1]: Started Network Service.\\nDec 18 08:43:02 nw-srv-01 sshd[812]: Accepted publickey for admin.\\nDec 18 08:44:17 nw-srv-01 systemd[1]: DNS service is active.'
        if (command === 'df') response =
          'Dateisystem      Größe Benutzt Verfügbar Verw% Eingehängt auf\\n/dev/sda1        120G    58G       56G   51% /'
        if (command === 'free') response =
          '              Gesamt  Belegt  Frei\\nSpeicher:      8192M   4980M  3212M\\nSwap:          2048M      0M  2048M'
        if (command === 'uptime') response =
          ' 08:45:12 up 12 days,  3:21,  2 users,  load average: 0.23, 0.18, 0.12'
        if (command === 'who') response = 'admin    pts/0    08:12 (192.168.10.40)'
        if (command === 'cat') response = args[0] === '/etc/hostname'
          ? 'nw-srv-01'
          : args[0] === '/etc/os-release'
            ? 'NAME="Nordwerk Server OS"\\nVERSION="1.0"\\nID=nordwerk'
            : `cat: ${args[0] ?? 'Datei fehlt'}: Datei nicht gefunden`
        if (command === 'clear') {
          output.innerHTML = ''
          appendPrompt()
          return
        }
        if (command === 'echo') response = args.join(' ')
        if (!response) response = `Befehl nicht gefunden: ${command}. Verwenden Sie help.`

        const result = document.createElement('pre')
        result.className = 'terminal-result'
        result.textContent = response
        output.append(result)
        output.scrollTop = output.scrollHeight
      }

      appendPrompt()
      output.addEventListener('pointerdown', () => {
        if (activeEditor?.isConnected) activeEditor.focus()
      })
    }

    if (!apps.slice(0, 3).some(item => item.id === id)) {
      const button = document.createElement('button')
      button.className = 'pinned-app taskbar-window active'
      button.dataset.id = id
      button.title = app.name
      button.innerHTML = appIcon(app.id)
      button.addEventListener('click', () => {
        if (!win.isConnected) return
        if (!win.classList.contains('minimized') && win.style.zIndex === String(zIndex)) {
          win.classList.add('minimized')
          updateTaskbarState(id, false)
        } else {
          win.classList.remove('minimized')
          win.style.zIndex = String(++zIndex)
          updateTaskbarState(id, true)
        }
      })
      root.querySelector('.taskbar-apps')?.append(button)
    }
  }

  root.querySelectorAll<HTMLButtonElement>('[data-app]').forEach(button => {
    button.addEventListener('click', () => openApp(
      button.dataset.app as AppId,
      button.classList.contains('pinned-app'),
    ))
  })

  startButton.addEventListener('click', () => {
    menu.hidden = !menu.hidden
    startButton.setAttribute('aria-expanded', String(!menu.hidden))
    closeContextMenu()
  })

  // Kontextmenüs für Desktop, Anwendungen, Fenster und Terminal.
  root.addEventListener('contextmenu', event => {
    const target = event.target as HTMLElement
    event.preventDefault()

    const terminal = target.closest<HTMLElement>('.terminal-output')
    if (terminal) {
      const selection = window.getSelection()?.toString() ?? ''
      showContextMenu(event.clientX, event.clientY, [
        { label: 'Kopieren', disabled: !selection, action: () => void copyText(selection) },
        { label: 'Einfügen', action: async () => {
          const value = await pasteText()
          if (activeEditor?.isConnected) {
            activeEditor.focus()
            document.execCommand('insertText', false, value)
          }
        }},
        { label: 'Alles markieren', action: () => {
          const range = document.createRange()
          range.selectNodeContents(terminal)
          const selection = window.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
        }},
        { label: 'Terminal leeren', action: () => {
          terminal.innerHTML = ''
          activeEditor = null
          terminal.focus()
        }},
      ])
      return
    }

    const file = target.closest<HTMLElement>('[data-filename]')
    if (file) {
      const filename = file.dataset.filename ?? ''
      showContextMenu(event.clientX, event.clientY, [
        { label: 'Namen kopieren', action: () => void copyText(filename) },
      ])
      return
    }

    const appButton = target.closest<HTMLElement>('[data-app]')
    if (appButton) {
      const id = appButton.dataset.app as AppId
      const app = apps.find(item => item.id === id)
      if (app) {
        showContextMenu(event.clientX, event.clientY, [
          { label: `${app.name} öffnen`, action: () => openApp(id) },
          { label: 'Anwendungsnamen kopieren', action: () => void copyText(app.name) },
        ])
      }
      return
    }

    const win = target.closest<HTMLElement>('.os-window')
    if (win) {
      const id = win.dataset.id as AppId
      showContextMenu(event.clientX, event.clientY, [
        { label: 'Minimieren', action: () => win.classList.add('minimized') },
        { label: 'Maximieren / Wiederherstellen', action: () => {
          win.querySelector<HTMLButtonElement>('.maximize')?.click()
        }},
        { label: 'Fenster schließen', action: () => {
          win.querySelector<HTMLButtonElement>('.close')?.click()
        }},
      ])
      return
    }

    showContextMenu(event.clientX, event.clientY, [
      { label: 'Terminal öffnen', action: () => openApp('terminal') },
      { label: 'Einstellungen öffnen', action: () => openApp('settings') },
      { label: 'Benutzername kopieren', action: () => void copyText(username) },
    ])
  })

  root.addEventListener('pointerdown', event => {
    const target = event.target as HTMLElement
    if (!target.closest('.context-menu')) closeContextMenu()
    if (!menu.hidden && !menu.contains(target) && !startButton.contains(target)) {
      closeMenu()
    }
  })

  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeContextMenu()
      if (!logoutConfirm.hidden) logoutConfirm.hidden = true
      closeMenu()
    }
  })

  const logoutButton = root.querySelector<HTMLButtonElement>('.logout-button')!
  const cancelLogout = root.querySelector<HTMLButtonElement>('.logout-cancel')!
  const confirmLogout = root.querySelector<HTMLButtonElement>('.logout-confirm-button')!

  logoutButton.addEventListener('click', () => {
    closeMenu()
    logoutConfirm.hidden = false
    confirmLogout.focus()
  })

  cancelLogout.addEventListener('click', () => {
    logoutConfirm.hidden = true
    logoutButton.focus()
  })

  confirmLogout.addEventListener('click', () => {
    window.clearInterval(clockTimer)
    // Der Reload beendet die Sitzung und verwirft den lokalen Durchlauf.
    window.location.reload()
  })
}
