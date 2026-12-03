const STORAGE_KEY = "medivault_doctors";

const defaultDoctors = [
  { name: "Dr. Arjun Mehta", specialty: "General Medicine", phone: "9847011223" },
  { name: "Dr. Priya Varma", specialty: "Pediatrics", phone: "9847044556" },
  { name: "Dr. Rahul Krishnan", specialty: "Cardiology", phone: "9847077889" }
];

function getDoctors() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : defaultDoctors;
}

function renderDoctors() {
  const tbody = document.getElementById("doctors-list");
  if (!tbody) return;

  const search = (document.getElementById("search-doctor")?.value || "").toLowerCase().trim();
  const specialty = (document.getElementById("filter-specialty")?.value || "").toLowerCase().trim();

  const filtered = getDoctors().filter(doc => {
    const matchNameOrPhone =
      doc.name.toLowerCase().includes(search) ||
      doc.phone.toLowerCase().includes(search);
    const matchSpecialty =
      !specialty || specialty === "all" || doc.specialty.toLowerCase().includes(specialty);
    return matchNameOrPhone && matchSpecialty;
  });

  tbody.innerHTML = filtered.length
    ? filtered.map(doc => `<tr><td>${doc.name}</td><td>${doc.specialty}</td><td>${doc.phone}</td></tr>`).join("")
    : `<tr><td colspan="3">No matching doctors found</td></tr>`;
}

document.getElementById("doctor-form")?.addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("doc-name").value.trim();
  const specialty = document.getElementById("doc-specialty").value.trim();
  const phone = document.getElementById("doc-phone").value.trim();
  if (!name || !specialty || !phone) return;

  const doctors = getDoctors();
  doctors.push({ name, specialty, phone });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(doctors));
  this.reset();
  renderDoctors();
});

document.getElementById("search-doctor")?.addEventListener("input", renderDoctors);
document.getElementById("filter-specialty")?.addEventListener("change", renderDoctors);
document.getElementById("filter-specialty")?.addEventListener("input", renderDoctors);

renderDoctors();

