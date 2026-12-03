
const supplierTable = document.getElementById("supplierTable");
const supplierMessage = document.getElementById("supplierMessage");
const searchSupplier = document.getElementById("searchSupplier");
const addSupplierForm = document.getElementById("addSupplierForm");

let allSuppliers = [];

function getToken() {
    return localStorage.getItem("meditrack_token");
}

// LOAD SUPPLIERS
async function loadSuppliers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/suppliers`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        if (response.status === 401) {
            alert("Please login again.");
            window.location.href = "login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load suppliers.");
        }

        allSuppliers = data;
        displaySuppliers(allSuppliers);

    } catch (error) {
        console.error(error);

        if (supplierTable) {
            supplierTable.innerHTML =
                `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;
        }
    }
}

// DISPLAY SUPPLIERS
function displaySuppliers(suppliers) {
    if (!supplierTable) return;

    if (suppliers.length === 0) {
        supplierTable.innerHTML =
            `<tr><td colspan="6">No suppliers found. Add your first supplier!</td></tr>`;
        return;
    }

    supplierTable.innerHTML = suppliers.map(supplier => `
        <tr>
            <td>${escapeHTML(supplier.supplier_name)}</td>
            <td>${escapeHTML(supplier.contact_person || "-")}</td>
            <td>${escapeHTML(supplier.phone || "-")}</td>
            <td>${escapeHTML(supplier.email || "-")}</td>
            <td>${escapeHTML(supplier.address || "-")}</td>
            <td>
                <button class="auth-button"
                    onclick="editSupplier('${supplier.id}')">
                    Edit
                </button>

                <button class="delete-button"
                    onclick="deleteSupplier('${supplier.id}')">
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

// SEARCH SUPPLIERS
if (searchSupplier) {
    searchSupplier.addEventListener("input", function () {
        const value = this.value.toLowerCase();

        const filtered = allSuppliers.filter(supplier =>
            String(supplier.supplier_name)
                .toLowerCase()
                .includes(value)
        );

        displaySuppliers(filtered);
    });
}

// ADD SUPPLIER
if (addSupplierForm) {
    addSupplierForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const button = document.getElementById("saveSupplierButton");

        const supplierData = {
            supplier_name: document.getElementById("supplierName").value.trim(),
            contact_person: document.getElementById("contactPerson").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            email: document.getElementById("email").value.trim(),
            address: document.getElementById("address").value.trim()
        };

        if (!supplierData.supplier_name || !supplierData.phone) {
            supplierMessage.textContent =
                "Supplier name and phone are required.";
            return;
        }

        button.disabled = true;
        button.textContent = "Saving...";

        try {
            const response = await fetch(`${API_BASE_URL}/api/suppliers`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(supplierData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to add supplier.");
            }

            supplierMessage.textContent = result.message;
            addSupplierForm.reset();

            await loadSuppliers();

        } catch (error) {
            supplierMessage.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Add Supplier";
        }
    });
}

// EDIT SUPPLIER
function editSupplier(id) {
    const supplier = allSuppliers.find(
        item => String(item.id) === String(id)
    );

    if (!supplier) {
        alert("Supplier not found. Refresh the page.");
        return;
    }

    localStorage.setItem("editingSupplier", JSON.stringify(supplier));

    window.location.href =
        `edit-supplier.html?id=${encodeURIComponent(supplier.id)}`;
}

// DELETE SUPPLIER
async function deleteSupplier(id) {
    if (!confirm("Are you sure you want to delete this supplier?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/suppliers/${encodeURIComponent(id)}`,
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

        supplierMessage.textContent = result.message;
        await loadSuppliers();

    } catch (error) {
        supplierMessage.textContent = error.message;
    }
}

// START
if (supplierTable) {
    loadSuppliers();
}
