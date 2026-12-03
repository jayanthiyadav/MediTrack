
const medicineTable = document.getElementById("medicineTable");
const medicineMessage = document.getElementById("medicineMessage");
const searchMedicine = document.getElementById("searchMedicine");

let allMedicines = [];

function getToken() {
    return localStorage.getItem("meditrack_token");
}

// LOAD MEDICINES
async function loadMedicines() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/medicines`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        if (response.status === 401) {
            alert("Please login again.");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Could not load medicines.");
        }

        allMedicines = await response.json();
        displayMedicines(allMedicines);

    } catch (error) {
        console.error(error);

        if (medicineTable) {
            medicineTable.innerHTML =
                `<tr><td colspan="6">Unable to connect to MediTrack backend.</td></tr>`;
        }
    }
}

// DISPLAY MEDICINES
function displayMedicines(medicines) {
    if (!medicineTable) return;

    if (medicines.length === 0) {
        medicineTable.innerHTML =
            `<tr><td colspan="6">No medicines found. Add your first medicine!</td></tr>`;
        return;
    }

    medicineTable.innerHTML = medicines.map(medicine => `
        <tr>
            <td>${escapeHTML(medicine.medicine_name)}</td>
            <td>${escapeHTML(medicine.category || "-")}</td>
            <td>${medicine.quantity}</td>
            <td>₹${Number(medicine.price).toFixed(2)}</td>
            <td>${escapeHTML(medicine.expiry_date)}</td>
            <td>
                <button class="auth-button"
                    onclick="editMedicine('${medicine.id}')">
                    Edit
                </button>

                <button class="delete-button"
                    onclick="deleteMedicine('${medicine.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// HTML SECURITY
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// SEARCH MEDICINES
if (searchMedicine) {
    searchMedicine.addEventListener("input", function () {
        const searchValue = this.value.toLowerCase();

        const filteredMedicines = allMedicines.filter(medicine =>
            String(medicine.medicine_name)
                .toLowerCase()
                .includes(searchValue)
        );

        displayMedicines(filteredMedicines);
    });
}

// EDIT MEDICINE
function editMedicine(id) {
    const selectedMedicine = allMedicines.find(
        medicine => String(medicine.id) === String(id)
    );

    if (!selectedMedicine) {
        alert("Medicine not found. Please refresh the page.");
        return;
    }

    localStorage.setItem(
        "editingMedicine",
        JSON.stringify(selectedMedicine)
    );

    window.location.href =
        `edit-medicine.html?id=${encodeURIComponent(selectedMedicine.id)}`;
}

// DELETE MEDICINE
async function deleteMedicine(id) {
    if (!confirm("Are you sure you want to delete this medicine?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/medicines/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed.");
        }

        if (medicineMessage) {
            medicineMessage.textContent = result.message;
        }

        await loadMedicines();

    } catch (error) {
        if (medicineMessage) {
            medicineMessage.textContent = error.message;
        }
    }
}

// ADD MEDICINE
const addMedicineForm = document.getElementById("addMedicineForm");

if (addMedicineForm) {
    addMedicineForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = document.getElementById("addMedicineMessage");
        const button = document.getElementById("saveMedicineButton");

        const medicineData = {
            medicine_name: document.getElementById("medicineName").value.trim(),
            category: document.getElementById("category").value.trim(),
            quantity: Number(document.getElementById("quantity").value),
            price: Number(document.getElementById("price").value),
            expiry_date: document.getElementById("expiryDate").value
        };

        if (!medicineData.medicine_name || !medicineData.expiry_date) {
            message.textContent = "Please enter all required details.";
            return;
        }

        button.disabled = true;
        button.textContent = "Saving...";

        try {
            const response = await fetch(`${API_BASE_URL}/api/medicines`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(medicineData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save medicine.");
            }

            message.textContent = "Medicine added successfully!";
            addMedicineForm.reset();

            setTimeout(() => {
                window.location.href = "medicines.html";
            }, 1200);

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Save Medicine";
        }
    });
}

// START
if (medicineTable) {
    loadMedicines();
}
