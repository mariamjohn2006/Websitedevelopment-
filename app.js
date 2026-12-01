const STORAGE_KEY = "medivault_state_v1";

// Initial Seed Data matching MediVault Syllabus
const defaultState = {
  doctors: [
    { id: 1, name: "Dr. Amina Nair", specialty: "Cardiology", location: "Kochi", exp: 12, fee: "₹600", rating: 4.9 },
    { id: 2, name: "Dr. Rohan Menon", specialty: "Dermatology", location: "Ernakulam", exp: 8, fee: "₹500", rating: 4.7 },
    { id: 3, name: "Dr. Priya Varma", specialty: "General Medicine", location: "Kochi", exp: 15, fee: "₹450", rating: 4.8 }
  ],
  appointments: [
    { id: 101, patient: "Rahul Sharma", doctorId: 1, doctorName: "Dr. Amina Nair", specialty: "Cardiology", date: "2026-12-03", slot: "11:00 AM", reason: "Routine ECG & BP check", status: "CONFIRMED" },
    { id: 102, patient: "Rahul Sharma", doctorId: 3, doctorName: "Dr. Priya Varma", specialty: "General Medicine", date: "2026-11-18", slot: "09:30 AM", reason: "Seasonal fever", status: "COMPLETED" }
  ],
  prescriptions: [
    { id: 201, appointmentId: 102, patient: "Rahul Sharma", doctorName: "Dr. Priya Varma", date: "2026-11-18", medicine: "Paracetamol 650mg", dosage: "1 tablet SOS", duration: "3 days", notes: "Stay hydrated and rest." }
  ],
  documents: [
    { id: 301, title: "Lipid Profile Lab Report", category: "Lab Report", date: "2026-11-15", fileName: "lipid_profile_nov2026.pdf", fileUrl: "#" }
  ]
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);
let currentRole = "patient";

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetDemoData() {
  state = structuredClone(defaultState);
  saveState();
  renderAll();
  alert("Demo data restored!");
}

// Role-to-Tab Mapping (Enforces Role-Specific Dashboards)
const roleTabs = {
  patient: [
    { id: "tab-discovery", label: "Doctor Discovery" },
    { id: "tab-patient-dash", label: "Patient Dashboard" },
    { id: "tab-timeline", label: "Health Timeline" },
    { id: "tab-vault", label: "Document Vault" }
  ],
  doctor: [
    { id: "tab-doctor-dash", label: "Doctor Dashboard" },
    { id: "tab-timeline", label: "Patient Timeline" },
    { id: "tab-vault", label: "Patient Vault" }
  ],
  receptionist: [
    { id: "tab-reception-dash", label: "Receptionist Desk" },
    { id: "tab-discovery", label: "Book for Patient" }
  ],
  admin: [
    { id: "tab-admin-dash", label: "Admin Dashboard" },
    { id: "tab-reception-dash", label: "All Appointments" }
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("roleSelect").addEventListener("change", (e) => {
    currentRole = e.target.value;
    setupRoleNavigation();
  });
  setupRoleNavigation();
  renderAll();
});

function setupRoleNavigation() {
  const tabs = roleTabs[currentRole];
  const nav = document.getElementById("navTabs");
  nav.innerHTML = tabs.map((t, i) =>
    `<button class="tab-btn ${i === 0 ? "active" : ""}" onclick="switchTab('${t.id}', this)">${t.label}</button>`
  ).join("");
  switchTab(tabs[0].id);
}

