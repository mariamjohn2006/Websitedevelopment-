const API_BASE = "http://127.0.0.1:8000/api";
let currentUser = JSON.parse(localStorage.getItem("medivault_user")) || null;
let cachedDoctors = [];

// ---------------- INITIALIZATION ----------------
document.addEventListener("DOMContentLoaded", () => {
  setupLoginTabs();
  if (currentUser) {
    renderNavigation();
    routeByRole(currentUser.role);
  } else {
    switchView("view-login");
  }
});

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 3200);
}

function switchView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  if (viewId === "view-discovery") loadDoctors();
  if (viewId === "view-patient") loadPatientDashboard();
  if (viewId === "view-timeline") loadHealthTimeline();
  if (viewId === "view-documents") loadDocuments();
  if (viewId === "view-doctor") loadDoctorDashboard();
  if (viewId === "view-receptionist") loadReceptionistDashboard();
  if (viewId === "view-admin") loadAdminUsers();
}

// ---------------- AUTH & NAVIGATION ----------------
function setupLoginTabs() {
  document.querySelectorAll(".role-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".role-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const selectedRole = tab.dataset.role;
      document.getElementById("login-role").value = selectedRole;

      // Show "New patient?" toggle only on the Patient tab
      const toggleDiv = document.getElementById("patient-register-toggle");
      if (selectedRole === "patient") {
        toggleDiv.classList.remove("hidden");
      } else {
        toggleDiv.classList.add("hidden");
        setAuthMode("login");
      }
    });
  });
}

function toggleAuthMode() {
  const currentMode = document.getElementById("auth-mode").value;
  setAuthMode(currentMode === "login" ? "register" : "login");
}

function setAuthMode(mode) {
  document.getElementById("auth-mode").value = mode;
  const nameGroup = document.getElementById("patient-name-group");
  const nameInput = document.getElementById("login-name");
  const heading = document.getElementById("auth-heading");
  const submitBtn = document.getElementById("auth-submit-btn");
  const promptText = document.getElementById("toggle-prompt");
  const toggleBtn = document.querySelector("#patient-register-toggle button");

  if (mode === "register") {
    nameGroup.classList.remove("hidden");
    nameInput.required = true;
    document.getElementById("login-email").value = "";
    document.getElementById("login-password").value = "";
    heading.textContent = "Patient Registration";
    submitBtn.textContent = "Register & Enter Portal";
    promptText.textContent = "Already have an account?";
    toggleBtn.textContent = "Sign In";
  } else {
    nameGroup.classList.add("hidden");
    nameInput.required = false;
    heading.textContent = "Sign In to MediVault";
    submitBtn.textContent = "Access Portal";
    promptText.textContent = "New patient?";
    toggleBtn.textContent = "Create Patient Account";
  }
}

function fillDemo(role, email) {
  setAuthMode("login");
  document.querySelectorAll(".role-tab").forEach(t => {
    t.classList.toggle("active", t.dataset.role === role);
  });
  document.getElementById("login-role").value = role;
  document.getElementById("login-email").value = email;
  document.getElementById("login-password").value = "123";
  document.getElementById("patient-register-toggle").classList.toggle("hidden", role !== "patient");
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const mode = document.getElementById("auth-mode").value;
  const role = document.getElementById("login-role").value;

  if (mode === "register") {
    const regPayload = {
      name: document.getElementById("login-name").value,
      phone: document.getElementById("login-phone").value,
      email: document.getElementById("login-email").value,
      password: document.getElementById("login-password").value,
      role: "patient"
    };

    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regPayload)
    });

    if (!res.ok) {
      const err = await res.json();
      return showToast(err.detail || "Registration failed");
    }

    currentUser = await res.json();
    localStorage.setItem("medivault_user", JSON.stringify(currentUser));
    renderNavigation();
    routeByRole("patient");
    return showToast(`Account created! Welcome, ${currentUser.name}`);
  }

  // Standard Login
  const payload = {
    role: role,
    email: document.getElementById("login-email").value,
    password: document.getElementById("login-password").value
  };

  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.json();
    return showToast(err.detail || "Login failed");
  }

  currentUser = await res.json();
  localStorage.setItem("medivault_user", JSON.stringify(currentUser));
  renderNavigation();
  routeByRole(currentUser.role);
  showToast(`Welcome back, ${currentUser.name}`);
});

