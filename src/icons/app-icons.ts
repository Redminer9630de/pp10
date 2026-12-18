const paths: Record<string, string> = {
  files: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3m13 0h3M5.28 5.28l2.12 2.12m9.2 9.2 2.12 2.12m0-13.44-2.12 2.12m-9.2 9.2-2.12 2.12"/><circle cx="12" cy="12" r="8.5"/>',
  trash: '<path d="M3 6h18m-2 0-1 14H6L5 6m3 0V4h8v2m-6 4v6m4-6v6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  network: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  services: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  events: '<path d="M4 19V5m0 14h17"/><path d="m7 15 4-5 3 2 5-6"/>',
  backups: '<path d="M4 7v5h5"/><path d="M5.5 16a8 8 0 1 0-.5-7"/><path d="M12 8v4l3 2"/>',
  tickets: '<path d="M4 5h16v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6z"/><path d="M12 8v2m0 4v2"/>',
  monitoring: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  updates: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7m-7 4h7"/>',
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
  wifi: '<path d="M5 9a11 11 0 0 1 14 0M8 12a6.5 6.5 0 0 1 8 0m-5 4a2 2 0 0 1 2 0m-1 3h.01"/>',
  volume: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M17 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',
  minimize: '<path d="M5 12h14"/>',
  maximize: '<rect x="5" y="5" width="14" height="14" rx="1"/>',
  restore: '<path d="M8 8V5h11v11h-3M5 8h11v11H5z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
}

export function appIcon(id: string, className = ''): string {
  const path = paths[id] ?? '<circle cx="12" cy="12" r="8"/>'
  return `<svg class="app-icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
}

export function actionIcon(action: string): string {
  const icons: Record<string, string> = {
    'add-user': 'add', 'toggle-user': 'users',
    'save-network': 'check', 'toggle-service': 'play',
    'refresh-events': 'refresh', 'create-backup': 'add',
    'restore-backup': 'restore', 'next-ticket': 'check',
    'refresh-monitor': 'refresh', 'install-updates': 'download',
  }
  return appIcon(icons[action] ?? 'check', 'action-icon')
}

export function systemIcon(id: string): string {
  return appIcon(id, 'system-icon')
}
