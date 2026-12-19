import './style.css'
import { renderDesktop } from './desktop/desktop'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App-Element wurde nicht gefunden.')

app.innerHTML = `
  <main class="win-login">
    <section class="win-login-center">
      <div class="nordwerk-login-brand">
        <svg class="nordwerk-logo" viewBox="0 0 64 64" aria-label="Nordwerk Logo" role="img">
          <path d="M8 49V15h10l19 22V15h10v34H37L18 27v22H8Z" fill="currentColor"/>
          <path d="M44 15h8l4 18 4-18h7l-8 35h-6l-4-18-4 18h-6l-8-35h8l4 18 3-18Z" fill="currentColor" opacity=".72"/>
        </svg>
        <div>
          <strong>NORDWERK</strong>
          <small>GMBH · IT-SYSTEMVERWALTUNG</small>
        </div>
      </div>

      <p class="win-login-subtitle">Willkommen</p>
      <form id="login-form" class="win-login-form">
        <label for="username">Benutzername</label>
        <input id="username" name="username" type="text"
          placeholder="Benutzername" autocomplete="username"
          autocapitalize="none" spellcheck="false" required>

        <label for="password">Passwort</label>
        <div class="login-password-row">
          <input id="password" name="password" type="password"
            placeholder="Passwort (optional)" autocomplete="current-password">
          <button type="submit" class="login-submit-arrow" aria-label="Anmelden">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <p id="login-status" role="status">Bitte melden Sie sich an.</p>
      </form>
      <div class="win-login-hint">Nordwerk Desktop · IT-Arbeitsplatz</div>
    </section>

    <label class="win-difficulty">
      Schwierigkeit
      <select id="difficulty">
        <option>Sehr einfach</option>
        <option>Einfach</option>
        <option>Mittel</option>
        <option>Schwer</option>
      </select>
    </label>
  </main>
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
  // Das Passwort wird nur als Oberflächenelement verwendet und nicht gespeichert.
  renderDesktop(app, username, difficultyInput?.value ?? 'Sehr einfach')
})
