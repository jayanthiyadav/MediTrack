
const form = document.getElementById("editSupplierForm");
const message = document.getElementById("editSupplierMessage");

const token = localStorage.getItem("meditrack_token");
const params = new URLSearchParams(window.location.search);
const supplierId = params.get("id");

if (!token) {
    window.location.href = "login.html";
}

if (!supplierId) {
    message.textContent = "Supplier ID is missing.";
} else {
    loadSupplier();
}

async function loadSupplier() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/suppliers`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load suppliers.");
        }

        const supplier = data.suppliers
            ? data.suppliers.find(item => String(item.id) === supplierId)
            : data.find(item => String(item.id) === supplierId);

        if (!supplier) {
            throw new Error("Supplier not found.");
        }

        document.getElementById("supplierName").value = supplier.supplier_name || "";
        document.getElementById("contactPerson").value = supplier.contact_person || "";
        document.getElementById("phone").value = supplier.phone || "";
        document.getElementById("email").value = supplier.email || "";
        document.getElementById("address").value = supplier.address || "";

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const supplier = {
        supplier_name: document.getElementById("supplierName").value.trim(),
        contact_person: document.getElementById("contactPerson").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        address: document.getElementById("address").value.trim()
    };

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/suppliers/${supplierId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(supplier)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Update failed.");
        }

        message.textContent = "Supplier updated successfully!";

        setTimeout(() => {
            window.location.href = "suppliers.html";
        }, 1000);

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
});