function logout() {
  localStorage.removeItem("medivault_user");
  currentUser = null;
  document.getElementById("nav-links").innerHTML = "";
  document.getElementById("user-session-bar").innerHTML = "";
  switchView("view-login");
}

function renderNavigation() {
  const nav = document.getElementById("nav-links");
  const sessionBar = document.getElementById("user-session-bar");

  const menus = {
    patient: [
      { label: "Dashboard", view: "view-patient" },
      { label: "Find Doctors", view: "view-discovery" },
      { label: "Health Timeline", view: "view-timeline" },
      { label: "Document Vault", view: "view-documents" }
    ],
    doctor: [
      { label: "Clinical Workstation", view: "view-doctor" },
      { label: "Doctor Directory", view: "view-discovery" }
    ],
    receptionist: [
      { label: "Appointment Desk", view: "view-receptionist" },
      { label: "Doctor Directory", view: "view-discovery" }
    ],
    admin: [
      { label: "Admin Console", view: "view-admin" },
      { label: "All Appointments", view: "view-receptionist" }
    ]
  };

  nav.innerHTML = (menus[currentUser.role] || [])
    .map(m => `<button class="nav-btn" onclick="switchView('${m.view}')">${m.label}</button>`)
    .join("");

  sessionBar.innerHTML = `
    <span class="badge">${currentUser.role.toUpperCase()}</span>
    <strong>${currentUser.name}</strong>
    <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
  `;
}

function routeByRole(role) {
  const map = {
    patient: "view-patient",
    doctor: "view-doctor",
    receptionist: "view-receptionist",
    admin: "view-admin"
  };
  switchView(map[role] || "view-discovery");
}

// ---------------- DOCTOR DISCOVERY & BOOKING ----------------
async function loadDoctors() {
  const spec = document.getElementById("filter-specialty").value;
  const loc = document.getElementById("filter-location").value;
  const avail = document.getElementById("filter-availability").value;

  const params = new URLSearchParams();
  if (spec) params.append("specialty", spec);
  if (loc) params.append("location", loc);
  if (avail) params.append("availability", avail);

  const res = await fetch(`${API_BASE}/doctors?${params.toString()}`);
  cachedDoctors = await res.json();

  const grid = document.getElementById("doctors-grid");
  if (!cachedDoctors.length) {
    grid.innerHTML = `<p class="muted">No doctors matched your filter criteria.</p>`;
    return;
  }

  grid.innerHTML = cachedDoctors.map(d => `
    <div class="card">
      <div class="section-header">
        <h3>${d.name}</h3>
        <span class="badge">★ ${d.rating}</span>
      </div>
      <p><strong>${d.specialty}</strong> • ${d.experience_years} yrs exp</p>
      <p class="muted">Location: ${d.location} | Fee: ₹${d.consultation_fee}</p>
      <p class="muted">Available: ${d.availability_days}</p>
      <p class="mt-1" style="font-size:0.88rem">${d.bio}</p>
      <button class="btn btn-primary full-width mt-1" onclick="openDoctorBooking(${d.doctor_id})">
        View Profile & Book Slot
      </button>
    </div>
  `).join("");
}

function openDoctorBooking(doctorId) {
  const doc = cachedDoctors.find(d => d.doctor_id === doctorId);
  if (!doc) return;

  document.getElementById("book-doctor-id").value = doc.doctor_id;
  document.getElementById("book-date").valueAsDate = new Date();
  document.getElementById("selected-doctor-profile").innerHTML = `
    <span class="badge">${doc.specialty}</span>
    <h2 class="mt-1">${doc.name}</h2>
    <p class="muted">${doc.experience_years} Years Experience • Rating ★ ${doc.rating}</p>
    <hr class="divider" />
    <p><strong>Clinic Location:</strong> ${doc.location}</p>
    <p><strong>Consultation Fee:</strong> ₹${doc.consultation_fee}</p>
    <p><strong>Available Days:</strong> ${doc.availability_days}</p>
    <p><strong>Contact:</strong> ${doc.phone} | ${doc.email}</p>
    <p class="mt-1">${doc.bio}</p>
  `;

  const slotGrid = document.getElementById("slot-selector");
  slotGrid.innerHTML = doc.available_slots.map(slot => `
    <button type="button" class="slot-btn" onclick="selectSlot(this, '${slot.trim()}')">${slot.trim()}</button>
  `).join("");

  switchView("view-booking");
}

