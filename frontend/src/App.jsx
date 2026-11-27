import { useEffect, useMemo, useRef, useState } from "react"
import Icon from "./components/Icon"
import AuthPage from "./components/AuthPage"
import Navbar from "./components/Navbar"
import "./App.css"

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "")
const API_URL = `${API_ORIGIN}/api/foods`
const CURRENT_YEAR = new Date().getFullYear()

const emptyForm = {
  title: "",
  quantity: "",
  location: "",
  description: "",
  imageUrl: "",
}

async function compressFoodImage(file) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)

  const context = canvas.getContext("2d")
  if (!context) {
    image.close()
    throw new Error("Your browser could not prepare this photo.")
  }

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => result ? resolve(result) : reject(new Error("Could not compress this photo.")),
      "image/jpeg",
      0.8,
    )
  })
  if (blob.size > 1000000) {
    throw new Error("This photo is too large after compression. Please choose a smaller image.")
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Could not read this photo. Please try another image."))
    reader.readAsDataURL(blob)
  })
}

function FoodIllustration({ large = false }) {
  return (
    <svg
      className={large ? "food-illustration food-illustration-large" : "food-illustration"}
      viewBox="0 0 360 280"
      role="img"
      aria-label="A bowl of fresh, nourishing food"
    >
      <ellipse cx="185" cy="237" rx="132" ry="20" fill="#194e3c" opacity=".1" />
      <circle cx="183" cy="135" r="117" fill="#fffdf6" />
      <circle cx="183" cy="135" r="99" fill="#f4ead4" />
      <path d="M91 135c16-44 53-73 92-73 47 0 79 26 95 73-16 44-48 70-95 70-39 0-76-26-92-70Z" fill="#fff" />
      <path d="M108 128c20-34 45-47 72-48l6 64-46 43c-18-12-27-31-32-59Z" fill="#e7b94c" />
      <path d="M183 80c35-2 63 16 79 48l-62 20-17-68Z" fill="#ef794d" />
      <path d="m183 148 63-20c9 30-9 58-34 72l-29-52Z" fill="#7eae4c" />
      <path d="m140 188 43-40 29 52c-23 12-49 10-72-12Z" fill="#e8dcac" />
      <path d="M121 112c13-18 26-28 41-34M211 93c18 7 32 20 41 38" fill="none" stroke="#fff5d8" strokeWidth="7" strokeLinecap="round" />
      <circle cx="153" cy="111" r="10" fill="#de6545" />
      <circle cx="225" cy="119" r="11" fill="#de6545" />
      <circle cx="201" cy="173" r="9" fill="#de6545" />
      <circle cx="133" cy="147" r="7" fill="#618f42" />
      <circle cx="171" cy="99" r="6" fill="#6d9949" />
      <circle cx="237" cy="149" r="7" fill="#648c3c" />
      <path d="M59 105c-13-20-8-40 14-52 5 23 1 40-14 52Zm14 17c-4-23 7-40 32-46-3 23-13 38-32 46Zm185-70c20-4 37 6 42 29-21-2-35-12-42-29Z" fill="#4e8d45" />
      <path d="M75 70c-2 17-1 34 2 49M260 49c-8 14-13 28-16 42" fill="none" stroke="#37794a" strokeWidth="4" strokeLinecap="round" />
      <path d="M80 223c19 12 39 19 60 21M231 224c14-5 27-13 39-23" fill="none" stroke="#c7dcb9" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function FoodHopeIllustration() {
  return (
    <svg className="hope-illustration" viewBox="0 0 480 320" role="img" aria-label="Children sharing a nourishing meal together">
      <ellipse cx="243" cy="286" rx="196" ry="18" fill="#173d31" opacity=".12" />
      <circle cx="244" cy="151" r="127" fill="#d8ecce" />
      <path d="M75 262c6-47 37-74 76-74s70 27 76 74" fill="#ef9b60" />
      <path d="M92 205c2-36 24-57 59-57s57 21 59 57v23H92Z" fill="#4c8d69" />
      <circle cx="151" cy="135" r="49" fill="#b8754e" />
      <path d="M104 132c0-39 19-63 50-63 30 0 48 23 48 57-16-3-31-15-41-31-10 20-30 33-57 37Z" fill="#382f2c" />
      <circle cx="135" cy="137" r="3.5" fill="#302d29" /><circle cx="167" cy="137" r="3.5" fill="#302d29" />
      <path d="M140 157c7 6 15 6 22 0" fill="none" stroke="#754735" strokeWidth="4" strokeLinecap="round" />
      <path d="M253 262c6-47 37-74 76-74s70 27 76 74" fill="#edc15e" />
      <path d="M270 205c2-36 24-57 59-57s57 21 59 57v23H270Z" fill="#d66e50" />
      <circle cx="329" cy="135" r="49" fill="#d89b6a" />
      <path d="M281 128c3-36 22-59 49-59 31 0 49 24 49 60-20-5-36-17-48-36-9 18-25 30-50 35Z" fill="#47352d" />
      <circle cx="313" cy="137" r="3.5" fill="#302d29" /><circle cx="345" cy="137" r="3.5" fill="#302d29" />
      <path d="M318 157c7 6 15 6 22 0" fill="none" stroke="#8f5b3e" strokeWidth="4" strokeLinecap="round" />
      <path d="M139 249c22-17 48-26 78-26h52c29 0 54 9 74 26l-17 24H157Z" fill="#fffaf0" />
      <ellipse cx="242" cy="239" rx="67" ry="20" fill="#f3e4c5" />
      <path d="M185 238c12-22 30-32 57-32s45 10 57 32c-14 11-33 17-57 17s-43-6-57-17Z" fill="#efb941" />
      <circle cx="219" cy="230" r="8" fill="#e8754f" /><circle cx="250" cy="222" r="8" fill="#6b9b53" /><circle cx="271" cy="238" r="7" fill="#d96e4d" />
      <path d="M68 121c-18-25-10-49 19-62 5 27-1 47-19 62Zm351 9c-6-31 8-50 39-53-1 28-14 46-39 53Z" fill="#5b965c" />
      <path d="M86 73c-3 22-1 39 4 53m358-44c-12 17-20 33-24 49" fill="none" stroke="#447f4b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function formatStatus(status = "available") {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatDate(date) {
  if (!date) return "Recently shared"
  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return "Recently shared"
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(parsedDate)
}

async function requestFoods() {
  const response = await fetch(API_URL)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.message || "Could not load food listings.")
  }
  if (!Array.isArray(data.foods)) {
    throw new Error("The food API returned an unexpected response.")
  }
  return data.foods
}

function FoodCard({ food, onSelect }) {
  const isAvailable = food.status === "available"

  return (
    <article className="food-card">
      <div className="food-card-art">
        <span className={`food-status${isAvailable ? "" : " is-muted"}`}>
          <span className="status-dot" />
          {formatStatus(food.status || "available")}
        </span>
        {food.imageUrl
          ? <img className="food-photo" src={food.imageUrl} alt={food.title} loading="lazy" />
          : <FoodIllustration />}
      </div>
      <div className="food-card-body">
        <div className="food-card-heading">
          <h3>{food.title}</h3>
          <span className="food-quantity">{food.quantity} meals</span>
        </div>
        <p className="food-location"><Icon name="mapPin" size={15} />{food.location}</p>
        <p className="food-description">{food.description || "Fresh food shared by a local community member."}</p>
        <div className="food-card-footer">
          <span className="food-date"><Icon name="calendar" size={14} />{formatDate(food.createdAt)}</span>
          <button className="text-link" type="button" onClick={() => onSelect(food)}>
            View details <Icon name="arrowRight" size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}

function App() {
  const [auth, setAuth] = useState(() => {
    try {
      const token = localStorage.getItem("foodshare-token")
      const user = JSON.parse(localStorage.getItem("foodshare-user") || "null")
      return token && user ? { token, user } : null
    } catch {
      return null
    }
  })
  const [authMode, setAuthMode] = useState("")
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [processingImage, setProcessingImage] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState("")
  const [apiError, setApiError] = useState("")
  const [notice, setNotice] = useState("")
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState("")
  const [locationFilter, setLocationFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("available")
  const [selectedFood, setSelectedFood] = useState(null)
  const imageInputRef = useRef(null)

  async function fetchFoods() {
    setLoading(true)
    setApiError("")

    try {
      setFoods(await requestFoods())
      return true
    } catch (error) {
      setApiError(error.message || "Could not connect to the FoodShare API.")
      return false
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isActive = true
    requestFoods()
      .then((loadedFoods) => {
        if (isActive) setFoods(loadedFoods)
      })
      .catch((error) => {
        if (isActive) setApiError(error.message || "Could not connect to the FoodShare API.")
      })
      .finally(() => {
        if (isActive) setLoading(false)
      })
    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!auth?.token) return

    let isActive = true
    fetch(`${API_ORIGIN}/api/auth/me`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })
      .then(async (response) => {
        if (!isActive) return
        if (response.status === 401) {
          localStorage.removeItem("foodshare-token")
          localStorage.removeItem("foodshare-user")
          setAuth(null)
          return
        }
        if (response.ok) {
          const data = await response.json()
          if (!isActive) return
          localStorage.setItem("foodshare-user", JSON.stringify(data.user))
          setAuth((currentAuth) => currentAuth?.token === auth.token ? { ...currentAuth, user: data.user } : currentAuth)
          return
        }
        const data = await response.json()
        throw new Error(data.message || "Could not verify your account session.")
      })
      .catch(() => {
        if (isActive) setNotice("Could not verify your account with the server. Please check your connection before sharing or requesting food.")
      })
    return () => {
      isActive = false
    }
  }, [auth?.token])

  const locations = useMemo(
    () => [...new Set(foods.map((food) => food.location?.trim()).filter(Boolean))].sort(),
    [foods],
  )

  const filteredFoods = useMemo(() => {
    const query = search.trim().toLowerCase()
    return foods.filter((food) => {
      const matchesSearch = !query || [food.title, food.location, food.description]
        .some((value) => value?.toLowerCase().includes(query))
      const matchesLocation = locationFilter === "all" || food.location === locationFilter
      const matchesStatus = statusFilter === "all" || food.status === statusFilter
      return matchesSearch && matchesLocation && matchesStatus
    })
  }, [foods, locationFilter, search, statusFilter])

  const availableFoods = foods.filter((food) => food.status === "available")
  const availableMeals = availableFoods.reduce((total, food) => total + (Number(food.quantity) || 0), 0)
  const availableLocations = new Set(availableFoods.map((food) => food.location).filter(Boolean)).size

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setApiError("")
    setNotice("")
  }

  async function handleImageChange(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setApiError("Choose a JPG, PNG, or WEBP image.")
      input.value = ""
      return
    }
    if (file.size > 8000000) {
      setApiError("Choose an image smaller than 8 MB.")
      input.value = ""
      return
    }

    setProcessingImage(true)
    try {
      const imageUrl = await compressFoodImage(file)
      setForm((currentForm) => ({ ...currentForm, imageUrl }))
      setApiError("")
      setNotice("")
    } catch (error) {
      setApiError(error.message || "Could not prepare this photo.")
    } finally {
      input.value = ""
      setProcessingImage(false)
    }
  }

  function removeFoodImage() {
    setForm((currentForm) => ({ ...currentForm, imageUrl: "" }))
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setApiError("")
    setNotice("")

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "Could not save your food listing.")
      }
      if (!data.food?._id) {
        throw new Error("The API did not confirm that the food listing was saved.")
      }

      setForm(emptyForm)
      if (imageInputRef.current) imageInputRef.current.value = ""
      setNotice("Your food listing has been saved and is now shared with the community.")
      await fetchFoods()
    } catch (error) {
      setApiError(error.message || "Could not connect to the FoodShare API.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange() {
    const nextStatus = selectedFood?.status === "available" ? "requested" : "picked_up"
    setUpdatingStatus(true)
    setStatusError("")

    try {
      const response = await fetch(`${API_URL}/${selectedFood._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "Could not update this food listing.")
      }
      if (!data.food?._id) {
        throw new Error("The API did not confirm the status update.")
      }

      setFoods((currentFoods) => currentFoods.map((food) => (
        food._id === data.food._id ? data.food : food
      )))
      setSelectedFood(data.food)
      setNotice(nextStatus === "requested"
        ? "Food requested. Please coordinate pickup with the person who shared it."
        : "Pickup marked as complete. Thank you for sharing!")
    } catch (error) {
      setStatusError(error.message || "Could not connect to the FoodShare API.")
    } finally {
      setUpdatingStatus(false)
    }
  }

  function handleAuthenticated(data) {
    const nextAuth = { token: data.token, user: data.user }
    localStorage.setItem("foodshare-token", data.token)
    localStorage.setItem("foodshare-user", JSON.stringify(data.user))
    setAuth(nextAuth)
    setAuthMode("")
    setNotice(data.message === "Account created successfully"
      ? `Welcome to FoodShare, ${data.user.name}! Your ${data.user.role === "donor" ? "donor" : "food seeker"} account is ready.`
      : `Welcome back, ${data.user.name}!`)
  }

  function handleLogout() {
    localStorage.removeItem("foodshare-token")
    localStorage.removeItem("foodshare-user")
    setAuth(null)
    setNotice("You have signed out.")
  }

  function switchAccount() {
    localStorage.removeItem("foodshare-token")
    localStorage.removeItem("foodshare-user")
    setAuth(null)
    setAuthMode("login")
  }

  if (authMode) {
    return (
      <AuthPage
        key={authMode}
        initialMode={authMode}
        onBack={() => setAuthMode("")}
        onAuthenticated={handleAuthenticated}
      />
    )
  }

  return (
    <>
      <Navbar user={auth?.user} onAuth={setAuthMode} onLogout={handleLogout} />
      <main id="home" className="mx-auto w-full">
        <section className="hero-section">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="page-shell hero-content">
            <div className="hero-copy">
              <span className="eyebrow"><Icon name="sprout" size={16} /> GOOD FOOD, SHARED GOOD</span>
              <h1>Share extra food.<br /><span>Help someone in need.</span></h1>
              <p className="hero-description">
                Bring good food and good people together. Share what you can, find what you need, and make less go to waste.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#share-food"><Icon name="plus" size={18} /> Share food</a>
                <a className="button button-secondary" href="#available-food"><Icon name="search" size={17} /> Explore food</a>
              </div>
              <div className="hero-trust"><span className="trust-avatars"><i>F</i><i>♥</i><i>+</i></span><span>Small acts. Stronger communities.</span></div>
            </div>
            <div className="hero-art-wrap">
              <span className="hero-art-halo" />
              <FoodIllustration large />
              <div className="hero-note hero-note-top"><span className="note-icon"><Icon name="leaf" size={19} /></span><span><strong>Less waste</strong><small>More good on every plate</small></span></div>
              <div className="hero-note hero-note-bottom"><span className="note-icon"><Icon name="heart" size={19} /></span><span><strong>More community</strong><small>One shared meal at a time</small></span></div>
            </div>
          </div>
          <div className="hero-bottom-shape" />
        </section>

        <section className="impact-strip page-shell" aria-label="Live food sharing impact">
          <div className="impact-item">
            <span className="impact-icon"><Icon name="utensils" size={21} /></span>
            <span><strong>{availableFoods.length}</strong><small>Available listings</small></span>
          </div>
          <div className="impact-item">
            <span className="impact-icon"><Icon name="sprout" size={22} /></span>
            <span><strong>{availableMeals.toLocaleString()}</strong><small>Meals listed</small></span>
          </div>
          <div className="impact-item">
            <span className="impact-icon"><Icon name="mapPin" size={21} /></span>
            <span><strong>{availableLocations}</strong><small>Communities</small></span>
          </div>
          <p className="impact-quote">“Together, we can make good food go further.”</p>
        </section>

        <section className="main-content page-shell" aria-label="Share and find food">
          {notice && <div className="notice-banner" role="status"><Icon name="check" size={18} />{notice}</div>}
          <div className="workspace-grid">
            <aside id="share-food" className="donation-panel">
              <div className="panel-heading">
                <span className="panel-icon"><Icon name="plus" size={21} /></span>
                <div><h2>Share a food listing</h2><p>Someone nearby could use a good meal.</p></div>
              </div>
              {auth?.user.role === "donor" ? (
              <form className="donation-form" onSubmit={handleSubmit}>
                <label htmlFor="food-title">Food name <span aria-hidden="true">*</span></label>
                <input
                  id="food-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Fresh veggie meals"
                  maxLength="80"
                  required
                />

                <label htmlFor="food-quantity">Quantity <span aria-hidden="true">*</span></label>
                <div className="input-with-unit">
                  <input
                    id="food-quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="e.g. 10"
                    required
                  />
                  <span>meals</span>
                </div>

                <label htmlFor="food-location">Pickup location <span aria-hidden="true">*</span></label>
                <input
                  id="food-location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Meerut"
                  maxLength="100"
                  required
                />

                <label htmlFor="food-description">Description <span className="optional-label">(optional)</span></label>
                <textarea
                  id="food-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Add details about the food and pickup..."
                  maxLength="500"
                  rows="4"
                />

                <label htmlFor="food-image">Food photo <span className="optional-label">(optional)</span></label>
                <input
                  ref={imageInputRef}
                  id="food-image"
                  className="food-image-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={processingImage}
                  onChange={handleImageChange}
                />
                <span className="photo-help">
                  {processingImage
                    ? "Optimizing your photo..."
                    : "JPG, PNG, or WEBP. Up to 8 MB; your photo is optimized before upload."}
                </span>
                {form.imageUrl && (
                  <div className="photo-preview">
                    <img src={form.imageUrl} alt="Preview of your food listing" />
                    <button className="text-link" type="button" onClick={removeFoodImage}>Remove photo</button>
                  </div>
                )}

                {apiError && <p className="form-error" role="alert">{apiError}</p>}
                <button className="button button-primary form-submit" type="submit" disabled={submitting || processingImage}>
                  {processingImage
                    ? <><span className="spinner" /> Preparing photo...</>
                    : submitting
                      ? <><span className="spinner" /> Saving listing...</>
                      : <><Icon name="plus" size={18} /> Share this food</>}
                </button>
              </form>
              ) : (
                <div className="auth-gate">
                  <span className="auth-gate-icon"><Icon name="sprout" size={20} /></span>
                  <h3>{auth ? "Only donors can share food" : "Join to share food"}</h3>
                  <p>{auth ? "Sign in with a donor account to add a food listing." : "Create a free donor account to share extra food with your community."}</p>
                  <button className="button button-primary" type="button" onClick={() => auth ? switchAccount() : setAuthMode("signup")}>
                    {auth ? "Switch account" : "Create a donor account"}
                    <Icon name="arrowRight" size={16} />
                  </button>
                </div>
              )}
              <div className="privacy-note"><Icon name="shield" size={16} /><span>Your listing is shared with the FoodShare community.</span></div>
            </aside>

            <section id="available-food" className="listings-panel">
              <div className="listings-heading">
                <div>
                  <span className="section-kicker">FROM YOUR COMMUNITY</span>
                  <h2>Find food near you</h2>
                  <p>Browse real food listings shared by your community.</p>
                </div>
                <span className="results-count">{filteredFoods.length} {filteredFoods.length === 1 ? "listing" : "listings"}</span>
              </div>

              <div className="filter-row">
                <label className="search-box">
                  <Icon name="search" size={18} />
                  <span className="sr-only">Search food listings</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search food, location, or description..."
                  />
                </label>
                <label className="select-box">
                  <Icon name="mapPin" size={16} />
                  <span className="sr-only">Filter by location</span>
                  <select value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
                    <option value="all">All locations</option>
                    {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                  </select>
                  <Icon name="chevronDown" size={14} />
                </label>
                <label className="select-box status-select">
                  <Icon name="list" size={16} />
                  <span className="sr-only">Filter by status</span>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    <option value="available">Available</option>
                    <option value="requested">Requested</option>
                    <option value="picked_up">Picked up</option>
                    <option value="all">All statuses</option>
                  </select>
                  <Icon name="chevronDown" size={14} />
                </label>
              </div>

              {loading ? (
                <div className="loading-state" role="status"><span className="spinner" /><span>Loading food listings from the community...</span></div>
              ) : apiError && foods.length === 0 ? (
                <div className="empty-state error-state">
                  <span className="empty-icon"><Icon name="help" size={24} /></span>
                  <h3>We couldn’t load the food listings</h3>
                  <p>{apiError} Check that the backend is running, then try again.</p>
                  <button className="button button-secondary" type="button" onClick={fetchFoods}>Try again</button>
                </div>
              ) : filteredFoods.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon"><Icon name="search" size={24} /></span>
                  <h3>{foods.length ? "No matching food listings" : "Be the first to share"}</h3>
                  <p>{foods.length ? "Try a different search or filter." : "There are no listings in the database yet. Add one using the form and it will appear here."}</p>
                  {(search || locationFilter !== "all" || statusFilter !== "available") && (
                    <button className="text-link clear-filters" type="button" onClick={() => { setSearch(""); setLocationFilter("all"); setStatusFilter("available") }}>
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="food-grid">
                  {filteredFoods.map((food) => (
                    <FoodCard key={food._id} food={food} onSelect={setSelectedFood} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </section>

        <section id="how-it-works" className="how-section">
          <div className="page-shell">
            <div className="center-heading">
              <span className="section-kicker">SIMPLE, HUMAN, LOCAL</span>
              <h2>A little food can go a long way.</h2>
              <p>Three simple steps bring extra food to someone who can use it.</p>
            </div>
            <div className="steps-grid">
              <article className="step-card"><span className="step-number">01</span><span className="step-icon"><Icon name="plus" size={22} /></span><h3>Share what you have</h3><p>Post a food listing with its quantity and pickup location.</p></article>
              <article className="step-card"><span className="step-number">02</span><span className="step-icon"><Icon name="search" size={22} /></span><h3>Find food nearby</h3><p>Explore real listings and use location or search filters.</p></article>
              <article className="step-card"><span className="step-number">03</span><span className="step-icon"><Icon name="heart" size={22} /></span><h3>Make a difference</h3><p>Connect through shared food and help reduce waste.</p></article>
            </div>
          </div>
        </section>

        <section className="hope-banner page-shell" aria-labelledby="hope-title">
          <div className="hope-art-wrap"><FoodHopeIllustration /></div>
          <div className="hope-copy">
            <span className="section-kicker"><Icon name="heart" size={14} /> A LITTLE CARE GOES A LONG WAY</span>
            <h2 id="hope-title">A shared meal can brighten a child’s day.</h2>
            <p>Many families in our communities need a helping hand. Share a fresh meal nearby and help make sure good food reaches the people who need it.</p>
            <a className="button button-light" href="#share-food"><Icon name="plus" size={17} /> Share a meal today</a>
          </div>
        </section>

        <section id="about" className="about-section page-shell">
          <div className="about-symbol"><Icon name="leaf" size={32} /></div>
          <div><span className="section-kicker">ABOUT FOODSHARE</span><h2>Good food belongs on a table, not in a bin.</h2><p>FoodShare is a community food-sharing project that helps people list surplus food and discover what is available nearby. Every listing you see here comes from the connected FoodShare database.</p></div>
          <a className="button button-secondary about-button" href="#share-food">Be part of it <Icon name="arrowRight" size={16} /></a>
        </section>
      </main>

      <footer id="contact" className="site-footer">
        <div className="page-shell footer-content">
          <div className="footer-main">
            <a className="footer-brand" href="#home"><span className="brand-mark"><Icon name="leaf" size={23} /></span><strong>FoodShare</strong></a>
            <p>Good food is meant to be shared. Join neighbors turning extra meals into care, connection, and less waste.</p>
          </div>
          <div className="footer-column">
            <strong>Explore</strong>
            <a href="#available-food">Find food nearby</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About FoodShare</a>
          </div>
          <div className="footer-column">
            <strong>Get involved</strong>
            <a href="#share-food">Share a meal</a>
            <a href="#share-food">Become a donor</a>
            <a href="#contact">Community care</a>
          </div>
          <div className="footer-bottom">
            <span>© {CURRENT_YEAR} FoodShare. Made with care for our community.</span>
            <span><Icon name="heart" size={14} /> Share generously. Waste less.</span>
          </div>
        </div>
      </footer>

      {selectedFood && (
        <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedFood(null) }}>
          <section className="food-modal" role="dialog" aria-modal="true" aria-labelledby="modal-food-title">
            <button className="modal-close" type="button" aria-label="Close food details" onClick={() => setSelectedFood(null)}><Icon name="close" size={20} /></button>
            <div className="modal-art">
              {selectedFood.imageUrl
                ? <img className="modal-photo" src={selectedFood.imageUrl} alt={selectedFood.title} />
                : <FoodIllustration large />}
            </div>
            <div className="modal-content">
              <span className={`food-status${selectedFood.status === "available" ? "" : " is-muted"}`}><span className="status-dot" />{formatStatus(selectedFood.status || "available")}</span>
              <h2 id="modal-food-title">{selectedFood.title}</h2>
              <p className="modal-description">{selectedFood.description || "No additional description was provided for this listing."}</p>
              <div className="modal-facts"><span><Icon name="utensils" size={17} />{selectedFood.quantity} meals</span><span><Icon name="mapPin" size={17} />{selectedFood.location}</span><span><Icon name="calendar" size={17} />Shared {formatDate(selectedFood.createdAt)}</span></div>
              {statusError && <p className="form-error" role="alert">{statusError}</p>}
              {selectedFood.status === "available" && auth?.user.role === "user" && (
                <button className="button button-primary status-action" type="button" onClick={handleStatusChange} disabled={updatingStatus}>
                  {updatingStatus ? <><span className="spinner" /> Requesting...</> : "Request this food"}
                </button>
              )}
              {selectedFood.status === "available" && auth?.user.role !== "user" && (
                <button className="button button-primary status-action" type="button" onClick={() => auth ? switchAccount() : setAuthMode("login")}>
                  {auth ? "Switch to a food seeker account" : "Sign in to request this food"}
                </button>
              )}
              {selectedFood.status === "requested" && auth?.user.role === "donor" && (!selectedFood.owner || String(selectedFood.owner) === auth.user.id) && (
                <button className="button button-primary status-action" type="button" onClick={handleStatusChange} disabled={updatingStatus}>
                  {updatingStatus ? <><span className="spinner" /> Updating...</> : "Mark as picked up"}
                </button>
              )}
              {selectedFood.status === "requested" && !auth && (
                <button className="button button-primary status-action" type="button" onClick={() => setAuthMode("login")}>Sign in as the donor to complete pickup</button>
              )}
              <p className="modal-footnote">
                {selectedFood.status === "available"
                  ? "Requesting changes the listing status. Please arrange pickup details with the person who shared the food."
                  : selectedFood.status === "requested"
                    ? auth?.user.role === "user"
                      ? "Your request has been recorded. Please coordinate pickup with the donor."
                      : auth?.user.role === "donor" && (!selectedFood.owner || String(selectedFood.owner) === auth.user.id)
                        ? selectedFood.owner
                          ? "A food seeker has requested this listing. Mark it as picked up once the meal is collected."
                          : "This listing predates donor accounts, so any donor can mark it picked up."
                        : "This listing has been requested. Only the donor who shared it can mark it as picked up."
                    : "This food has been picked up. Thank you for helping reduce food waste."}
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default App
