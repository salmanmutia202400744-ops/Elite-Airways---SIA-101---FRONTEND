// assets/js/booking.js

const API_BASE = "https://new-repo-bz7b.onrender.com/api";

const bookingForm = document.getElementById("booking-form");
const modal = document.getElementById("booking-modal");
const closeModal = document.getElementById("close-modal");

let selectedFlight = null;

// =======================================
// PAGE LOAD
// =======================================
window.addEventListener("DOMContentLoaded", async() => {
    const params = new URLSearchParams(window.location.search);
    const flightId = params.get("flightId");

    if (!flightId) {
        alert("No flight selected.");
        window.location.href = "flights.html";
        return;
    }

    await loadFlight(flightId);
});

// =======================================
// LOAD FLIGHT
// =======================================
async function loadFlight(id) {
    try {
        if (!id) throw new Error("Missing flight ID");

        const res = await fetch(`${API_BASE}/flights/${id}`);

        const data = await res.json();

        if (!res.ok) {
            console.log("API Error:", data);
            throw new Error(data.message || "Failed to load flight");
        }

        selectedFlight = data;

        showFlightDetails(data);
        updateSummary();

    } catch (error) {
        console.error("Load flight error:", error.message);
        alert("Failed to load flight. Check console for details.");
    }
}

// =======================================
// SHOW FLIGHT DETAILS
// =======================================
function showFlightDetails(flight) {

    document.getElementById("flight-route").textContent =
        `${flight.origin} → ${flight.destination}`;

    document.getElementById("departure-time").textContent =
        formatTime(flight.departureTime);

    document.getElementById("arrival-time").textContent =
        formatTime(flight.arrivalTime);

    document.getElementById("departure-city").textContent =
        flight.origin;

    document.getElementById("arrival-city").textContent =
        flight.destination;

    document.getElementById("flight-number").textContent =
        flight.flightNumber;

    document.getElementById("aircraft-type").textContent =
        flight.aircraftType;

    document.getElementById("seat-price").textContent =
        `₱${Number(flight.price).toLocaleString()}`;

    document.getElementById("flight-duration").textContent =
        getDuration(flight.departureTime, flight.arrivalTime);
}

// =======================================
// PASSENGER CLASS CHANGE
// =======================================
document.getElementById("passenger-class")
    .addEventListener("change", updateSummary);

// =======================================
// UPDATE SUMMARY
// =======================================
function updateSummary() {

    if (!selectedFlight) return;

    const type = document.getElementById("passenger-class").value;

    let multiplier = 1;

    if (type === "business") multiplier = 1.6;
    if (type === "first") multiplier = 2;

    const subtotal = selectedFlight.price * multiplier;
    const taxes = subtotal * 0.12;
    const total = subtotal + taxes;

    document.getElementById("subtotal").textContent =
        `₱${subtotal.toFixed(2)}`;

    document.getElementById("taxes").textContent =
        `₱${taxes.toFixed(2)}`;

    document.getElementById("total-amount").textContent =
        `₱${total.toFixed(2)}`;
}

// =======================================
// SUBMIT BOOKING
// =======================================
bookingForm.addEventListener("submit", async(e) => {
    e.preventDefault();

    const user =
        JSON.parse(localStorage.getItem("skybookUser")) ||
        JSON.parse(sessionStorage.getItem("skybookUser"));

    if (!user) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const fullName = document.getElementById("full-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const seatNumber = document.getElementById("seat-number").value;
    const passengerClass = document.getElementById("passenger-class").value;

    // ✔ compute total again (IMPORTANT FIX)
    let multiplier = 1;
    if (passengerClass === "business") multiplier = 1.6;
    if (passengerClass === "first") multiplier = 2;

    const subtotal = selectedFlight.price * multiplier;
    const taxes = subtotal * 0.12;
    const totalAmount = subtotal + taxes;

    try {
        const res = await fetch(`${API_BASE}/bookings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: user.id,
                flightId: selectedFlight.id,
                passengerName: fullName,
                passengerEmail: email,
                phone,
                seatNumber,
                passengerClass,
                totalAmount // ✔ ADD THIS
            })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Booking failed.");
            return;
        }

        // attach computed values for UI
        data.totalAmount = totalAmount;

        showSuccess(data);

    } catch (error) {
        console.error(error);
        alert("Booking failed.");
    }
});

// =======================================
// SUCCESS MODAL
// =======================================
function showSuccess(data) {

    document.getElementById("booking-ref").textContent =
        data.bookingCode || `BK-${data.id}`;

    document.getElementById("confirm-passenger").textContent =
        data.passengerName;

    document.getElementById("confirm-flight").textContent =
        selectedFlight.flightNumber;

    document.getElementById("confirm-seat").textContent =
        data.seatNumber;

    document.getElementById("confirm-amount").textContent =
        `₱${Number(data.totalAmount).toFixed(2)}`;

    modal.style.display = "flex";
}

// =======================================
// CLOSE MODAL
// =======================================
closeModal.addEventListener("click", () => {
    modal.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// =======================================
// PRINT
// =======================================
document.getElementById("print-ticket")
    .addEventListener("click", () => {
        window.print();
    });

// =======================================
// HELPERS
// =======================================
function formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString("en-PH", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getDuration(start, end) {
    const a = new Date(start);
    const b = new Date(end);

    const diff = (b - a) / 1000 / 60;

    const hrs = Math.floor(diff / 60);
    const mins = Math.floor(diff % 60);

    return `${hrs}h ${mins}m`;
}