function selectSlot(btn, slot) {
  document.querySelectorAll(".slot-btn").forEach(b => b.classList.remove("selected"));
  btn.classList.add("selected");
  document.getElementById("book-slot").value = slot;
}

document.getElementById("booking-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || currentUser.role !== "patient") {
    return showToast("Please log in as a Patient to book appointments.");
  }

  const slot = document.getElementById("book-slot").value;
  if (!slot) return showToast("Please select a time slot.");

  const payload = {
    patient_id: currentUser.id,
    doctor_id: parseInt(document.getElementById("book-doctor-id").value),
    appointment_date: document.getElementById("book-date").value,
    time_slot: slot,
    reason: document.getElementById("book-reason").value
  };

  const res = await fetch(`${API_BASE}/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.json();
    return showToast(err.detail || "Booking failed");
  }

  showToast("Appointment booked successfully!");
  document.getElementById("booking-form").reset();
  switchView("view-patient");
});

// ---------------- PATIENT DASHBOARD ----------------
async function loadPatientDashboard() {
  const [apptRes, rxRes, docRes] = await Promise.all([
    fetch(`${API_BASE}/appointments?patient_id=${currentUser.id}`),
    fetch(`${API_BASE}/prescriptions?patient_id=${currentUser.id}`),
    fetch(`${API_BASE}/documents?patient_id=${currentUser.id}`)
  ]);

  const appts = await apptRes.json();
  const rxs = await rxRes.json();
  const docs = await docRes.json();

  document.getElementById("patient-stats").innerHTML = `
    <div class="stat-card"><h4>Total Visits</h4><div class="num">${appts.length}</div></div>
    <div class="stat-card"><h4>Prescriptions</h4><div class="num">${rxs.length}</div></div>
    <div class="stat-card"><h4>Vault Documents</h4><div class="num">${docs.length}</div></div>
  `;

  document.getElementById("patient-appointments-list").innerHTML = appts.length
    ? appts.map(a => `
        <div class="item-box">
          <div class="section-header">
            <strong>${a.doctor_name}</strong>
            <span class="badge ${a.status}">${a.status}</span>
          </div>
          <p class="muted">${a.appointment_date} at ${a.time_slot}</p>
          <p>Reason: ${a.reason}</p>
          ${a.consultation_notes ? `<p class="muted mt-1">Notes: ${a.consultation_notes}</p>` : ""}
        </div>
      `).join("")
    : `<p class="muted">No appointments found.</p>`;

  document.getElementById("patient-prescriptions-list").innerHTML = rxs.length
    ? rxs.map(r => `
        <div class="item-box">
          <strong>${r.medicine_name} (${r.dosage})</strong>
          <p class="muted">Diagnosis: ${r.diagnosis} • By ${r.doctor_name}</p>
          <p>Duration: ${r.duration} — ${r.instructions}</p>
        </div>
      `).join("")
    : `<p class="muted">No prescriptions issued yet.</p>`;
}

// ---------------- HEALTH TIMELINE ----------------
async function loadHealthTimeline() {
  const res = await fetch(`${API_BASE}/timeline/${currentUser.id}`);
  const items = await res.json();

  document.getElementById("timeline-container").innerHTML = items.length
    ? items.map(item => `
        <div class="timeline-item">
          <span class="badge">${item.type}</span>
          <small class="muted" style="margin-left:0.5rem">${item.date}</small>
          <h4 class="mt-1">${item.title}</h4>
          <p>${item.details}</p>
          ${item.doc_id ? `<button class="btn btn-outline btn-sm mt-1" onclick="previewDocument(${item.doc_id}, '${item.title}')">View File</button>` : ""}
        </div>
      `).join("")
    : `<p class="muted">Your health timeline is currently empty.</p>`;
}

// ---------------- DOCUMENTS VAULT ----------------
document.getElementById("document-upload-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append("patient_id", currentUser.id);
  formData.append("title", document.getElementById("doc-title").value);
  formData.append("doc_type", document.getElementById("doc-type").value);
  formData.append("file", document.getElementById("doc-file").files[0]);

  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: "POST",
    body: formData
  });

  if (!res.ok) {
    const err = await res.json();
    return showToast(err.detail || "Upload failed");
  }

  showToast("Medical record uploaded!");
  document.getElementById("document-upload-form").reset();
  loadDocuments();
});

async function loadDocuments() {
  const type = document.getElementById("doc-filter-type").value;
  const dateVal = document.getElementById("doc-filter-date").value;

  const params = new URLSearchParams({ patient_id: currentUser.id });
  if (type) params.append("doc_type", type);
  if (dateVal) params.append("date_filter", dateVal);

  const res = await fetch(`${API_BASE}/documents?${params.toString()}`);
  const docs = await res.json();

  document.getElementById("documents-list").innerHTML = docs.length
    ? docs.map(d => `
        <div class="item-box">
          <div class="section-header">
            <strong>${d.title}</strong>
            <span class="badge">${d.doc_type}</span>
          </div>
          <p class="muted">Uploaded: ${d.uploaded_at}</p>
          <div class="mt-1">
            <button class="btn btn-outline btn-sm" onclick="previewDocument(${d.id}, '${d.title}')">View</button>
            <a class="btn btn-primary btn-sm" href="${API_BASE}/documents/download/${d.id}" download>Download</a>
          </div>
        </div>
      `).join("")
    : `<p class="muted">No documents found for selected filters.</p>`;
}

function resetDocFilters() {
  document.getElementById("doc-filter-type").value = "";
  document.getElementById("doc-filter-date").value = "";
  loadDocuments();
}

function previewDocument(docId, title) {
  document.getElementById("modal-doc-title").textContent = title;
  document.getElementById("modal-doc-body").innerHTML = `
    <iframe src="${API_BASE}/documents/download/${docId}" style="width:100%; height:420px; border:1px solid #cbd5e1;"></iframe>
  `;
  document.getElementById("doc-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("doc-modal").classList.add("hidden");
}

// ---------------- DOCTOR DASHBOARD ----------------
async function loadDoctorDashboard() {
  const res = await fetch(`${API_BASE}/appointments?doctor_id=${currentUser.id}`);
  const appts = await res.json();

  document.getElementById("doctor-appointments-list").innerHTML = appts.length
    ? appts.map(a => `
        <div class="item-box">
          <div class="section-header">
            <strong>${a.patient_name}</strong>
            <span class="badge ${a.status}">${a.status}</span>
          </div>
          <p class="muted">${a.appointment_date} • ${a.time_slot}</p>
          <p>Reason: ${a.reason}</p>
          <button class="btn btn-outline btn-sm mt-1" onclick="inspectPatientHistory(${a.patient_id}, ${a.id})">
            Load Patient History & Consult
          </button>
        </div>
      `).join("")
    : `<p class="muted">No appointments assigned yet.</p>`;

  const select = document.getElementById("rx-appointment-select");
  select.innerHTML = appts.map(a => `
    <option value="${a.id}" data-patient="${a.patient_id}">
      #${a.id} — ${a.patient_name} (${a.appointment_date})
    </option>
  `).join("");

  if (appts.length) {
    inspectPatientHistory(appts[0].patient_id, appts[0].id);
  }
}

async function inspectPatientHistory(patientId, appointmentId) {
  document.getElementById("rx-appointment-select").value = appointmentId;
  const res = await fetch(`${API_BASE}/timeline/${patientId}`);
  const timeline = await res.json();

  document.getElementById("doctor-patient-history").innerHTML = timeline.length
    ? timeline.map(t => `
        <div class="item-box">
          <span class="badge">${t.type}</span> <small class="muted">${t.date}</small>
          <p><strong>${t.title}</strong></p>
          <p class="muted">${t.details}</p>
        </div>
      `).join("")
    : `<p class="muted">No prior records for this patient.</p>`;
}

document.getElementById("doctor-rx-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const select = document.getElementById("rx-appointment-select");
  const apptId = parseInt(select.value);
  const patientId = parseInt(select.options[select.selectedIndex].dataset.patient);

  // 1. Update consultation notes
  await fetch(`${API_BASE}/appointments/${apptId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: "Completed",
      consultation_notes: document.getElementById("rx-notes").value
    })
  });

  // 2. Issue prescription
  await fetch(`${API_BASE}/prescriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      appointment_id: apptId,
      patient_id: patientId,
      doctor_id: currentUser.id,
      diagnosis: document.getElementById("rx-diagnosis").value,
      medicine_name: document.getElementById("rx-medicine").value,
      dosage: document.getElementById("rx-dosage").value,
      duration: document.getElementById("rx-duration").value,
      instructions: document.getElementById("rx-instructions").value
    })
  });

  showToast("Consultation notes saved & prescription issued!");
  document.getElementById("doctor-rx-form").reset();
  loadDoctorDashboard();
});

// ---------------- RECEPTIONIST DASHBOARD ----------------
async function loadReceptionistDashboard() {
  const res = await fetch(`${API_BASE}/appointments`);
  const appts = await res.json();

  document.getElementById("reception-table-body").innerHTML = appts.map(a => `
    <tr>
      <td>#${a.id}</td>
      <td>${a.patient_name}</td>
      <td>${a.doctor_name}</td>
      <td><input type="date" id="rec-date-${a.id}" value="${a.appointment_date}" /></td>
      <td>
        <select id="rec-slot-${a.id}">
          <option selected>${a.time_slot}</option>
          <option>09:30 AM</option>
          <option>11:00 AM</option>
          <option>02:30 PM</option>
          <option>04:30 PM</option>
        </select>
      </td>
      <td><span class="badge ${a.status}">${a.status}</span></td>
      <td>
        <button class="btn btn-primary btn-sm" onclick="rescheduleAppt(${a.id})">Reschedule</button>
        <button class="btn btn-danger" onclick="cancelAppt(${a.id})">Cancel</button>
      </td>
    </tr>
  `).join("");
}

async function rescheduleAppt(id) {
  const newDate = document.getElementById(`rec-date-${id}`).value;
  const newSlot = document.getElementById(`rec-slot-${id}`).value;

  await fetch(`${API_BASE}/appointments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appointment_date: newDate, time_slot: newSlot, status: "Rescheduled" })
  });
  showToast(`Appointment #${id} rescheduled`);
  loadReceptionistDashboard();
}

