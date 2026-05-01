// js/app.js - Image Sharing Social Network Front-End
// Student ID: M00984919

// Global variables
let currentUser = null;
let followingList = [];
let currentEventTab = "heriot";
let map = null;
let routeLayer = null;
let markersLayer = null;

// University coordinates (latitude, longitude) - All in Dubai Knowledge Village area
const UNIVERSITIES = {
  middlesex: { name: "Middlesex University Dubai", lat: 25.1018, lng: 55.159 },
  "heriot-watt": {
    name: "Heriot-Watt University Dubai",
    lat: 25.1005,
    lng: 55.1572,
  },
  wollongong: {
    name: "University of Wollongong Dubai",
    lat: 25.1027,
    lng: 55.1584,
  },
  amity: { name: "Amity University Dubai", lat: 25.0995, lng: 55.161 },
  bits: { name: "BITS Pilani Dubai", lat: 25.1035, lng: 55.1565 },
  murdoch: { name: "Murdoch University Dubai", lat: 25.1019, lng: 55.1601 },
};

// Base API URL
const API_BASE = "http://localhost:8080/M00984919";

// Base path for routing
const BASE_PATH = "/M00984919";

// Route to section mapping
const ROUTES = {
  "": "welcomeSection",
  feed: "feedSection",
  upload: "uploadSection",
  search: "searchSection",
  directions: "directionsSection",
  profile: "profileSection",
};

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  checkLoginStatus();
  setupEventListeners();
  handleInitialRoute();

  // Handle browser back/forward buttons
  window.addEventListener("popstate", handleRouteChange);
});

// Setup all event listeners
function setupEventListeners() {
  // Navigation buttons
  document.getElementById("loginBtn").addEventListener("click", showLoginModal);
  document
    .getElementById("registerBtn")
    .addEventListener("click", showRegisterModal);
  document
    .getElementById("feedBtn")
    .addEventListener("click", () => showSection("feedSection"));
  document
    .getElementById("uploadBtn")
    .addEventListener("click", () => showSection("uploadSection"));
  document
    .getElementById("searchBtn")
    .addEventListener("click", () => showSection("searchSection"));
  document.getElementById("logoutBtn").addEventListener("click", logout);
  document
    .getElementById("directionsBtn")
    .addEventListener("click", () => showSection("directionsSection"));
  document
    .getElementById("profileBtn")
    .addEventListener("click", showProfileModal);

  // Login form
  document.getElementById("loginForm").addEventListener("submit", handleLogin);

  // Register form
  document
    .getElementById("registerForm")
    .addEventListener("submit", handleRegister);

  // Upload form
  document
    .getElementById("uploadForm")
    .addEventListener("submit", handleUpload);

  // Image preview
  document.getElementById("imageFile").addEventListener("change", previewImage);

  // Search enter key
  document
    .getElementById("userSearchInput")
    .addEventListener("keypress", (e) => {
      if (e.key === "Enter") searchUsers();
    });
  document
    .getElementById("contentSearchInput")
    .addEventListener("keypress", (e) => {
      if (e.key === "Enter") searchContents();
    });
}

// Check if user is logged in
async function checkLoginStatus() {
  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: "GET",
      credentials: "include",
    });
    const data = await response.json();

    if (data.success && data.loggedIn) {
      currentUser = data.user;
      showLoggedInUI();
      loadFeed();
    } else {
      showLoggedOutUI();
    }
  } catch (error) {
    console.error("Error checking login status:", error);
    showLoggedOutUI();
  }
}

