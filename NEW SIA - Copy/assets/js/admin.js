const API_BASE = "https://new-repo-bz7b.onrender.com/api";

// ==========================
// AUTH HEADER
// ==========================
function getAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
    };
}

// ==========================
// LOAD DASHBOARD STATS
// ==========================
async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE}/dashboard`, {
            headers: getAuthHeaders()
        });

        const data = await res.json();

        document.getElementById("total-flights").textContent = data.totalFlights || 0;
        document.getElementById("total-bookings").textContent = data.totalBookings || 0;
        document.getElementById("total-users").textContent = data.totalUsers || 0;
        document.getElementById("total-revenue").textContent = "$" + (data.totalRevenue || 0);

    } catch (err) {
        console.error("Dashboard error:", err);
    }
}

// ==========================
// LOAD FLIGHTS
// ==========================
async function loadFlights() {
    try {
        const res = await fetch(`${API_BASE}/flights`);
        const flights = await res.json();

        const table = document.getElementById("flights-list");
        table.innerHTML = "";

        if (!flights.length) {
            table.innerHTML = `<tr><td colspan="7">No flights available</td></tr>`;
            return;
        }

        flights.forEach(flight => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${flight.flightNumber}</td>
                <td>${flight.origin} → ${flight.destination}</td>
                <td>${new Date(flight.departureTime).toLocaleString()}</td>
                <td>${flight.availableSeats}</td>
                <td>$${flight.price}</td>
                <td><span class="status ${flight.status}">${flight.status}</span></td>
                <td class="action-buttons">
                    <button class="btn-edit" onclick="editFlight(${flight.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteFlight(${flight.id})">Delete</button>
                </td>
            `;

            table.appendChild(row);
        });

    } catch (err) {
        console.error("Flights load error:", err);
    }
}

// ==========================
// LOAD BOOKINGS
// ==========================
async function loadBookings() {
    try {
        const res = await fetch(`${API_BASE}/bookings`, {
            headers: getAuthHeaders()
        });

        const bookings = await res.json();
        const table = document.getElementById("bookings-list");

        table.innerHTML = "";

        if (!bookings.length) {
            table.innerHTML = `<tr><td colspan="5">No bookings yet.</td></tr>`;
            return;
        }

        bookings.slice(0, 5).forEach(b => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${b.bookingCode}</td>
                <td>${b.passengerName}</td>
                <td>${b.flightSnapshot?.flightNumber || "N/A"}</td>
                <td>${new Date(b.bookedAt).toLocaleDateString()}</td>
                <td>${b.status}</td>
            `;

            table.appendChild(row);
        });

    } catch (err) {
        console.error("Bookings load error:", err);
    }
}

// ==========================
// ADD FLIGHT
// ==========================
document.getElementById("add-flight-form").addEventListener("submit", async(e) => {
    e.preventDefault();

    const form = e.target;

    const data = {
        flightNumber: form.flightNumber.value,
        airline: form.airline.value,
        origin: form.origin.value,
        destination: form.destination.value,
        departureTime: form.departureTime.value,
        arrivalTime: form.arrivalTime.value,
        availableSeats: form.availableSeats.value,
        price: form.price.value,
        aircraftType: form.aircraftType.value,
        status: form.status.value,
        image: form.image.value
    };

    try {
        let url = `${API_BASE}/flights`;
        let method = "POST";

        // 🔥 IF EDIT MODE → UPDATE
        if (editingFlightId) {
            url = `${API_BASE}/flights/${editingFlightId}`;
            method = "PUT";
        }

        const res = await fetch(url, {
            method,
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (!res.ok) {
            return alert(result.message || "Error occurred");
        }

        form.reset();
        editingFlightId = null;

        loadFlights();
        loadDashboardStats();

        showToast(editingFlightId ? "Flight updated!" : "Flight added!");

    } catch (err) {
        console.error(err);
    }
});
// ==========================
// UPDATE FLIGHT
// ==========================
let editingFlightId = null;

async function editFlight(id) {
    try {
        const res = await fetch(`${API_BASE}/flights`);
        const flights = await res.json();

        const flight = flights.find(f => f.id === id);
        if (!flight) return alert("Flight not found");

        editingFlightId = id;

        const form = document.getElementById("add-flight-form");

        form.flightNumber.value = flight.flightNumber;
        form.airline.value = flight.airline;
        form.origin.value = flight.origin;
        form.destination.value = flight.destination;
        form.departureTime.value = flight.departureTime;
        form.arrivalTime.value = flight.arrivalTime;
        form.availableSeats.value = flight.availableSeats;
        form.price.value = flight.price;
        form.aircraftType.value = flight.aircraftType;
        form.status.value = flight.status;
        form.image.value = flight.image;

        showToast("Editing mode enabled");
    } catch (err) {
        console.error(err);
    }
}


// ==========================
// DELETE FLIGHT
// ==========================
async function deleteFlight(id) {
    if (!confirm("Are you sure you want to delete this flight?")) return;

    try {
        const res = await fetch(`${API_BASE}/flights/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });

        if (!res.ok) {
            const result = await res.json();
            return alert(result.message);
        }

        loadFlights();
        loadDashboardStats();

        showToast("Flight deleted successfully");

    } catch (err) {
        console.error(err);
    }
}

// ==========================
// LOGOUT
// ==========================
document.getElementById("logout-link").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});

// ==========================
// TOAST
// ==========================
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==========================
// INIT
// ==========================
window.addEventListener("DOMContentLoaded", () => {
    loadDashboardStats();
    loadFlights();
    loadBookings();

    setInterval(() => {
        loadDashboardStats();
        loadFlights();
        loadBookings();
    }, 10000);
});