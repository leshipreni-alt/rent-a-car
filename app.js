import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://neqhdjcplmehypwkaefo.supabase.co";
const SUPABASE_KEY = "sb_publishable_ZQuTUkFpi2BgGias1R3tUA__dSo3qgS";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const $ = id => document.getElementById(id);

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// NGARKIMI I MAKINAVE
async function loadPublicCars() {
    const container = document.querySelector(".cars");
    if (!container) return;

    const { data, error } = await supabase
        .from("cars")
        .select("*")
        .eq("active", true)
        .order("id", { ascending: false });

    if (error) {
        console.error("Gabim:", error);
        return;
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.innerHTML = "<p>Nuk ka makina të disponueshme.</p>";
        return;
    }

    data.forEach(car => {
        const card = document.createElement("div");
        card.className = "car";

        card.innerHTML = `
            <img src="${safe(car.image_url || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=85")}" alt="${safe(car.name)}">
            <div class="car-info">
                <h3>${safe(car.name)}</h3>
                <div class="car-type">
                    ${safe(car.category || "Rent a Car")}
                    ${car.year ? " · " + safe(car.year) : ""}
                </div>
                <div class="features">
                    <span>⚙ ${safe(car.transmission || "Automatike")}</span>
                    <span>👤 ${safe(car.seats || 5)} vende</span>
                    <span>⛽ ${safe(car.fuel || "Diesel")}</span>
                </div>
                <div class="price-row">
                    <div class="price">
                        <strong>€${safe(car.price_per_day)}</strong>
                        <span>/ ditë</span>
                    </div>
                    <button class="book-btn" type="button">Rezervo</button>
                </div>
            </div>
        `;

        card.querySelector(".book-btn").addEventListener("click", () => {
            if (typeof window.openBooking === "function") {
                window.openBooking(car.name);
            }
        });

        container.appendChild(card);
    });
}

// REZERVIMET
const form = $("bookingForm");

if (form) {
    form.addEventListener("submit", async function(e) {
        e.preventDefault();

        const carName = $("selectedCar").value.trim();
        const customerName = $("customerName").value.trim();
        const customerPhone = $("customerPhone").value.trim();
        const customerEmail = $("customerEmail").value.trim();
        const startDate = $("startDate").value;
        const endDate = $("endDate").value;

        if (!carName || !customerName || !customerPhone || !customerEmail || !startDate || !endDate) {
            alert("Plotëso të gjitha fushat, përfshirë email-in.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
            alert("Vendos një email të vlefshëm.");
            return;
        }

        if (endDate <= startDate) {
            alert("Data e kthimit duhet të jetë pas datës së marrjes.");
            return;
        }

        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = "Duke dërguar...";

        try {
            const booking = {
                car_name: carName,
                customer_name: customerName,
                customer_phone: customerPhone,
                customer_email: customerEmail,
                start_date: startDate,
                end_date: endDate,
                status: "E re"
            };

            const { error } = await supabase
                .from("bookings")
                .insert(booking);

            if (error) {
                console.error("Gabim gjatë rezervimit:", error);
                alert("Rezervimi nuk u dërgua: " + error.message);
                return;
            }

            // DERGIMI I EMAIL-IT AUTOMATIK
            const { error: emailError } = await supabase.functions.invoke(
                "new-booking-notification",
                {
                    body: { booking }
                }
            );

            if (emailError) {
                console.error("Gabim në njoftimin me email:", emailError);
            }

            alert("Kërkesa u regjistrua me sukses!");
            form.reset();

            if (typeof window.closeBooking === "function") {
                window.closeBooking();
            }

        } catch (error) {
            console.error(error);
            alert("Ndodhi një gabim gjatë dërgimit të rezervimit.");
        } finally {
            button.disabled = false;
            button.textContent = "DËRGO KËRKESËN";
        }
    });
}

loadPublicCars();