// Show logged in UI
function showLoggedInUI() {
  document.getElementById("loginBtn").classList.add("hidden");
  document.getElementById("registerBtn").classList.add("hidden");
  document.getElementById("feedBtn").classList.remove("hidden");
  document.getElementById("uploadBtn").classList.remove("hidden");
  document.getElementById("searchBtn").classList.remove("hidden");
  document.getElementById("logoutBtn").classList.remove("hidden");
  document.getElementById("directionsBtn").classList.remove("hidden");
  document.getElementById("profileBtn").classList.remove("hidden");

  // Check if there's a valid route in the URL, otherwise go to feed
  const path = window.location.pathname
    .replace(BASE_PATH, "")
    .replace(/^\//, "")
    .replace(/\/$/, "");
  if (path && ROUTES[path] && path !== "") {
    showSectionInternal(ROUTES[path]);
  } else {
    navigateTo("feed");
  }
  loadUniversityEvents("heriot");
}

// Show logged out UI
function showLoggedOutUI() {
  document.getElementById("loginBtn").classList.remove("hidden");
  document.getElementById("registerBtn").classList.remove("hidden");
  document.getElementById("feedBtn").classList.add("hidden");
  document.getElementById("uploadBtn").classList.add("hidden");
  document.getElementById("searchBtn").classList.add("hidden");
  document.getElementById("logoutBtn").classList.add("hidden");
  document.getElementById("directionsBtn").classList.add("hidden");
  document.getElementById("profileBtn").classList.add("hidden");

  // Navigate to home/welcome
  window.history.pushState({ route: "" }, "", `${BASE_PATH}/`);
  showSectionInternal("welcomeSection");
}

// Handle initial route on page load
function handleInitialRoute() {
  const path = window.location.pathname
    .replace(BASE_PATH, "")
    .replace(/^\//, "")
    .replace(/\/$/, "");
  const sectionId = ROUTES[path];

  if (sectionId && currentUser) {
    showSectionInternal(sectionId);
  } else if (sectionId === "welcomeSection" || !currentUser) {
    showSectionInternal("welcomeSection");
  }
}

// Handle route changes from browser navigation
function handleRouteChange() {
  const path = window.location.pathname
    .replace(BASE_PATH, "")
    .replace(/^\//, "")
    .replace(/\/$/, "");
  const sectionId = ROUTES[path];

  if (sectionId) {
    showSectionInternal(sectionId);
  }
}

// Navigate to a route (updates URL and shows section)
function navigateTo(route) {
  const url = `${BASE_PATH}/${route}`;
  window.history.pushState({ route: route }, "", url);
  const sectionId = ROUTES[route] || "welcomeSection";
  showSectionInternal(sectionId);
}

// Show specific section (public function that also updates URL)
function showSection(sectionId) {
  // Find the route for this section
  const route =
    Object.keys(ROUTES).find((key) => ROUTES[key] === sectionId) || "";

  // Update URL without triggering popstate
  const url = route ? `${BASE_PATH}/${route}` : `${BASE_PATH}/`;
  window.history.pushState({ route: route }, "", url);

  showSectionInternal(sectionId);
}

// Internal function to show section without URL change
function showSectionInternal(sectionId) {
  const sections = document.querySelectorAll(".section");
  sections.forEach((section) => section.classList.remove("active"));
  document.getElementById(sectionId).classList.add("active");

  // Load data when switching to certain sections
  if (sectionId === "feedSection") {
    loadFeed();
  }

  // Initialize map when directions section is shown
  if (sectionId === "directionsSection") {
    setTimeout(() => {
      initMap();
    }, 100);
  }
}

// Modal functions
function showLoginModal() {
  document.getElementById("loginModal").classList.add("active");
}

function showRegisterModal() {
  document.getElementById("registerModal").classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
  // Clear form fields and messages
  const modal = document.getElementById(modalId);
  const form = modal.querySelector("form");
  if (form) form.reset();
  const message = modal.querySelector(".message");
  if (message) {
    message.classList.remove("success", "error");
    message.textContent = "";
  }
}

// Handle registration
async function handleRegister(e) {
  e.preventDefault();

  const username = document.getElementById("regUsername").value;
  const email = document.getElementById("regEmail").value;
  const fullName = document.getElementById("regFullName").value;
  const phone = document.getElementById("regPhone").value;
  const password = document.getElementById("regPassword").value;

  try {
    const response = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: username,
        email: email,
        fullName: fullName,
        phone: phone,
        password: password,
      }),
    });

    const data = await response.json();
    const messageDiv = document.getElementById("registerMessage");

    if (data.success) {
      messageDiv.textContent = "Registration successful! Please login.";
      messageDiv.className = "message success";
      setTimeout(() => {
        closeModal("registerModal");
        showLoginModal();
      }, 2000);
    } else {
      messageDiv.textContent = data.message || "Registration failed";
      messageDiv.className = "message error";
    }
  } catch (error) {
    console.error("Registration error:", error);
    const messageDiv = document.getElementById("registerMessage");
    messageDiv.textContent = "Network error. Please try again.";
    messageDiv.className = "message error";
  }
}