function switchTab(tabId, btnElement) {
  document.querySelectorAll(".tab-content").forEach(sec => sec.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");

  if (btnElement) {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btnElement.classList.add("active");
  }
  renderAll();
}

function renderAll() {
  renderDoctors();
  renderPatientDashboard();
  renderTimeline();
  renderVault();
  renderDoctorDashboard();
  renderReceptionistTable();
  renderAdminDashboard();
}

// 1. DOCTOR DISCOVERY & BOOKING
function renderDoctors() {
  const spec = document.getElementById("searchSpecialty").value.toLowerCase();
  const loc = document.getElementById("searchLocation").value.toLowerCase();

  const filtered = state.doctors.filter(d =>
    d.specialty.toLowerCase().includes(spec) && d.location.toLowerCase().includes(loc)
  );

  document.getElementById("doctorGrid").innerHTML = filtered.map(d => `
    <div class="card">
      <div class="card-header">
        <strong>${d.name}</strong>
        <span class="badge">⭐ ${d.rating}</span>
      </div>
      <p class="muted">${d.specialty} • ${d.exp} yrs exp</p>
      <p>📍 ${d.location} | Consultation: <strong>${d.fee}</strong></p>
      <button class="btn-primary" onclick="openBooking(${d.id})">Book Appointment</button>
    </div>
  `).join("") || `<p class="muted">No doctors match your search filters.</p>`;
}

function openBooking(docId) {
  const doc = state.doctors.find(d => d.id === docId);
  document.getElementById("bookDocId").value = doc.id;
  document.getElementById("bookDocName").innerText = doc.name;
  document.getElementById("bookDocMeta").innerText = `${doc.specialty} • ${doc.location} • Fee: ${doc.fee}`;
  document.getElementById("bookingModal").classList.remove("hidden");
}

function closeBooking() {
  document.getElementById("bookingModal").classList.add("hidden");
}

document.getElementById("bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const doc = state.doctors.find(d => d.id === Number(document.getElementById("bookDocId").value));
  state.appointments.unshift({
    id: Math.floor(100 + Math.random() * 900),
    patient: "Rahul Sharma",
    doctorId: doc.id,
    doctorName: doc.name,
    specialty: doc.specialty,
    date: document.getElementById("bookDate").value,
    slot: document.getElementById("bookSlot").value,
    reason: document.getElementById("bookReason").value,
    status: "CONFIRMED"
  });
  saveState();
  e.target.reset();
  closeBooking();
  renderAll();
  alert("Appointment confirmed!");
});

// 2. PATIENT DASHBOARD
function renderPatientDashboard() {
  const upcoming = state.appointments.filter(a => a.status === "CONFIRMED");
  document.getElementById("patientStats").innerHTML = `
    <div class="card"><h4>Upcoming Visits</h4><h2>${upcoming.length}</h2></div>
    <div class="card"><h4>Prescriptions</h4><h2>${state.prescriptions.length}</h2></div>
    <div class="card"><h4>Vault Reports</h4><h2>${state.documents.length}</h2></div>
  `;

  document.getElementById("patientUpcomingList").innerHTML = upcoming.map(a => `
    <div class="list-row">
      <div><strong>${a.doctorName}</strong> (${a.specialty})<br><span class="muted">${a.date} at ${a.slot}</span></div>
      <span class="badge ${a.status}">${a.status}</span>
    </div>
  `).join("") || `<p class="muted">No upcoming appointments.</p>`;

  document.getElementById("patientRecentRx").innerHTML = state.prescriptions.map(rx => `
    <div class="list-row">
      <div><strong>${rx.medicine}</strong> (${rx.dosage})<br><span class="muted">${rx.doctorName} • ${rx.date}</span></div>
    </div>
  `).join("") || `<p class="muted">No prescriptions recorded.</p>`;
}
// 3. CHRONOLOGICAL HEALTH TIMELINE
function renderTimeline() {
  const filter = document.getElementById("timelineFilter").value;
  let items = [
    ...state.appointments.map(a => ({
      type: "VISIT", date: a.date, title: `Consultation with ${a.doctorName} (${a.specialty})`,
      detail: `Slot: ${a.slot} • Reason: ${a.reason} • Status: ${a.status}`
    })),
    ...state.prescriptions.map(p => ({
      type: "PRESCRIPTION", date: p.date, title: `Prescription: ${p.medicine}`,
      detail: `${p.dosage} for ${p.duration} — ${p.notes} (${p.doctorName})`
    })),
    ...state.documents.map(d => ({
      type: "DOCUMENT", date: d.date, title: `Vault Document: ${d.title}`,
      detail: `Category: ${d.category} • File: ${d.fileName}`, url: d.fileUrl
    }))
  ];

  if (filter !== "ALL") items = items.filter(i => i.type === filter);
  items.sort((a, b) => b.date.localeCompare(a.date));

  document.getElementById("timelineContainer").innerHTML = items.map(item => `
    <div class="timeline-item">
      <div class="card-header">
        <span class="badge">${item.type}</span>
        <span class="muted">${item.date}</span>
      </div>
      <h4>${item.title}</h4>
      <p class="muted">${item.detail}</p>
      ${item.url && item.url !== "#" ? `<a href="${item.url}" target="_blank">Open Attached Report</a>` : ""}
    </div>
  `).join("") || `<p class="muted">No records in timeline.</p>`;
}

// 4. DOCUMENT VAULT (With File Type & Size Validation)
document.getElementById("vaultUploadForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fileInput = document.getElementById("docFile");
  const file = fileInput.files[0];
  if (!file) return;

  const allowedTypes = ["application/pdf", "image/png", "image/jpeg"];
  if (!allowedTypes.includes(file.type)) {
    alert("Invalid file type! Please upload PDF, PNG, or JPG.");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    alert("File exceeds 5MB limit!");
    return;
  }

  const fileUrl = URL.createObjectURL(file);
  state.documents.unshift({
    id: Date.now(),
    title: document.getElementById("docTitle").value,
    category: document.getElementById("docCategory").value,
    date: new Date().toISOString().split("T")[0],
    fileName: file.name,
    fileUrl
  });

  saveState();
  e.target.reset();
  renderAll();
  alert("Medical report saved to MediVault!");
});

