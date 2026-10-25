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
        alert(result.message);

    } catch (error) {
        console.error("Login error:", error);
        alert("Could not connect to the login server.");
    }
});
