// Mock Doctor Database
const doctors = [
  { id: 1, name: "Dr. Priya Nair", specialty: "Cardiologist", qual: "MBBS, MD, DM (Cardiology)", exp: "12 Yrs", hospital: "MediVault Heart Center", fee: "₹600", rating: "4.9", bio: "Senior Interventional Cardiologist specializing in preventive heart care and hypertension management." },
  { id: 2, name: "Dr. Rohan Verma", specialty: "General Physician", qual: "MBBS, MD (Internal Medicine)", exp: "8 Yrs", hospital: "City Care Clinic", fee: "₹400", rating: "4.7", bio: "Experienced primary care physician focusing on fever management, diabetes care, and preventive health checkups." },
  { id: 3, name: "Dr. Ananya Roy", specialty: "Dermatologist", qual: "MBBS, MD (Dermatology)", exp: "10 Yrs", hospital: "Skin & Wellness Hub", fee: "₹550", rating: "4.8", bio: "Clinical and cosmetic dermatologist treating acne, allergies, and chronic skin conditions." },
  { id: 4, name: "Dr. Siddharth Pillai", specialty: "Pediatrician", qual: "MBBS, DCH, DNB (Pediatrics)", exp: "15 Yrs", hospital: "Little Steps Hospital", fee: "₹500", rating: "4.9", bio: "Dedicated child specialist providing newborn care, immunization tracking, and pediatric nutrition." }
];

// ==========================================
// 1. ROLE PRIVACY & PAGE PROTECTION
// ==========================================
function getCurrentRole() {
  return localStorage.getItem("medivault_role");
}

function enforcePageAccess() {
  const requiredRole = document.body.getAttribute("data-required-role");
  if (!requiredRole) return; // Public page (index.html or login.html)

  const currentRole = getCurrentRole();
  const dashboardMap = {
    patient: "patient.html",
    doctor: "doctor.html",
    receptionist: "receptionist.html",
    admin: "admin.html"
  };

  if (!currentRole) {
    window.location.href = "login.html";
  } else if (currentRole !== requiredRole) {
    window.location.href = dashboardMap[currentRole];
  }
}

function updateHomeNavbar() {
  const nav = document.getElementById("dynamicNavLinks");
  if (!nav) return;

  const role = getCurrentRole();

  if (!role) {
    nav.innerHTML = `
      <a href="#doctors">Find Doctors</a>
      <a href="login.html" class="btn btn-primary">Login</a>
    `;
  } else if (role === "patient") {
    nav.innerHTML = `
      <a href="#doctors">Find Doctors</a>
      <a href="patient.html">Patient Dashboard</a>
      <a href="patient.html?tab=timeline">Health Timeline</a>
      <a href="patient.html?tab=prescriptions">Prescriptions</a>
      <a href="patient.html?tab=reports">Reports</a>
      <button onclick="logout()" class="btn btn-danger">Logout</button>
    `;
  } else if (role === "doctor") {
    nav.innerHTML = `
      <a href="doctor.html">Doctor Dashboard</a>
      <button onclick="logout()" class="btn btn-danger">Logout</button>
    `;
  } else if (role === "receptionist") {
    nav.innerHTML = `
      <a href="receptionist.html">Receptionist Dashboard</a>
      <button onclick="logout()" class="btn btn-danger">Logout</button>
    `;
  } else if (role === "admin") {
    nav.innerHTML = `
      <a href="admin.html">Admin Dashboard</a>
      <button onclick="logout()" class="btn btn-danger">Logout</button>
    `;
  }
}

// ==========================================
// 2. LOGIN & LOGOUT LOGIC
// ==========================================
function updateLoginFields() {
  const role = document.getElementById("loginRole").value;
  const config = {
    patient: { label: "Patient Email / MediVault ID", email: "arjun.menon@medivault.in", btn: "Sign In as Patient" },
    doctor: { label: "Doctor Email / Reg ID", email: "dr.priya@medivault.in", btn: "Sign In as Doctor" },
    receptionist: { label: "Receptionist Email", email: "desk@medivault.in", btn: "Sign In as Receptionist" },
    admin: { label: "Admin Email", email: "admin@medivault.in", btn: "Sign In as Admin" }
  };
  document.getElementById("loginIdLabel").innerText = config[role].label;
  document.getElementById("loginEmail").value = config[role].email;
  document.getElementById("loginSubmitBtn").innerText = config[role].btn;
}

function handleLogin(e) {
  e.preventDefault();
  const role = document.getElementById("loginRole").value;
  localStorage.setItem("medivault_role", role);

  const routes = {
    patient: "patient.html",
    doctor: "doctor.html",
    receptionist: "receptionist.html",
    admin: "admin.html"
  };
  window.location.href = routes[role];
}

