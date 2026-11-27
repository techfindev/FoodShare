import { useState } from "react"
import Icon from "./Icon"
import "./Navbar.css"

const links = [
  { href: "#home", label: "Home", icon: "home" },
  { href: "#share-food", label: "Share Food", icon: "plus" },
  { href: "#available-food", label: "Available Food", icon: "list" },
  { href: "#how-it-works", label: "How it works", icon: "help" },
  { href: "#about", label: "About", icon: "heart" },
]

function Navbar({ user, onAuth, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <nav className="navbar page-shell" aria-label="Main navigation">
        <a className="navbar-brand" href="#home" onClick={closeMenu} aria-label="FoodShare home">
          <span className="brand-mark"><Icon name="leaf" size={25} /></span>
          <span className="brand-copy">
            <strong>FoodShare</strong>
            <small>Share food · Help people · Build community</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "menu"} size={22} />
        </button>

        <div className={`navbar-content${menuOpen ? " is-open" : ""}`}>
          <div className="navbar-links">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu}>
                <Icon name={link.icon} size={16} />
                {link.label}
              </a>
            ))}
          </div>
          <div className="navbar-account">
            {user ? (
              <>
                <span className="navbar-greeting">Hi, {user.name.split(" ")[0]} <small>{user.role === "donor" ? "Donor" : "Food seeker"}</small></span>
                <button className="navbar-cta navbar-logout" type="button" onClick={() => { closeMenu(); onLogout() }}>Sign out</button>
              </>
            ) : (
              <>
                <button className="navbar-login" type="button" onClick={() => { closeMenu(); onAuth("login") }}>Log in</button>
                <button className="navbar-cta" type="button" onClick={() => { closeMenu(); onAuth("signup") }}>
                  <Icon name="plus" size={17} />
                  Join FoodShare
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
