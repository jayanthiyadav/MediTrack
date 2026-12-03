
const token = localStorage.getItem("meditrack_token");

let medicines = [];
let suppliers = [];

if (!token) {
    window.location.href = "login.html";
}

async function loadReports() {
    try {
        // Load medicines
        const medicineResponse = await fetch(
            `${API_BASE_URL}/api/medicines`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!medicineResponse.ok) {
            throw new Error("Unable to load medicines");
        }

        const medicineData = await medicineResponse.json();

        medicines = Array.isArray(medicineData)
            ? medicineData
            : medicineData.medicines || [];

        // Load suppliers
        const supplierResponse = await fetch(
            `${API_BASE_URL}/api/suppliers`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!supplierResponse.ok) {
            throw new Error("Unable to load suppliers");
        }

        const supplierData = await supplierResponse.json();

        suppliers = Array.isArray(supplierData)
            ? supplierData
            : supplierData.suppliers || [];

        displaySummary();
        displayMedicineReport();
        displaySupplierReport();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

function displaySummary() {
    const totalStock = medicines.reduce(
        (sum, medicine) => sum + Number(medicine.quantity || 0), 0
    );

    const lowStock = medicines.filter(
        medicine => Number(medicine.quantity) <= 10
    ).length;

    document.getElementById("totalMedicines").textContent = medicines.length;
    document.getElementById("totalStock").textContent = totalStock;
    document.getElementById("lowStock").textContent = lowStock;
    document.getElementById("totalSuppliers").textContent = suppliers.length;
}

function displayMedicineReport() {
    const table = document.getElementById("medicineReportTable");

    if (medicines.length === 0) {
        table.innerHTML = `<tr><td colspan="5">No medicines found</td></tr>`;
        return;
    }

    table.innerHTML = medicines.map(medicine => `
        <tr>
            <td>${escapeHTML(medicine.medicine_name)}</td>
            <td>${escapeHTML(medicine.category || "-")}</td>
            <td>${Number(medicine.quantity || 0)}</td>
            <td>₹${Number(medicine.price || 0).toFixed(2)}</td>
            <td>${escapeHTML(medicine.expiry_date || "-")}</td>
        </tr>
    `).join("");
}

function displaySupplierReport() {
    const table = document.getElementById("supplierReportTable");

    if (suppliers.length === 0) {
        table.innerHTML = `<tr><td colspan="4">No suppliers found</td></tr>`;
        return;
    }

    table.innerHTML = suppliers.map(supplier => `
        <tr>
            <td>${escapeHTML(supplier.supplier_name)}</td>
            <td>${escapeHTML(supplier.contact_person || "-")}</td>
            <td>${escapeHTML(supplier.phone || "-")}</td>
            <td>${escapeHTML(supplier.email || "-")}</td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function downloadCSV(filename, rows) {
    if (rows.length === 0) {
        alert("No data available to download.");
        return;
    }

    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
}

document.getElementById("downloadMedicineReport")
    .addEventListener("click", () => {
        const rows = [
            ["Medicine", "Category", "Quantity", "Price", "Expiry Date"],
            ...medicines.map(m => [
                m.medicine_name,
                m.category,
                m.quantity,
                m.price,
                m.expiry_date
            ])
        ];

        downloadCSV("MediTrack_Medicine_Report.csv", rows);
    });

document.getElementById("downloadSupplierReport")
    .addEventListener("click", () => {
        const rows = [
            ["Supplier", "Contact Person", "Phone", "Email"],
            ...suppliers.map(s => [
                s.supplier_name,
                s.contact_person,
                s.phone,
                s.email
            ])
        ];

        downloadCSV("MediTrack_Supplier_Report.csv", rows);
    });

loadReports();
