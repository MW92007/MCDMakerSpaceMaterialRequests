let request_id = null;
let student_id = null;
let term_id = null;
let submitted_at = null;
let purpose = "";
let course_code = null; 
let previous_request_id = null;

//added to test connectivity for eventual auth
const loginForm = document.querySelector("form");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("http://127.0.0.1:5000/login", {
           method: "POST",
           
           headers: {
            "Content-Type": "application/json"
           },

           body: JSON.stringify({
            username: username,
            password: password
           })
        });

        const result = await response.json();

        console.log(result);
        alert(result.message);
    }

    catch (error) {
        console.error("Login error:", error);
        alert("cCould not connect to the login server")
    }
})