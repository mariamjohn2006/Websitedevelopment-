document.addEventListener("DOMContentLoaded", function() {

    
    const logoutButton = document.getElementById("logoutBtn");

    
    if (logoutButton) {

        
        logoutButton.addEventListener("click", function() {

         
            sessionStorage.clear();

           
            window.location.href = "index.html";

        });
    }

  
    const username = sessionStorage.getItem("username");

   
    const userNameElement = document.getElementById("userName");

    if (username && userNameElement) {
        userNameElement.textContent = username;
    }

});