// Handle login
async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById("loginUsername").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        username: username,
        password: password,
      }),
    });

    const data = await response.json();
    const messageDiv = document.getElementById("loginMessage");

    if (data.success) {
      currentUser = data.user;
      messageDiv.textContent = "Login successful!";
      messageDiv.className = "message success";
      setTimeout(() => {
        closeModal("loginModal");
        showLoggedInUI();
      }, 1000);
    } else {
      messageDiv.textContent = data.message || "Login failed";
      messageDiv.className = "message error";
    }
  } catch (error) {
    console.error("Login error:", error);
    const messageDiv = document.getElementById("loginMessage");
    messageDiv.textContent = "Network error. Please try again.";
    messageDiv.className = "message error";
  }
}

// Handle logout
async function logout() {
  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: "DELETE",
      credentials: "include",
    });

    const data = await response.json();

    if (data.success) {
      currentUser = null;
      showLoggedOutUI();
    }
  } catch (error) {
    console.error("Logout error:", error);
  }
}

// Preview image before upload
function previewImage(e) {
  const file = e.target.files[0];
  const preview = document.getElementById("imagePreview");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (event) {
      preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  }
}

// Handle image upload
async function handleUpload(e) {
  e.preventDefault();

  const fileInput = document.getElementById("imageFile");
  const caption = document.getElementById("caption").value;
  const tags = document.getElementById("tags").value;

  if (!fileInput.files[0]) {
    showUploadMessage("Please select an image", "error");
    return;
  }

  const formData = new FormData();
  formData.append("image", fileInput.files[0]);
  formData.append("caption", caption);
  formData.append("tags", tags);

  try {
    const response = await fetch(`${API_BASE}/contents`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await response.json();

    if (data.success) {
      showUploadMessage("Image uploaded successfully!", "success");
      document.getElementById("uploadForm").reset();
      document.getElementById("imagePreview").innerHTML = "";
      setTimeout(() => {
        showSection("feedSection");
      }, 2000);
    } else {
      showUploadMessage(data.message || "Upload failed", "error");
    }
  } catch (error) {
    console.error("Upload error:", error);
    showUploadMessage("Network error. Please try again.", "error");
  }
}

// Show upload message
function showUploadMessage(message, type) {
  const messageDiv = document.getElementById("uploadMessage");
  messageDiv.textContent = message;
  messageDiv.className = `message ${type}`;
  setTimeout(() => {
    messageDiv.className = "message";
    messageDiv.textContent = "";
  }, 5000);
}

// Load feed
async function loadFeed() {
  try {
    const response = await fetch(`${API_BASE}/feed`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();

    if (data.success) {
      displayImages(data.contents, "feedContent");
      if (data.contents.length === 0) {
        document.getElementById("feedContent").innerHTML =
          '<p style="text-align: center; color: #999; padding: 2rem;">No images in your feed. Follow users to see their images here!</p>';
      }
    }
  } catch (error) {
    console.error("Error loading feed:", error);
  }
}

// Display images in grid
function displayImages(contents, containerId) {
  const container = document.getElementById(containerId);

  if (!contents || contents.length === 0) {
    container.innerHTML =
      '<p style="text-align: center; color: #999; padding: 2rem;">No images found</p>';
    return;
  }

  container.innerHTML = contents
    .map(
      (content) => `
        <div class="image-card">
            <img src="${content.imageUrl}" alt="${content.caption}">
            <div class="image-info">
                <div class="image-username">@${content.username}</div>
                <div class="image-caption">${
                  content.caption || "No caption"
                }</div>
                ${
                  content.tags && content.tags.length > 0
                    ? `
                    <div class="image-tags">
                        ${content.tags
                          .map((tag) => `<span class="tag">#${tag}</span>`)
                          .join("")}
                    </div>
                `
                    : ""
                }
                <div class="image-date">${formatDate(content.createdAt)}</div>
            </div>
        </div>
    `
    )
    .join("");
}

// Search users
async function searchUsers() {
  const query = document.getElementById("userSearchInput").value;

  if (!query.trim()) {
    document.getElementById("userSearchResults").innerHTML = "";
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE}/users?q=${encodeURIComponent(query)}`
    );
    const data = await response.json();

    if (data.success) {
      displayUsers(data.users);
    }
  } catch (error) {
    console.error("Error searching users:", error);
  }
}

// Display users
function displayUsers(users) {
  const container = document.getElementById("userSearchResults");

  if (!users || users.length === 0) {
    container.innerHTML =
      '<p style="text-align: center; color: #999; padding: 2rem;">No users found</p>';
    return;
  }

  container.innerHTML = users
    .map(
      (user) => `
        <div class="user-card">
            <div class="user-info">
                <h3>${user.username}</h3>
                <p>${user.fullName}</p>
                <p style="font-size: 0.85rem; color: #999;">${user.email}</p>
            </div>
            ${
              currentUser && user._id !== currentUser._id
                ? `
                <button class="follow-btn" onclick="followUser('${user._id}', this)">
                    Follow
                </button>
            `
                : ""
            }
        </div>
    `
    )
    .join("");
}

// Follow user
async function followUser(userId, button) {
  try {
    const response = await fetch(`${API_BASE}/follow`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        userIdToFollow: userId,
      }),
    });

    const data = await response.json();

    if (data.success) {
      button.textContent = "Following";
      button.classList.add("following");
      button.onclick = () => unfollowUser(userId, button);
    }
  } catch (error) {
    console.error("Error following user:", error);
  }
}

// Unfollow user
async function unfollowUser(userId, button) {
  try {
    const response = await fetch(`${API_BASE}/follow`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        userIdToUnfollow: userId,
      }),
    });

    const data = await response.json();

    if (data.success) {
      button.textContent = "Follow";
      button.classList.remove("following");
      button.onclick = () => followUser(userId, button);
    }
  } catch (error) {
    console.error("Error unfollowing user:", error);
  }
}

// Search contents
async function searchContents() {
  const query = document.getElementById("contentSearchInput").value;

  if (!query.trim()) {
    document.getElementById("contentSearchResults").innerHTML = "";
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE}/contents?q=${encodeURIComponent(query)}`
    );
    const data = await response.json();

    if (data.success) {
      displayImages(data.contents, "contentSearchResults");
    }
  } catch (error) {
    console.error("Error searching contents:", error);
  }
}

