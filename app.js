// Get the login form
const loginForm = document.getElementById("loginForm");

if(loginForm){

    loginForm.addEventListener("submit", function(event) {event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();


    if (username === "") {
        alert("PLEASE ENTER YOUR USERNAME.");
        return;
    }
    

    if (password === "") {
        alert("PLEASE ENTER YOUR PASSWORD.");
        return;
    }

    sessionStorage.setItem("username",username)
    

    alert("Successfully logged in!");

    
    window.location.href = "dashboard.html";

});
}