function logout() {
  localStorage.removeItem("medivault_role");
  window.location.href = "index.html";
}

// ==========================================
// 3. DOCTOR CARDS, PROFILES & BOOKING
// ==========================================
function renderDoctors(list) {
  const grid = document.getElementById("doctorGrid");
  if (!grid) return;
  grid.innerHTML = list.map(doc => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:start;">
        <span class="badge badge-teal">${doc.specialty}</span>
        <span style="font-weight:600; color:#f59e0b;">★ ${doc.rating}</span>
      </div>
      <h3 style="margin-top:0.8rem;">${doc.name}</h3>
      <p style="color:var(--text-muted); font-size:0.9rem;">${doc.hospital} • ${doc.exp} Exp.</p>
      <div style="margin-top:1.2rem; padding-top:1rem; border-top:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span style="font-weight:700;">${doc.fee} <small style="font-weight:400; color:var(--text-muted);">/ visit</small></span>
        <div>
          <button class="btn btn-outline" onclick="openProfile(${doc.id})">Profile</button>
          <button class="btn btn-primary" onclick="openBooking('${doc.name}', '${doc.specialty}')">Book Slot</button>
        </div>
      </div>
    </div>
  `).join("");
}

function filterDoctors() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const spec = document.getElementById("specialtyFilter").value;
  const filtered = doctors.filter(d =>
    (spec === "All" || d.specialty === spec) &&
    (d.name.toLowerCase().includes(query) || d.specialty.toLowerCase().includes(query))
  );
  renderDoctors(filtered);
}

function openProfile(id) {
  const doc = doctors.find(d => d.id === id);
  if (!doc) return;
  document.getElementById("profSpec").innerText = doc.specialty;
  document.getElementById("profName").innerText = doc.name;
  document.getElementById("profQual").innerText = doc.qual;
  document.getElementById("profHospital").innerText = doc.hospital;
  document.getElementById("profExp").innerText = doc.exp;
  document.getElementById("profFee").innerText = doc.fee;
  document.getElementById("profBio").innerText = doc.bio;
  document.getElementById("profBookBtn").onclick = () => {
    closeProfileModal();
    openBooking(doc.name, doc.specialty);
  };
  document.getElementById("profileModal").classList.add("open");
}

function closeProfileModal() {
  document.getElementById("profileModal").classList.remove("open");
}

function openBooking(name, spec) {
  document.getElementById("modalDocName").innerText = "Book with " + name;
  document.getElementById("modalDocSpec").innerText = spec;
  if (getCurrentRole() === "patient") {
    document.getElementById("bookPatientName").value = "Arjun Menon";
  }
  document.getElementById("bookingModal").classList.add("open");
}

function closeModal() {
  document.getElementById("bookingModal").classList.remove("open");
}

function confirmBooking(e) {
  e.preventDefault();
  const patient = document.getElementById("bookPatientName").value;
  const date = document.getElementById("bookDate").value;
  const slot = document.getElementById("bookSlot").value;
  alert(`Appointment Confirmed for ${patient} on ${date} at ${slot}!`);
  closeModal();
}

// ==========================================
// 4. DASHBOARD HELPERS
// ==========================================
function switchTab(tabId, btn) {
  document.querySelectorAll(".tab-section").forEach(sec => sec.style.display = "none");
  document.getElementById("tab-" + tabId).style.display = "block";
  document.querySelectorAll(".sidebar-menu button").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function selectPatient(name) {
  document.getElementById("rxPatientName").value = name;
}

function addWalkIn(e) {
  e.preventDefault();
  const name = document.getElementById("walkName").value;
  const doc = document.getElementById("walkDoc").value;
  const time = document.getElementById("walkTime").value;
  const row = `<tr><td>${name}</td><td>${doc}</td><td>${time}</td><td><span class="badge badge-teal">Checked In</span></td></tr>`;
  document.getElementById("receptionTable").insertAdjacentHTML("beforeend", row);
  e.target.reset();
}

// ==========================================
// 5. INITIALIZE
// ==========================================
enforcePageAccess();

document.addEventListener("DOMContentLoaded", () => {
  updateHomeNavbar();
  renderDoctors(doctors);

  const params = new URLSearchParams(window.location.search);
  const targetTab = params.get("tab");
  if (targetTab && document.getElementById("tab-" + targetTab)) {
    const matchingBtn = document.getElementById("btn-" + targetTab);
    if (matchingBtn) switchTab(targetTab, matchingBtn);
  }
});