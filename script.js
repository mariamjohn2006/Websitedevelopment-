console.log("welcome to MediVault");
function loginUser() {
    let email = document.getElementById("loginEmail").value;
    let password = document.getElementById("loginPassword").value;

    if (email && password) {
        alert("Login form submitted successfully!");
    }

    return false;
}

function registerUser() {
    let name = document.getElementById("fullName").value;
    let email = document.getElementById("registerEmail").value;
    let age = document.getElementById("age").value;
    let gender = document.getElementById("gender").value;
    let password = document.getElementById("registerPassword").value;

    if (name && email && age && gender && password) {
        alert("Registration form submitted successfully!");
    }

    return false;
}
/* Show Add Doctor Form */

function showDoctorForm() {
    document.getElementById("doctorForm").hidden = false;
}

/* Add New Doctor */

function addDoctor(event) {
    event.preventDefault();

    let name = document.getElementById("doctorName").value;
    let speciality = document.getElementById("speciality").value;
    let email = document.getElementById("doctorEmail").value;

    let card = document.createElement("div");
    card.className = "record-card";

    let heading = document.createElement("h3");
    heading.textContent = name;

    let specialization = document.createElement("p");
    specialization.textContent = speciality;

    let emailDetails = document.createElement("p");
    emailDetails.textContent = "Email: " + email;

    card.append(heading, specialization, emailDetails);

    document.getElementById("doctorList").appendChild(card);

    document.getElementById("doctorForm").reset();
    document.getElementById("doctorForm").hidden = true;

    alert("Doctor added successfully!");
}









