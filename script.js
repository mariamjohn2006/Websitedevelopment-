const dashboards = {
    admin: "dashboard.html",
    doctor: "doctor.html",
    patient: "patient.html",
    receptionist: "receptionist.html"
};

// LOGIN FUNCTION
function loginUser() {

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const role = document.getElementById("userRole").value;

    if (!email || !password || !role) {
        alert("Please fill all fields!");
        return false;
    }

    if (!dashboards[role]) {
        alert("Please select a valid role!");
        return false;
    }

    // Store current login session
    sessionStorage.setItem("userRole", role);
    sessionStorage.setItem("userEmail", email);

    // Open selected dashboard
    window.location.href = dashboards[role];

    return false;
}


// REGISTRATION FUNCTION
function registerUser() {

    const name = document.getElementById("fullName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const role = document.getElementById("userRole").value;

    if (!name || !email || !password || !role) {
        alert("Please fill all fields!");
        return false;
    }

    if (!dashboards[role]) {
        alert("Please select a valid role!");
        return false;
    }

    // Admin registration is restricted
    if (role === "admin") {
        alert("Admin registration requires authorization.");
        return false;
    }

    alert("Registration successful! Please login.");

    window.location.href = "login.html";

    return false;
}


// CHECK DASHBOARD ACCESS
function checkDashboardAccess() {

    const role = sessionStorage.getItem("userRole");

    const page = window.location.pathname.split("/").pop();

    const requiredRoles = {
        "dashboard.html": "admin",
        "doctor.html": "doctor",
        "patient.html": "patient",
        "receptionist.html": "receptionist"
    };

    if (requiredRoles[page]) {

        if (role !== requiredRoles[page]) {
            alert("Access denied! Please login with the correct role.");
            window.location.href = "login.html";
        }
    }
}


// LOGOUT FUNCTION
function logout() {

    sessionStorage.clear();

    window.location.href = "login.html";
}


// RECEPTIONIST - PATIENT REGISTRATION
function registerPatient(event) {

    event.preventDefault();

    alert("Patient registered successfully!");

    event.target.reset();
}


// Check access whenever a dashboard opens
checkDashboardAccess();

function addDoctor(event) {
    event.preventDefault();

    const name = document.getElementById("doctorName").value;
    const email = document.getElementById("doctorEmail").value;
    const specialization = document.getElementById("doctorSpecialization").value;
    const phone = document.getElementById("doctorPhone").value;

    const list = document.getElementById("newDoctorList");

    const item = document.createElement("li");
    item.textContent = name + " - " + specialization +
        " - " + email + " - " + phone;

    list.appendChild(item);

    event.target.reset();

    alert("Doctor added successfully!");
}












