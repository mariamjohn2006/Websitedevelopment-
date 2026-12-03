// MediVault Common Navigation Bar

const navbar = document.getElementById("navbar");

if (navbar) {
    navbar.innerHTML = `
        <header class="main-header">

            <div class="brand">
                <span class="brand-icon">✚</span>
                <span>MediVault</span>
            </div>

            <nav class="top-navigation">
                <a href="home.html">Home</a>
                <a href="about.html">About</a>
                <a href="index.html">Login</a>
                <a href="register.html">Register</a>
                <a href="dashboard.html">Dashboard</a>
                <a href="admin.html">Admin</a>
                <a href="doctor.html">Doctor</a>
                <a href="patient.html">Patient</a>
                <a href="receptionist.html">Receptionist</a>
                <a href="health_timeline.html">Health Timeline</a>
                <a href="prescription.html">Prescriptions</a>
                <a href="reports.html">Reports</a>
            </nav>

        </header>
    `;
}



