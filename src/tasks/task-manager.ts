export interface Task {
  id: string
  title: string
  priority: 'Dringend' | 'Normal'
  submitter?: string
  description: string
  hints: string[]
}

export const tasks: Task[] = [
  {
    id: 'NW-001',
    title: 'Dateiserver-Zugriff gestört',
    priority: 'Dringend',
    submitter: 'Mara Hoffmann · Buchhaltung',
    description:
      'Mitarbeiter aus der Buchhaltung können ihren Abteilungsordner auf dem Dateiserver nicht öffnen.',
    hints: [
      'Prüfe zuerst, ob mehrere Mitarbeiter betroffen sind oder nur ein einzelner Account.',
      'Untersuche die Erreichbarkeit des Dateiservers und die Namensauflösung.',
      'Vergleiche die Gruppenmitgliedschaften und Zugriffsrechte mit einem funktionierenden Account.'
    ]
  },
  {
    id: 'NW-002',
    title: 'Neuen Mitarbeiter einrichten',
    priority: 'Normal',
    submitter: 'Personalabteilung',
    description:
      'Ein neuer Mitarbeiter beginnt heute in der Buchhaltung. Er benötigt einen Benutzeraccount und passende Zugriffsrechte.',
    hints: [
      'Kläre zunächst, welche Abteilung und welche Aufgaben der Mitarbeiter hat.',
      'Prüfe die vorhandenen Benutzergruppen und deren Berechtigungen.',
      'Vergib nur die Rechte, die für die Tätigkeit tatsächlich benötigt werden.'
    ]
  },
  {
    id: 'NW-003',
    title: 'Arbeitsplatz ohne Netzwerk',
    priority: 'Normal',
    submitter: 'Jonas Becker · Vertrieb',
    description:
      'Ein Mitarbeiter kann weder interne Server noch andere Netzwerkdienste erreichen.',
    hints: [
      'Finde heraus, ob nur dieser Arbeitsplatz oder mehrere Geräte betroffen sind.',
      'Prüfe IP-Adresse, Subnetz, Gateway und DNS-Konfiguration.',
      'Grenze ein, ob das Problem beim lokalen Netzwerk, DHCP, Gateway oder DNS liegt.'
    ]
  }
]

const hintLevels: Record<string, number> = {}

export function renderTaskList(): string {
  return tasks.map(task => {
    const level = hintLevels[task.id] ?? 0
    const hint = level > 0 ? task.hints[level - 1] : ''
    const allShown = level >= task.hints.length

    return `
      <article class="start-task">
        <div class="start-task-heading">
          <strong>${task.title}</strong>
          <span class="task-priority ${task.priority === 'Dringend' ? 'urgent' : ''}">
            ${task.priority}
          </span>
        </div>
        <p>${task.description}</p>
        <div class="start-task-meta">
          <span>${task.id}</span>
          <span>Offen</span>
        </div>
        ${hint ? `
          <div class="task-hint">
            <strong>Tipp ${level}/${task.hints.length}</strong>
            <p>${hint}</p>
          </div>
        ` : ''}
        <button
          class="task-hint-button"
          type="button"
          data-task-hint="${task.id}"
          ${allShown ? 'disabled' : ''}
        >
          ${allShown ? 'Alle Tipps angezeigt' : `Tipp anzeigen (${level}/${task.hints.length})`}
        </button>
      </article>
    `
  }).join('')
}

export function revealTaskHint(id: string): boolean {
  const task = tasks.find(item => item.id === id)
  if (!task) return false

  const current = hintLevels[id] ?? 0
  if (current >= task.hints.length) return false

  hintLevels[id] = current + 1
  return true
}
