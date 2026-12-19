import './style.css'
import { renderDesktop } from './desktop/desktop'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App-Element wurde nicht gefunden.')

app.innerHTML = `
  <main class="win-login">
    <section class="win-login-center">
      <div class="nordwerk-login-brand">
        <img class="nordwerk-logo" src="/nordwerk-logo.svg" alt="Nordwerk GmbH · IT-Systemverwaltung">
      </div>

      <p class="win-login-subtitle">Willkommen</p>
      <form id="login-form" class="win-login-form">
        <input id="username" name="username" type="text"
          placeholder="Benutzername" autocomplete="username"
          autocapitalize="none" spellcheck="false" required>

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
