
const token = localStorage.getItem("meditrack_token");

const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("profileMessage");

if (!token) {
    window.location.href = "login.html";
}

// LOAD USER PROFILE
async function loadProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile");
        }

        document.getElementById("fullName").value = data.full_name || "";
        document.getElementById("email").value = data.email || "";
        document.getElementById("role").value = data.role || "";

        // Update locally stored user details
        const storedUser = JSON.parse(
            localStorage.getItem("meditrack_user") || "{}"
        );

        storedUser.full_name = data.full_name;
        storedUser.email = data.email;
        storedUser.role = data.role;

        localStorage.setItem(
            "meditrack_user",
            JSON.stringify(storedUser)
        );

    } catch (error) {
        profileMessage.textContent = error.message;
        console.error("Profile loading error:", error);
    }
}

// UPDATE USER PROFILE
profileForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const full_name = document.getElementById("fullName").value.trim();

    if (!full_name) {
        profileMessage.textContent = "Please enter your full name.";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ full_name })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed");
        }

        profileMessage.textContent = "Profile updated successfully!";

        const storedUser = JSON.parse(
            localStorage.getItem("meditrack_user") || "{}"
        );

        storedUser.full_name = full_name;

        localStorage.setItem(
            "meditrack_user",
            JSON.stringify(storedUser)
        );

    } catch (error) {
        profileMessage.textContent = error.message;
        console.error("Profile update error:", error);
    }
});

// START
loadProfile();
