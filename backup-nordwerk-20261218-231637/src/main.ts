import './style.css'
import { renderDesktop } from './desktop/desktop'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App-Element wurde nicht gefunden.')

app.innerHTML = `
  <main class="win-login">
    <section class="win-login-center">
      <div class="win-avatar">N</div>
      <h1>Nordwerk</h1>
      <p class="win-login-subtitle">Anmelden</p>
      <form id="login-form" class="win-login-form">
        <input id="username" name="username" type="text"
          placeholder="Benutzername" autocomplete="username"
          autocapitalize="none" spellcheck="false" required>
        <input id="password" name="password" type="password"
          placeholder="Passwort (optional)" autocomplete="current-password">
        <button type="submit">Anmelden</button>
        <p id="login-status" role="status">Bitte melden Sie sich an.</p>
      </form>
      <div class="win-login-hint">Nordwerk GmbH · IT-Arbeitsplatz</div>
    </section>
    <footer class="win-login-footer">
      <span>◉　Netzwerk verbunden</span>
      <span>◖　Energieversorgung</span>
    </footer>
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
