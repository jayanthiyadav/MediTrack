
const API_URL = "https://meditrack-jjdb.onrender.com/api/auth";

// REGISTER
async function registerUser(event) {
    event.preventDefault();

    const full_name = document.getElementById("full_name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                full_name,
                email,
                password,
                role
            })
        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            window.location.href = "login.html";
        }
    } catch (error) {
        alert("Cannot connect to MediTrack backend.");
        console.error(error);
    }
}

// LOGIN
async function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            localStorage.setItem("meditrack_token", data.token);
            localStorage.setItem("meditrack_user", JSON.stringify(data.user));

            window.location.href = "dashboard.html";
        }
    } catch (error) {
        alert("Cannot connect to MediTrack backend.");
        console.error(error);
    }
}
