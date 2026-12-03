
const userData = localStorage.getItem("meditrack_user");
const token = localStorage.getItem("meditrack_token");

if (!userData || !token) {
    window.location.href = "login.html";
} else {
    const user = JSON.parse(userData);

    document.getElementById("userInfo").textContent =
        `${user.full_name} (${user.role})`;

    loadDashboard();
}

async function loadDashboard() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/dashboard",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message);
        }

        document.getElementById("totalMedicines").textContent =
            data.totalMedicines;

        document.getElementById("totalStock").textContent =
            data.totalStock;

        document.getElementById("lowStock").textContent =
            data.lowStock;

        document.getElementById("expiringSoon").textContent =
            data.expiringSoon;

        document.querySelectorAll(".dashboard-panel")[0].innerHTML = `
            <h2>Recent Activity</h2>
            ${
                data.recentMedicines.length
                ? data.recentMedicines.map(item => `
                    <p>💊 ${item.medicine_name} — Quantity: ${item.quantity}</p>
                `).join("")
                : "<p>No medicines added yet.</p>"
            }
        `;

        document.querySelectorAll(".dashboard-panel")[1].innerHTML = `
            <h2>Expiry Alerts</h2>
            ${
                data.expiryAlerts.length
                ? data.expiryAlerts.map(item => `
                    <p>⏰ ${item.medicine_name} — Expires: ${item.expiry_date}</p>
                `).join("")
                : "<p>No upcoming expiry alerts.</p>"
            }
        `;

    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}

function logout() {
    localStorage.removeItem("meditrack_token");
    localStorage.removeItem("meditrack_user");
    window.location.href = "login.html";
}