// Switch between search tabs
function switchTab(tabName) {
  // Update tab buttons
  const tabButtons = document.querySelectorAll(".tab-btn");
  tabButtons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // Update tab content
  const tabContents = document.querySelectorAll(".tab-content");
  tabContents.forEach((content) => content.classList.remove("active"));

  if (tabName === "users") {
    document.getElementById("userSearchTab").classList.add("active");
  } else if (tabName === "contents") {
    document.getElementById("contentSearchTab").classList.add("active");
  }
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  } else if (days < 7) {
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  } else {
    return date.toLocaleDateString();
  }
}

// ==================== PROFILE FUNCTIONS ====================
// Show profile modal
async function showProfileModal() {
  try {
    const response = await fetch(`${API_BASE}/profile`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();

    if (data.success) {
      const profile = data.profile;

      // Update profile modal content
      document.getElementById("profileAvatar").textContent = profile.username
        .charAt(0)
        .toUpperCase();
      document.getElementById(
        "profileUsername"
      ).textContent = `@${profile.username}`;
      document.getElementById("profileFullName").textContent =
        profile.fullName || "No name set";
      document.getElementById("profileEmail").textContent = profile.email;
      document.getElementById("followersCount").textContent =
        profile.followersCount;
      document.getElementById("followingCount").textContent =
        profile.followingCount;
      document.getElementById("postsCount").textContent = profile.postsCount;

      // Format join date
      if (profile.createdAt) {
        const joinDate = new Date(profile.createdAt);
        document.getElementById("profileJoined").textContent =
          joinDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          });
      }

      document.getElementById("profileModal").classList.add("active");
    }
  } catch (error) {
    console.error("Error loading profile:", error);
  }
}

