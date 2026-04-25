// assets/js/flights.js

const API_URL = "https://new-repo-bz7b.onrender.com/api/flights";

const flightsList = document.getElementById("flightsList");
const flightCount = document.getElementById("flightCount");
const searchForm = document.getElementById("searchForm");

// ======================================
// LOAD ALL FLIGHTS ON PAGE OPEN
// ======================================
window.addEventListener("DOMContentLoaded", () => {
    loadFlights();
});

// ======================================
// GET ALL FLIGHTS
// ======================================
async function loadFlights() {
    try {
        const response = await fetch(API_URL);
        const flights = await response.json();

        displayFlights(flights);

    } catch (error) {
        console.error(error);
        flightsList.innerHTML = `
            <p style="text-align:center;">Failed to load flights.</p>
        `;
    }
}

// ======================================
// SEARCH FORM
// ======================================
searchForm.addEventListener("submit", async(e) => {
    e.preventDefault();

    const departure = document.getElementById("departure").value.toLowerCase();
    const arrival = document.getElementById("arrival").value.toLowerCase();
    const departDate = document.getElementById("departDate").value;

    try {
        const response = await fetch(API_URL);
        const flights = await response.json();

        const filtered = flights.filter(flight => {

            const fromMatch =
                flight.origin.toLowerCase().includes(departure);

            const toMatch =
                flight.destination.toLowerCase().includes(arrival);

            const dateMatch = !departDate ||
                flight.departureTime.slice(0, 10) === departDate;

            return fromMatch && toMatch && dateMatch;
        });

        displayFlights(filtered);

    } catch (error) {
        console.error(error);
        alert("Search failed.");
    }
});

// ======================================
// DISPLAY FLIGHTS
// ======================================
function displayFlights(flights) {

    flightCount.textContent =
        `${flights.length} flight(s) available`;

    if (flights.length === 0) {
        flightsList.innerHTML = `
            <div class="destination-card">
                <h3>No flights found</h3>
                <p>Please try another route.</p>
            </div>
        `;
        return;
    }

    flightsList.innerHTML = flights.map(flight => `
        <div class="destination-card" style="padding:25px;">
            
            <img 
                src="${flight.image}" 
                style="width:100%;height:220px;object-fit:cover;border-radius:10px;"
            >

            <h3 style="margin-top:15px;">
                ${flight.airline}
            </h3>

            <p><strong>Flight:</strong> ${flight.flightNumber}</p>

            <p><strong>From:</strong> ${flight.origin}</p>

            <p><strong>To:</strong> ${flight.destination}</p>

            <p><strong>Departure:</strong> ${formatDate(flight.departureTime)}</p>

            <p><strong>Arrival:</strong> ${formatDate(flight.arrivalTime)}</p>

            <p><strong>Aircraft:</strong> ${flight.aircraftType}</p>

            <p><strong>Seats:</strong> ${flight.availableSeats}</p>

            <p style="font-size:22px;font-weight:bold;color:#8A1538;">
                ₱${Number(flight.price).toLocaleString()}
            </p>

            <a href="booking.html?flightId=${flight.id}" 
               class="btn btn-primary"
               style="display:inline-block;margin-top:10px;">
               Book Now
            </a>

        </div>
    `).join("");
}

// ======================================
// DATE FORMAT
// ======================================
function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}