function renderVault() {
  const cat = document.getElementById("vaultCategoryFilter").value;
  const docs = cat === "ALL" ? state.documents : state.documents.filter(d => d.category === cat);

  document.getElementById("vaultList").innerHTML = docs.map(d => `
    <div class="list-row">
      <div>
        <strong>${d.title}</strong> <span class="badge">${d.category}</span><br>
        <span class="muted">${d.fileName} • Uploaded ${d.date}</span>
      </div>
      ${d.fileUrl !== "#" ? `<a class="btn-sm btn-success" href="${d.fileUrl}" target="_blank">View</a>` : `<span class="muted">Sample PDF</span>`}
    </div>
  `).join("") || `<p class="muted">No documents found.</p>`;
}
// 5. DOCTOR CONSOLE & PRESCRIPTION CREATION
function renderDoctorDashboard() {
  const docAppts = state.appointments.filter(a => a.doctorId === 1); // Logged in as Dr. Amina Nair
  document.getElementById("doctorApptList").innerHTML = docAppts.map(a => `
    <div class="list-row">
      <div>
        <strong>#${a.id} — ${a.patient}</strong><br>
        <span class="muted">${a.date} @ ${a.slot} • ${a.reason}</span>
      </div>
      <span class="badge ${a.status}">${a.status}</span>
    </div>
  `).join("");

  document.getElementById("rxApptSelect").innerHTML = docAppts.map(a =>
    `<option value="${a.id}">#${a.id} - ${a.patient} (${a.date})</option>`
  ).join("");
}

document.getElementById("rxForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const apptId = Number(document.getElementById("rxApptSelect").value);
  const appt = state.appointments.find(a => a.id === apptId);
  if (!appt) return;

  state.prescriptions.unshift({
    id: Date.now(),
    appointmentId: apptId,
    patient: appt.patient,
    doctorName: appt.doctorName,
    date: new Date().toISOString().split("T")[0],
    medicine: document.getElementById("rxMedicine").value,
    dosage: document.getElementById("rxDosage").value,
    duration: document.getElementById("rxDuration").value,
    notes: document.getElementById("rxNotes").value
  });

  appt.status = "COMPLETED";
  saveState();
  e.target.reset();
  renderAll();
  alert("Prescription issued & added to Patient Health Timeline!");
});

// 6. RECEPTIONIST DESK
function renderReceptionistTable() {
  document.getElementById("receptionTableBody").innerHTML = state.appointments.map(a => `
    <tr>
      <td>#${a.id}</td>
      <td>${a.patient}</td>
      <td>${a.doctorName}</td>
      <td>${a.date} (${a.slot})</td>
      <td>${a.reason}</td>
      <td><span class="badge ${a.status}">${a.status}</span></td>
      <td>
        ${a.status === "CONFIRMED" ? `<button class="btn-sm btn-danger" onclick="updateApptStatus(${a.id}, 'CANCELLED')">Cancel</button>` : "-"}
      </td>
    </tr>
  `).join("");
}

function updateApptStatus(id, status) {
  const appt = state.appointments.find(a => a.id === id);
  if (appt) {
    appt.status = status;
    saveState();
    renderAll();
  }
}
// 7. ADMIN DASHBOARD
document.getElementById("addDoctorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.doctors.push({
    id: Date.now(),
    name: document.getElementById("newDocName").value,
    specialty: document.getElementById("newDocSpec").value,
    location: document.getElementById("newDocLoc").value,
    exp: Number(document.getElementById("newDocExp").value),
    fee: "₹500",
    rating: 4.8
  });
  saveState();
  e.target.reset();
  renderAll();
  alert("New doctor added to directory!");
});

function renderAdminDashboard() {
  document.getElementById("adminSummary").innerHTML = `
    <p><strong>Registered Doctors:</strong> ${state.doctors.length}</p>
    <p><strong>Total Appointments Logged:</strong> ${state.appointments.length}</p>
    <p><strong>Prescriptions Issued:</strong> ${state.prescriptions.length}</p>
    <p><strong>Vault Files Stored:</strong> ${state.documents.length}</p>
    <hr />
    ${state.doctors.map(d => `<div class="list-row"><span>${d.name} (${d.specialty})</span><span class="muted">${d.location}</span></div>`).join("")}
  `;
}