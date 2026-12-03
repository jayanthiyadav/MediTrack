
const expiryTable = document.getElementById("expiryTable");

async function loadExpiryDetails() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/medicines`, {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("meditrack_token")}`
            }
        });

        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load expiry details.");
        }

        const medicines = await response.json();

        let expired = 0;
        let soon = 0;
        let safe = 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thirtyDaysLater = new Date(today);
        thirtyDaysLater.setDate(today.getDate() + 30);

        if (medicines.length === 0) {
            expiryTable.innerHTML =
                `<tr><td colspan="4">No medicines available.</td></tr>`;
            return;
        }

        expiryTable.innerHTML = medicines.map(medicine => {
            const expiry = new Date(medicine.expiry_date + "T00:00:00");

            let status = "";
            let statusClass = "";

            if (expiry < today) {
                expired++;
                status = "Expired";
                statusClass = "expired-status";
            } else if (expiry <= thirtyDaysLater) {
                soon++;
                status = "Expiring Soon";
                statusClass = "soon-status";
            } else {
                safe++;
                status = "Safe";
                statusClass = "safe-status";
            }

            return `
                <tr>
                    <td>${escapeExpiryHTML(medicine.medicine_name)}</td>
                    <td>${medicine.quantity}</td>
                    <td>${escapeExpiryHTML(medicine.expiry_date)}</td>
                    <td class="${statusClass}">${status}</td>
                </tr>
            `;
        }).join("");

        document.getElementById("expiredCount").textContent = expired;
        document.getElementById("soonCount").textContent = soon;
        document.getElementById("safeCount").textContent = safe;

    } catch (error) {
        expiryTable.innerHTML =
            `<tr><td colspan="4">${error.message}</td></tr>`;
    }
}

function escapeExpiryHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

if (expiryTable) {
    loadExpiryDetails();
}
