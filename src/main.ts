import './style.css'
import { renderDesktop } from './desktop/desktop'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('App-Element wurde nicht gefunden.')
}

app.innerHTML = `
  <div class="portal">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Nordwerk Startseite">
        <span class="brand-mark">N</span>
        <span class="brand-copy">
          <strong>nordwerk</strong>
          <small>UNTERNEHMENSGRUPPE</small>
        </span>
      </a>
      <div class="topbar-right">
        <label class="difficulty-control">
          <span>Schwierigkeit</span>
          <select id="difficulty" name="difficulty">
            <option value="Sehr einfach">Sehr einfach</option>
            <option value="Einfach">Einfach</option>
            <option value="Mittel">Mittel</option>
            <option value="Schwer">Schwer</option>
          </select>
        </label>
        <span class="environment-label">
          <span class="environment-dot"></span>
          INTERNES NETZWERK
        </span>
        <span class="topbar-divider"></span>
        <span class="portal-label">MITARBEITERPORTAL</span>
      </div>
    </header>

    <main class="main-content">
      <section class="intro">
        <p class="section-label">NORDWERK · IT-SERVICES</p>
        <h1>Unternehmensportal</h1>
        <p class="intro-text">
          Melden Sie sich mit Ihrem Unternehmenskonto an,
          um auf interne Systeme und Dienste zuzugreifen.
        </p>
        <div class="service-info">
          <div class="service-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/>
              <path d="M8 20h8M12 16.5V20M7.5 9h9M7.5 12h5"/>
            </svg>
          </div>
          <div>
            <strong>IT-Arbeitsplatz</strong>
            <span>Zentraler Zugang zu den Unternehmensdiensten</span>
          </div>
        </div>
      </section>

      <section class="login-panel" aria-labelledby="login-title">
        <div class="panel-header">
          <div>
            <p class="panel-kicker">KONTOZUGANG</p>
            <h2 id="login-title">Anmelden</h2>
          </div>
          <span class="panel-number">01</span>
        </div>

        <form id="login-form" class="login-form">
          <div class="field">
            <label for="username">Benutzername</label>
            <input id="username" name="username" type="text"
              placeholder="Benutzername" autocomplete="username"
              autocapitalize="none" spellcheck="false" required />
          </div>
          <div class="field">
            <label for="password">Passwort</label>
            <input id="password" name="password" type="password"
              placeholder="Passwort" autocomplete="current-password" required />
          </div>
          <button class="login-button" type="submit">
            <span>Anmelden</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12M10 4l6 6-6 6"/>
            </svg>
          </button>
          <p class="login-status" id="login-status" role="status" aria-live="polite">
            Bitte melden Sie sich mit Ihren Zugangsdaten an.
          </p>
        </form>

        <div class="panel-footer">
          <span class="security-icon">i</span>
          <span>Geschützter Zugang für autorisierte Mitarbeiter</span>
        </div>
      </section>
    </main>

    <footer class="system-footer">
      <div class="footer-left">
        <span class="footer-company">NORDWERK GMBH</span>
        <span class="footer-separator">/</span>
        <span>INFORMATIONSTECHNOLOGIE</span>
      </div>
      <div class="footer-right">
        <span>WS-ADMIN-001</span>
        <span class="footer-separator">·</span>
        <span>SIMULATIONSUMGEBUNG</span>
      </div>
    </footer>
  </div>
`

const loginForm = document.querySelector<HTMLFormElement>('#login-form')
const usernameInput = document.querySelector<HTMLInputElement>('#username')
const difficultyInput = document.querySelector<HTMLSelectElement>('#difficulty')
const statusMessage = document.querySelector<HTMLParagraphElement>('#login-status')

loginForm?.addEventListener('submit', event => {
  event.preventDefault()

  const username = usernameInput?.value.trim()
  if (!username || !app) {
    if (statusMessage) statusMessage.textContent = 'Bitte geben Sie einen Benutzernamen ein.'
    return
  }

  // Das Passwort wird weiterhin nicht gespeichert oder überprüft.
  renderDesktop(app, username, difficultyInput?.value ?? 'Sehr einfach')
})
