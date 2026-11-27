import { useState } from "react"
import Icon from "./Icon"
import "./AuthPage.css"

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "")
const CURRENT_YEAR = new Date().getFullYear()

function AuthPage({ initialMode = "login", onBack, onAuthenticated }) {
  const [mode, setMode] = useState(initialMode)
  const [role, setRole] = useState("user")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const isSignup = mode === "signup"

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const response = await fetch(`${API_ORIGIN}/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isSignup ? { name: name.trim(), role } : {}),
          email: email.trim(),
          password,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "We could not complete your request.")
      }
      if (!data.token || !data.user) {
        throw new Error("The server did not return a valid account session.")
      }
      onAuthenticated(data)
    } catch (requestError) {
      setError(requestError.message || "Could not connect to the FoodShare server.")
    } finally {
      setSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError("")
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <button className="auth-back" type="button" onClick={onBack}>
          <Icon name="arrowRight" size={17} className="auth-back-icon" />
          Back to FoodShare
        </button>
        <a className="auth-brand" href="#home" onClick={onBack}>
          <span className="brand-mark"><Icon name="leaf" size={25} /></span>
          <span><strong>FoodShare</strong><small>Good food goes further together.</small></span>
        </a>
        <div className="auth-story-copy">
          <span className="section-kicker">A LITTLE KINDNESS, A BIG DIFFERENCE</span>
          <h1>Good food.<br /><span>Good people.</span><br />One community.</h1>
          <p>Join your neighbors to share extra meals and make sure good food finds a good home.</p>
          <div className="auth-story-note"><Icon name="heart" size={19} /><span>Share more. Waste less. Care together.</span></div>
        </div>
        <span className="auth-story-footer">© {CURRENT_YEAR} FoodShare</span>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><Icon name="leaf" size={23} /></span>
            <strong>FoodShare</strong>
          </div>
          <span className="section-kicker">{isSignup ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</span>
          <h2>{isSignup ? "Create your account" : "Sign in to FoodShare"}</h2>
          <p className="auth-subtitle">
            {isSignup ? "Choose how you would like to take part." : "Your community is glad to have you back."}
          </p>

          <div className="auth-mode-tabs" role="group" aria-label="Account access">
            <button type="button" aria-pressed={!isSignup} className={!isSignup ? "is-active" : ""} onClick={() => changeMode("login")}>Log in</button>
            <button type="button" aria-pressed={isSignup} className={isSignup ? "is-active" : ""} onClick={() => changeMode("signup")}>Sign up</button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <label htmlFor="auth-name">Your name</label>
                <input id="auth-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" minLength="2" maxLength="80" required />
                <fieldset className="auth-role-field">
                  <legend>I want to join as a</legend>
                  <div className="auth-role-options">
                    <button type="button" className={`auth-role-card${role === "user" ? " is-selected" : ""}`} aria-pressed={role === "user"} onClick={() => setRole("user")}>
                      <span className="auth-role-icon"><Icon name="heart" size={19} /></span>
                      <span><strong>Food seeker</strong><small>Find and request meals</small></span>
                      <span className="auth-role-check"><Icon name="check" size={13} /></span>
                    </button>
                    <button type="button" className={`auth-role-card${role === "donor" ? " is-selected" : ""}`} aria-pressed={role === "donor"} onClick={() => setRole("donor")}>
                      <span className="auth-role-icon"><Icon name="sprout" size={19} /></span>
                      <span><strong>Food donor</strong><small>Share extra food</small></span>
                      <span className="auth-role-check"><Icon name="check" size={13} /></span>
                    </button>
                  </div>
                </fieldset>
              </>
            )}

            <label htmlFor="auth-email">Email address</label>
            <input id="auth-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength="254" required />

            <label htmlFor="auth-password">Password</label>
            <input id="auth-password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} minLength={isSignup ? 8 : undefined} maxLength="72" required />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
              {submitting ? <><span className="spinner" />{isSignup ? "Creating account..." : "Signing in..."}</> : <>{isSignup ? "Create my account" : "Sign in"}<Icon name="arrowRight" size={17} /></>}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? "Already part of FoodShare?" : "New to FoodShare?"}{" "}
            <button type="button" onClick={() => changeMode(isSignup ? "login" : "signup")}>
              {isSignup ? "Log in" : "Create an account"}
            </button>
          </p>
          <p className="auth-security"><Icon name="shield" size={15} />Your password is securely protected.</p>
        </div>
      </section>
    </main>
  )
}

export default AuthPage