// ==================== UNIVERSITY EVENTS FUNCTIONS ====================
// Switch between university event tabs
function switchEventTab(university) {
  currentEventTab = university;

  // Update tab buttons
  const tabButtons = document.querySelectorAll(".event-tab-btn");
  tabButtons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // Load events for selected university
  loadUniversityEvents(university);
}

// Load university events
async function loadUniversityEvents(university) {
  const eventsContainer = document.getElementById("eventsContent");
  eventsContainer.innerHTML = '<p class="events-loading">Loading events...</p>';

  let endpoint = "";
  switch (university) {
    case "heriot":
      endpoint = "heriot-watt";
      break;
    case "wollongong":
      endpoint = "wollongong";
      break;
    case "amity":
      endpoint = "amity";
      break;
    default:
      endpoint = "heriot-watt";
  }

  try {
    const response = await fetch(`${API_BASE}/events/${endpoint}`);
    const data = await response.json();

    if (data.success && data.events.length > 0) {
      displayEvents(data.events, data.source);
    } else {
      eventsContainer.innerHTML =
        '<p class="events-empty">No events available</p>';
    }
  } catch (error) {
    console.error("Error loading events:", error);
    eventsContainer.innerHTML =
      '<p class="events-error">Unable to load events</p>';
  }
}

// Display events in sidebar
function displayEvents(events, source) {
  const eventsContainer = document.getElementById("eventsContent");

  const eventsHTML = events
    .map(
      (event) => `
    <div class="event-card">
      <div class="event-title">${event.title}</div>
      <div class="event-university">${event.university}</div>
      <div class="event-date">${event.date}</div>
    </div>
  `
    )
    .join("");

  eventsContainer.innerHTML =
    eventsHTML + `<p class="events-source">Source: ${source}</p>`;
}

// ==================== MAP & DIRECTIONS FUNCTIONS ====================
// Initialize the map
function initMap() {
  if (map) return; // Already initialized

  const middlesex = UNIVERSITIES.middlesex;

  // Create map centered on Middlesex University Dubai
  map = L.map("map").setView([middlesex.lat, middlesex.lng], 12);

  // Add OpenStreetMap tiles
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // Create layer groups for markers and routes
  markersLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);

  // Add Middlesex University marker
  const middlesexMarker = L.marker([middlesex.lat, middlesex.lng], {
    icon: createCustomIcon("🏛️", "#89A3B2"),
  }).bindPopup(`<b>${middlesex.name}</b><br>Your starting point`);
  markersLayer.addLayer(middlesexMarker);

  // Calculate distances to all universities
  calculateAllDistances();
}

