import { appIcon } from '../icons/app-icons'
import './desktop.css'
import {
  renderTaskApp, handleTaskAction, getSimulationUsers, getSimulationNetwork,
  getSimulationEvents, getSimulationFileEntries,
  findSimulationFiles, getSimulationFile, saveSimulationFile,
  createSimulationFile, moveSimulationFileToTrash, restoreSimulationFile,
  permanentlyDeleteSimulationFile, executeSimulationCommand, type TaskAppId,
} from './task-apps'
import { revealTaskHint } from '../tasks/task-manager'

type AppId = 'files' | 'terminal' | 'settings' | TaskAppId

const RUN_DURATION_MS = 30 * 60 * 1000

const apps: { id: AppId; name: string; icon: string }[] = [
  { id: 'files', name: 'Datei-Manager', icon: '▤' },
  { id: 'terminal', name: 'Terminal', icon: '>_' },
  { id: 'settings', name: 'Einstellungen', icon: '⚙' },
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



const DEFAULT_FILE_FOLDER = 'WS-ADMIN-001::/home/administrator'

function renderFileManager(folder: string, user: string, query = ''): string {
  const items = query
    ? findSimulationFiles(query)
    : getSimulationFileEntries(folder)

  const rows = items.map(item => {
    const isFolder = item.kind === 'folder'
    const action = isFolder
      ? `data-folder="${escapeHtml(item.id)}"`
      : `data-file="${escapeHtml(item.id)}"`
    return `<button class="file-item" ${action}>
      <span class="file-item-name">${appIcon(isFolder ? 'folder' : 'file')} ${escapeHtml(item.name)}</span>
      <span>${isFolder ? 'Ordner' : 'Datei'}</span>
      <span>${escapeHtml(item.size)}</span>
      <span class="file-device-tag ${item.connected ? '' : 'offline'}">${escapeHtml(item.device)}</span>
    </button>`
  }).join('')

  const title = query
    ? `Suchergebnisse für „${escapeHtml(query)}“`
    : folder === 'trash'
      ? 'Papierkorb'
      : folder.split('::').pop() || '/'

  const isTrash = folder === 'trash'
  return `
    <div class="file-layout">
      <aside class="file-sidebar">
        <div class="file-sidebar-heading">Schnellzugriff</div>
        <button class="file-nav ${folder === DEFAULT_FILE_FOLDER ? 'selected' : ''}" data-folder="${DEFAULT_FILE_FOLDER}">${appIcon('home')}Startseite</button>
        <button class="file-nav" data-folder="WS-ADMIN-001::/home/administrator/Documents">${appIcon('folder')}Dokumente</button>
        <button class="file-nav" data-folder="WS-ADMIN-001::/home/administrator/Downloads">${appIcon('download')}Downloads</button>
        <div class="file-sidebar-heading">Geräte</div>
        <button class="file-nav" data-folder="WS-ADMIN-001::/">${appIcon('computer')}Dieser PC</button>
        <button class="file-nav" data-folder="WS-ADMIN-001::/network">${appIcon('network')}Netzwerk</button>
        <div class="file-sidebar-heading">Verwaltung</div>
        <button class="file-nav ${isTrash ? 'selected' : ''}" data-folder="trash">${appIcon('trash')}Papierkorb</button>
      </aside>
      <section class="file-main">
        <div class="file-toolbar">
          <button class="file-back" aria-label="Zurück">‹</button>
          <button class="file-forward" aria-label="Vorwärts">›</button>
          <span class="file-path">${escapeHtml(title)}</span>
          <input class="file-search" type="search" value="${escapeHtml(query)}"
            placeholder="Alle Geräte durchsuchen" aria-label="Global suchen">
        </div>
        <div class="file-actions">
          ${!isTrash && !query ? `
            <button type="button" class="file-new-file">+ Datei</button>
            <button type="button" class="file-new-folder">+ Ordner</button>
          ` : ''}
        </div>
        <div class="file-table">
          <div class="file-table-head"><span>Name</span><span>Typ</span><span>Größe</span><span>Gerät</span></div>
          ${rows || '<div class="file-empty">Keine passenden Einträge gefunden.</div>'}
        </div>
        <div class="file-status">${items.length} Elemente · ${escapeHtml(user)} · Suche über alle Geräte</div>
      </section>
    </div>`
}


function renderSettingsPage(page: string, user: string): string {
  const network = getSimulationNetwork()

  if (page === 'network') {
    return `
      <div class="nordwerk-settings-brand">
        <strong>NORDWERK</strong><small>IT-ADMINISTRATION</small>
      </div>
      <h2>Netzwerk</h2>
      <div><span>IPv4-Adresse</span><strong>${escapeHtml(network.ip)}</strong></div>
      <div><span>Gateway</span><strong>${escapeHtml(network.gateway)}</strong></div>
      <div><span>DNS-Server</span><strong>${escapeHtml(network.dns)}</strong></div>
      <div><span>Router</span><strong class="${network.routerActive ? 'online' : 'offline'}">${network.routerActive ? 'Online' : 'Ausgefallen'}</strong></div>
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
      <p>Darstellung und Bedienoberfläche</p>
      <label class="settings-select-label">Design
        <select data-theme-choice>
          <option value="system">Systemstandard</option>
          <option value="light">Hell</option>
          <option value="dark">Dunkel</option>
        </select>
      </label>
      <button type="button" data-display-contrast>Kontrast umschalten</button>`
  }

  return `
    <div class="nordwerk-settings-brand">
      <strong>NORDWERK</strong><small>IT-ADMINISTRATION</small>
    </div>
    <h2>Systeminformationen</h2>
    <div><span>Betriebssystem</span><strong>Nordwerk Desktop 1.0</strong></div>
    <div><span>Gerätename</span><strong>WS-ADMIN-001</strong></div>
    <div><span>Benutzer</span><strong>${escapeHtml(user)}</strong></div>
    <div><span>Status</span><strong class="online">● Simulation aktiv</strong></div>`
}


function appContent(id: AppId, user: string): string {
  switch (id) {
    case 'files':
      return renderFileManager(DEFAULT_FILE_FOLDER, user)
    case 'terminal':
      return `
        <div class="terminal">
          <div class="terminal-output" tabindex="0" aria-label="Terminalausgabe">
            <p>Nordwerk Server Terminal [Version 1.0.0]</p>
            <p class="muted">Simulierte Linux-Shell · help zeigt verfügbare Befehle.</p>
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
          <img src="/nordwerk-logo.svg" alt="Nordwerk GmbH">
          <small>IT-ARBEITSPLATZ · SIMULATION</small>
        </div>
      </section>

      <footer class="taskbar">
        <button class="start-button" aria-label="Startmenü" aria-expanded="false">
          <img class="nordwerk-taskbar-logo" src="/nordwerk-symbol.svg" alt="Nordwerk" />
        </button>
        <div class="taskbar-apps">
          ${apps.slice(0, 3).map(app => `
            <button class="pinned-app" data-app="${app.id}" title="${app.name}">${appIcon(app.id)}</button>
          `).join('')}
        </div>
        <div class="taskbar-spacer"></div>
        <div class="system-tray">
          <button class="tray-button" data-tray="network" title="Netzwerk">${appIcon("wifi")}</button>
          <button class="tray-button" data-tray="volume" title="Lautstärke">${appIcon("volume")}</button>
          <button class="tray-button tray-user" data-tray="user">${escapeHtml(username)}</button>
          <button class="tray-button tray-clock" data-tray="calendar"><time class="clock"></time></button>
          <button class="tray-button" data-tray="notifications" title="Benachrichtigungen">●</button>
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
<div class="start-bottom">
            <span>Nordwerk Desktop</span>
            <button class="logout-button" title="Abmelden">⏻</button>
          </div>
        </div>
      </section>
      <div class="context-menu" hidden role="menu"></div>
      <section class="tray-panel" hidden></section>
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
  const trayPanel = root.querySelector<HTMLElement>('.tray-panel')!
  const logoutConfirm = root.querySelector<HTMLElement>('.logout-confirm')!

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

    let currentFolderRef = DEFAULT_FILE_FOLDER
    let fileHistory = [DEFAULT_FILE_FOLDER]
    let fileHistoryIndex = 0

    const showFolder = (folder: string, addHistory = true) => {
      if (addHistory) {
        fileHistory = fileHistory.slice(0, fileHistoryIndex + 1)
        fileHistory.push(folder)
        fileHistoryIndex = fileHistory.length - 1
      }
      currentFolderRef = folder
      content.innerHTML = renderFileManager(folder, username)
    }


    content.addEventListener('input', event => {
      if (id !== 'files') return
      const target = event.target
      if (!(target instanceof HTMLInputElement) || !target.classList.contains('file-search')) return
      const query = target.value
      content.innerHTML = renderFileManager(currentFolderRef, username, query)
      const next = content.querySelector<HTMLInputElement>('.file-search')
      next?.focus()
      if (next) next.setSelectionRange(query.length, query.length)
    })

    content.addEventListener('change', event => {
      const target = event.target
      if (!(target instanceof HTMLSelectElement) || !target.matches('[data-theme-choice]')) return
      const theme = target.value
      root.classList.toggle('theme-dark', theme === 'dark')
      root.classList.toggle('theme-light', theme === 'light')
    })

    content.addEventListener('click', event => {
      const target = event.target
      if (!(target instanceof Element)) return

      const settingsButton = target.closest<HTMLButtonElement>('[data-settings-page]')
      if (settingsButton && id === 'settings') {
        content.querySelectorAll('.settings-sidebar button').forEach(button => button.classList.remove('selected'))
        settingsButton.classList.add('selected')
        const main = content.querySelector<HTMLElement>('.settings-main')
        if (main) main.innerHTML = renderSettingsPage(settingsButton.dataset.settingsPage ?? 'system', username)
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

      const hintButton = target.closest<HTMLButtonElement>('[data-task-hint]')
      if (hintButton && id === 'tickets') {
        const taskId = hintButton.dataset.taskHint
        if (taskId && revealTaskHint(taskId)) content.innerHTML = appContent(id, username)
        return
      }

      const taskButton = target.closest<HTMLButtonElement>('[data-task-action]')
      if (taskButton && content.contains(taskButton)) {
        event.preventDefault()
        const action = taskButton.dataset.taskAction ?? ''
        const index = Number(taskButton.dataset.index ?? -1)

        const fields: {
          ip: string; dns: string; gateway: string;
          name?: string; role?: string; config?: string;
        } = {
          ip: content.querySelector<HTMLInputElement>('#sim-ip')?.value.trim() ?? '',
          dns: content.querySelector<HTMLInputElement>('#sim-dns')?.value.trim() ?? '',
          gateway: content.querySelector<HTMLInputElement>('#sim-gateway')?.value.trim() ?? '',
        }

        if (action === 'add-user') {
          const name = window.prompt('Name des neuen Benutzers:')
          if (name === null || !name.trim()) return
          fields.name = name.trim()
          const role = window.prompt('Gruppe: Mitarbeiter, Administratoren oder Gäste', 'Mitarbeiter')
          if (role === null) return
          fields.role = ['Mitarbeiter', 'Administratoren', 'Gäste'].includes(role)
            ? role : 'Mitarbeiter'
        }

        if (action === 'change-user-role') {
          const currentUser = getSimulationUsers()[index]
          if (!currentUser) return
          const role = window.prompt(
            `Berechtigungsgruppe für ${currentUser.name}:\nMitarbeiter, Administratoren oder Gäste`,
            currentUser.role,
          )
          if (role === null) return
          fields.role = ['Mitarbeiter', 'Administratoren', 'Gäste'].includes(role)
            ? role : currentUser.role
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

        if (action === 'save-service-config') {
          fields.config = content.querySelector<HTMLTextAreaElement>(
            `.service-config[data-index="${index}"]`,
          )?.value ?? ''
        }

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

        if (target.closest('.file-new-file')) {
          const name = window.prompt('Dateiname:')
          if (name) createSimulationFile(currentFolderRef, name, 'file')
          showFolder(currentFolderRef, false)
          return
        }

        if (target.closest('.file-new-folder')) {
          const name = window.prompt('Ordnername:')
          if (name) createSimulationFile(currentFolderRef, name, 'folder')
          showFolder(currentFolderRef, false)
          return
        }

        const folderItem = target.closest<HTMLButtonElement>('[data-folder]')
        if (folderItem?.dataset.folder) {
          showFolder(folderItem.dataset.folder)
          return
        }

        const saveButton = target.closest<HTMLButtonElement>('[data-file-save]')
        if (saveButton) {
          const ref = saveButton.dataset.fileSave ?? ''
          const value = content.querySelector<HTMLTextAreaElement>('.file-preview-editor')?.value ?? ''
          const message = saveSimulationFile(ref, value)
            ? 'Datei gespeichert.'
            : 'Datei konnte nicht gespeichert werden. Gerät möglicherweise offline.'
          const notice = content.querySelector<HTMLElement>('.file-preview-status')
          if (notice) notice.textContent = message
          return
        }

        const deleteButton = target.closest<HTMLButtonElement>('[data-file-delete]')
        if (deleteButton) {
          const ref = deleteButton.dataset.fileDelete ?? ''
          if (moveSimulationFileToTrash(ref)) showFolder(currentFolderRef, false)
          return
        }

        const restoreButton = target.closest<HTMLButtonElement>('[data-trash-restore]')
        if (restoreButton) {
          restoreSimulationFile(restoreButton.dataset.trashRestore ?? '')
          showFolder('trash', false)
          return
        }

        const permanentButton = target.closest<HTMLButtonElement>('[data-trash-delete]')
        if (permanentButton) {
          if (window.confirm('Datei endgültig löschen?')) {
            permanentlyDeleteSimulationFile(permanentButton.dataset.trashDelete ?? '')
            showFolder('trash', false)
          }
          return
        }

        const fileItem = target.closest<HTMLButtonElement>('[data-file]')
        if (fileItem?.dataset.file) {
          content.querySelector('.file-preview')?.remove()
          const ref = fileItem.dataset.file
          const file = getSimulationFile(ref)
          if (!file) return

          const preview = document.createElement('section')
          preview.className = 'file-preview'
          const heading = document.createElement('div')
          heading.className = 'file-preview-heading'
          const title = document.createElement('strong')
          title.textContent = file.path.split('/').pop() ?? file.path
          const close = document.createElement('button')
          close.type = 'button'
          close.textContent = 'Schließen'
          close.addEventListener('click', () => preview.remove())

          const body = document.createElement('textarea')
          body.className = 'file-preview-editor'
          body.value = file.content
          body.spellcheck = false
          body.setAttribute('aria-label', 'Dateiinhalt bearbeiten')

          const actions = document.createElement('div')
          actions.className = 'file-preview-actions'
          const save = document.createElement('button')
          save.type = 'button'
          save.className = 'file-preview-save'
          save.dataset.fileSave = ref
          save.textContent = 'Speichern'
          const remove = document.createElement('button')
          remove.type = 'button'
          remove.className = 'file-preview-delete'
          remove.dataset.fileDelete = ref
          remove.textContent = 'In Papierkorb verschieben'
          const status = document.createElement('span')
          status.className = 'file-preview-status'
          actions.append(save, remove, status)
          heading.append(title, close)
          preview.append(heading, body, actions)
          content.querySelector('.file-main')?.append(preview)
          return
        }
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
      const terminalPathLabel = () => '~'
      const output = win.querySelector<HTMLElement>('.terminal-output')!
      const history: string[] = []
      let historyIndex = 0

      const appendPrompt = (initialText = '') => {
        const line = document.createElement('div')
        line.className = 'terminal-input-line'

        const prompt = document.createElement('span')
        prompt.className = 'terminal-prompt'
        prompt.textContent = `${username}@ws-admin-001:${terminalPathLabel()}$`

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
        const response = executeSimulationCommand(rawCommand, username)
        if (response === '__CLEAR__') {
          output.innerHTML = ''
          return
        }
        if (!response) return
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


  let volumeLevel = 65

  function renderTrayPanel(type: string): void {
    const net = getSimulationNetwork()
    if (type === 'network') {
      trayPanel.innerHTML = `
        <h3>Netzwerk</h3>
        <p class="${net.connected ? 'online' : 'offline'}">${net.connected ? 'Verbunden' : 'Keine Verbindung'}</p>
        <p>Gateway: ${escapeHtml(net.gateway)}</p>
        <button type="button" data-tray-action="router">${net.routerActive ? 'Router ausschalten' : 'Router einschalten'}</button>
        <button type="button" data-tray-action="network-app">Netzwerkeinstellungen</button>`
    } else if (type === 'volume') {
      trayPanel.innerHTML = `
        <h3>Lautstärke</h3>
        <label class="tray-volume-label">Lautstärke
          <input type="range" min="0" max="100" value="${volumeLevel}" data-volume>
        </label>
        <strong>${volumeLevel}%</strong>
        <p>Die Lautstärke wird in dieser Simulation lokal dargestellt.</p>`
    } else if (type === 'calendar') {
      const now = new Date()
      trayPanel.innerHTML = `
        <h3>${escapeHtml(now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</h3>
        <p class="tray-calendar-time">${escapeHtml(now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))}</p>
        <p>Nordwerk Desktop · Systemzeit</p>`
    } else if (type === 'user') {
      trayPanel.innerHTML = `
        <h3>${escapeHtml(username)}</h3>
        <p>Angemeldet an WS-ADMIN-001</p>
        <button type="button" data-tray-action="logout">Abmelden</button>`
    } else {
      trayPanel.innerHTML = `
        <h3>Benachrichtigungen</h3>
        ${getSimulationEvents().slice(0, 6).map(e => `
          <div class="tray-notification">
            <strong>${escapeHtml(e.device)} · ${escapeHtml(e.level)}</strong>
            <p>${escapeHtml(e.message)}</p>
            <small>${escapeHtml(e.time)}</small>
          </div>`).join('') || '<p>Keine neuen Ereignisse.</p>'}
        <button type="button" data-tray-action="events">Ereignisanzeige öffnen</button>`
    }
    trayPanel.hidden = false
  }

  root.addEventListener('click', event => {
    const target = event.target
    if (!(target instanceof Element)) return

    const trayButton = target.closest<HTMLButtonElement>('[data-tray]')
    if (trayButton) {
      const type = trayButton.dataset.tray ?? 'notifications'
      if (!trayPanel.hidden && trayPanel.dataset.type === type) {
        trayPanel.hidden = true
        trayPanel.dataset.type = ''
      } else {
        trayPanel.dataset.type = type
        renderTrayPanel(type)
      }
      closeContextMenu()
      closeMenu()
      return
    }

    const trayAction = target.closest<HTMLButtonElement>('[data-tray-action]')
    if (trayAction) {
      const action = trayAction.dataset.trayAction
      if (action === 'router') {
        handleTaskAction('toggle-router', -1, { ip: '', dns: '', gateway: '' })
        renderTrayPanel('network')
      } else if (action === 'network-app') {
        trayPanel.hidden = true
        openApp('network')
      } else if (action === 'logout') {
        trayPanel.hidden = true
        root.querySelector<HTMLButtonElement>('.logout-button')?.click()
      } else if (action === 'events') {
        trayPanel.hidden = true
        openApp('events')
      }
    }
  })

  root.addEventListener('input', event => {
    const target = event.target
    if (target instanceof HTMLInputElement && target.matches('[data-volume]')) {
      volumeLevel = Number(target.value)
      const label = trayPanel.querySelector('strong')
      if (label) label.textContent = `${volumeLevel}%`
    }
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
    if (!target.closest('.tray-panel') && !target.closest('[data-tray]')) trayPanel.hidden = true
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
