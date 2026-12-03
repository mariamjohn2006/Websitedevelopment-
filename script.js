function login(event) {
  if (event) event.preventDefault();

  const email = document.getElementById("login-email")?.value.trim() || "";
  const password = document.getElementById("login-password")?.value.trim() || "";
  const role = (document.getElementById("login-role")?.value || "").toLowerCase();

  if (!email || !password || !role) {
    alert("Please fill all fields");
    return;
  }

  const routes = {
    admin: "admin.html",
    doctor: "doctor.html",
    patient: "patient.html",
    receptionist: "receptionist.html"
  };

  if (routes[role]) {
    window.location.href = routes[role];
  }
}

function showRegister() {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  if (loginForm && registerForm) {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    return;
  }
  window.location.href = "register.html";
}

document.getElementById("login-form")?.addEventListener("submit", login);
document.getElementById("show-register")?.addEventListener("click", showRegister);