// Create custom icon for markers
function createCustomIcon(emoji, color) {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="background: ${color}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.3); border: 2px solid white;">${emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

// Calculate distances to all universities
async function calculateAllDistances() {
  const middlesex = UNIVERSITIES.middlesex;

  for (const [key, uni] of Object.entries(UNIVERSITIES)) {
    if (key === "middlesex") continue;

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${middlesex.lng},${middlesex.lat};${uni.lng},${uni.lat}?overview=false`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.routes && data.routes[0]) {
        const distance = (data.routes[0].distance / 1000).toFixed(1);
        const distElement = document.getElementById(`dist-${key}`);
        if (distElement) {
          distElement.textContent = `${distance} km`;
        }
      }
    } catch (error) {
      console.error(`Error calculating distance to ${key}:`, error);
    }
  }
}

// Get directions to a specific university
async function getDirections(universityKey) {
  const middlesex = UNIVERSITIES.middlesex;
  const destination = UNIVERSITIES[universityKey];

  if (!destination) return;

  // Initialize map if not already done
  if (!map) initMap();

  // Clear previous route
  routeLayer.clearLayers();

  // Show loading state
  document.getElementById("routeInfo").classList.remove("hidden");
  document.getElementById(
    "routeDestination"
  ).textContent = `Route to ${destination.name}`;
  document.getElementById("routeDistance").textContent = "Calculating...";
  document.getElementById("routeDuration").textContent = "Calculating...";
  document.getElementById("routeInstructions").innerHTML =
    "<p>Loading directions...</p>";

  // Highlight selected university card
  document
    .querySelectorAll(".university-card")
    .forEach((card) => card.classList.remove("selected"));
  event.currentTarget.classList.add("selected");

  try {
    // Fetch route from OSRM API
    const url = `https://router.project-osrm.org/route/v1/driving/${middlesex.lng},${middlesex.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.routes && data.routes[0]) {
      const route = data.routes[0];

      // Draw route on map
      const routeLine = L.geoJSON(route.geometry, {
        style: {
          color: "#89A3B2",
          weight: 5,
          opacity: 0.8,
        },
      });
      routeLayer.addLayer(routeLine);

      // Add destination marker
      const destMarker = L.marker([destination.lat, destination.lng], {
        icon: createCustomIcon("🎯", "#5E6073"),
      }).bindPopup(`<b>${destination.name}</b><br>Destination`);
      routeLayer.addLayer(destMarker);

      // Fit map to show entire route
      const bounds = routeLine.getBounds();
      map.fitBounds(bounds, { padding: [50, 50] });

      // Update route info
      const distance = (route.distance / 1000).toFixed(1);
      const duration = Math.round(route.duration / 60);

      document.getElementById("routeDistance").textContent = `${distance} km`;
      document.getElementById("routeDuration").textContent = `${duration} mins`;

      // Display turn-by-turn instructions
      displayRouteInstructions(route.legs[0].steps);
    } else {
      document.getElementById("routeInstructions").innerHTML =
        "<p>Unable to find route</p>";
    }
  } catch (error) {
    console.error("Error fetching directions:", error);
    document.getElementById("routeInstructions").innerHTML =
      "<p>Error loading directions</p>";
  }
}

// Display turn-by-turn instructions
function displayRouteInstructions(steps) {
  const instructionsContainer = document.getElementById("routeInstructions");

  const instructionsHTML = steps
    .filter((step) => step.maneuver.instruction)
    .slice(0, 8) // Limit to 8 steps
    .map((step, index) => {
      const icon = getManeuverIcon(step.maneuver.type);
      const distance =
        step.distance > 1000
          ? `${(step.distance / 1000).toFixed(1)} km`
          : `${Math.round(step.distance)} m`;

      return `
        <div class="instruction-step">
          <span class="step-icon">${icon}</span>
          <span class="step-text">${step.maneuver.instruction}</span>
          <span class="step-distance">${distance}</span>
        </div>
      `;
    })
    .join("");

  instructionsContainer.innerHTML =
    instructionsHTML || "<p>No detailed instructions available</p>";
}

// Get icon for maneuver type
function getManeuverIcon(type) {
  const icons = {
    turn: "↪️",
    "turn-left": "⬅️",
    "turn-right": "➡️",
    straight: "⬆️",
    depart: "🚗",
    arrive: "🏁",
    roundabout: "🔄",
    merge: "↗️",
    fork: "🔀",
    exit: "↘️",
  };
  return icons[type] || "📍";
}
