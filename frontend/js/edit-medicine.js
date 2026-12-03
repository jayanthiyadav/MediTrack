
const form = document.getElementById("editMedicineForm");
const message = document.getElementById("editMedicineMessage");
const button = document.getElementById("updateMedicineButton");

const token = localStorage.getItem("meditrack_token");
const params = new URLSearchParams(window.location.search);
const medicineId = params.get("id");

let medicine = null;

// LOAD MEDICINE
async function loadMedicine() {
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    if (!medicineId) {
        message.textContent = "Medicine ID missing. Go back and click Edit.";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/medicines`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const medicines = await response.json();

        if (!response.ok) {
            throw new Error(medicines.message || "Unable to load medicines.");
        }

        medicine = medicines.find(
            item => String(item.id) === String(medicineId)
        );

        if (!medicine) {
            message.textContent = "Medicine not found.";
            return;
        }

        document.getElementById("medicineName").value = medicine.medicine_name || "";
        document.getElementById("category").value = medicine.category || "";
        document.getElementById("quantity").value = medicine.quantity ?? "";
        document.getElementById("price").value = medicine.price ?? "";
        document.getElementById("expiryDate").value = medicine.expiry_date || "";

        message.textContent = "Medicine loaded successfully.";

    } catch (error) {
        console.error("Load error:", error);
        message.textContent = error.message;
    }
}

// UPDATE MEDICINE
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!medicine) {
        message.textContent = "Medicine not loaded. Please try again.";
        return;
    }

    const updatedMedicine = {
        medicine_name: document.getElementById("medicineName").value.trim(),
        category: document.getElementById("category").value.trim(),
        quantity: Number(document.getElementById("quantity").value),
        price: Number(document.getElementById("price").value),
        expiry_date: document.getElementById("expiryDate").value
    };

    if (
        !updatedMedicine.medicine_name ||
        !updatedMedicine.expiry_date ||
        !Number.isInteger(updatedMedicine.quantity) ||
        updatedMedicine.quantity < 0 ||
        !Number.isFinite(updatedMedicine.price) ||
        updatedMedicine.price < 0
    ) {
        message.textContent = "Please enter valid medicine details.";
        return;
    }

    button.disabled = true;
    button.textContent = "Updating...";
    message.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/medicines/${medicine.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(updatedMedicine)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Medicine update failed.");
        }

        message.textContent = "Medicine updated successfully!";
        message.style.color = "green";

        localStorage.removeItem("editingMedicine");

        button.textContent = "Updated!";

        setTimeout(() => {
            window.location.href = "medicines.html";
        }, 1500);

    } catch (error) {
        console.error("Update error:", error);
        message.textContent = error.message;
        message.style.color = "red";

        button.disabled = false;
        button.textContent = "Update Medicine";
    }
});

// START
loadMedicine();
