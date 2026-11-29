let request_id = null;
let student_id = null;
let term_id = null;
let submitted_at = null;
let purpose = "";
let course_code = null; 
let previous_request_id = null;

//allows login frontend to connect to backend
const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email-input").value;
    const password = document.getElementById("password-input").value;

    try {
        const response = await fetch("http://127.0.0.1:5000/login", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Login failed.");
            return;
        }

        console.log(result);

        //checks if user needs to complete 2fa
        if (result.requires_2fa) {
            document.getElementById("two-factor-section").style.display = "block";
            loginForm.style.display = "none";
            return;
        }

        alert(result.message);

        //routes user to correct dashboard after login
        if (result.user.role === "student" || result.user.role === "staff") {
            window.location.href = "dashboard.html";
        }
        else if (result.user.role === "technician"){
            window.location.href = "admin_dashboard.html";
        }
        else { 
            alert("Your account doesn't have a valid dashboard assigned.");
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("Could not connect to the login server.");
    }
});


//verifies the users ga code
document.getElementById("verify-2fa-button").addEventListener("click", async function () {

    const code = document.getElementById("authenticator-code").value;

    if (!/^\d{6}$/.test(code)) {
        alert("Please enter a valid six-digit code.");
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:5000/verify-2fa", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ code: code })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Verification failed.");
            return;
        }

        console.log(result);
        alert(result.message);

        //routes user to the correct dashboard
        if (result.user.role === "student" || result.user.role === "staff") {
            window.location.href = "dashboard.html";
        }
        else if (result.user.role === "technician") {
            window.location.href = "admin_dashboard.html";
        }
        else {
            alert("Your account doesn't have a valid dashboard assigned.");
        }

    } catch (error) {
        console.error("2FA verification error:", error);
        alert("Could not connect to the login server.");
    }
<<<<<<< HEAD
});
=======
});
>>>>>>> 33c942ee570dcf08e35a8fecd428538eeab1fe62