async function cancelAppt(id) {
  await fetch(`${API_BASE}/appointments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Cancelled" })
  });
  showToast(`Appointment #${id} cancelled`);
  loadReceptionistDashboard();
}

// ---------------- ADMIN DASHBOARD ----------------
function toggleDoctorAdminFields() {
  const role = document.getElementById("admin-role").value;
  document.getElementById("admin-doctor-extra").style.display = role === "doctor" ? "block" : "none";
}

document.getElementById("admin-create-user-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    role: document.getElementById("admin-role").value,
    name: document.getElementById("admin-name").value,
    email: document.getElementById("admin-email").value,
    password: document.getElementById("admin-password").value,
    phone: document.getElementById("admin-phone").value,
    specialty: document.getElementById("admin-specialty").value,
    location: document.getElementById("admin-location").value,
    experience_years: parseInt(document.getElementById("admin-exp").value),
    consultation_fee: parseFloat(document.getElementById("admin-fee").value)
  };

  const res = await fetch(`${API_BASE}/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.json();
    return showToast(err.detail || "Failed to create user");
  }

  showToast("User account created!");
  document.getElementById("admin-create-user-form").reset();
  loadAdminUsers();
});

async function loadAdminUsers() {
  const role = document.getElementById("admin-filter-role").value;
  const url = role ? `${API_BASE}/admin/users?role=${role}` : `${API_BASE}/admin/users`;
  const res = await fetch(url);
  const users = await res.json();

  document.getElementById("admin-users-body").innerHTML = users.map(u => `
    <tr>
      <td><strong>${u.name}</strong></td>
      <td><span class="badge">${u.role}</span></td>
      <td>${u.role === "doctor" ? u.specialty : u.email}</td>
      <td><button class="btn btn-danger" onclick="deleteUser(${u.id})">Remove</button></td>
    </tr>
  `).join("");
}

async function deleteUser(id) {
  await fetch(`${API_BASE}/admin/users/${id}`, { method: "DELETE" });
  showToast("User removed");
  loadAdminUsers();
}