import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://neqhdjcplmehypwkaefo.supabase.co";
const SUPABASE_KEY = "sb_publishable_ZQuTUkFpi2BgGias1R3tUA__dSo3qgS";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const form = document.getElementById("bookingForm");

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const carName = document.getElementById("selectedCar").value.trim();
    const customerName = document.getElementById("customerName").value.trim();
    const customerPhone = document.getElementById("customerPhone").value.trim();
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (!carName || !customerName || !customerPhone || !startDate || !endDate) {
        alert("Plotëso të gjitha fushat e detyrueshme.");
        return;
    }

    if (endDate <= startDate) {
        alert("Data e kthimit duhet të jetë pas datës së marrjes.");
        return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Duke dërguar...";

    const { error } = await supabase
        .from("bookings")
        .insert({
            car_name: carName,
            customer_name: customerName,
            customer_phone: customerPhone,
            start_date: startDate,
            end_date: endDate,
            status: "E re"
        });

    button.disabled = false;
    button.textContent = "DËRGO KËRKESËN";

    if (error) {
        console.error("Supabase error:", error);
        alert("Rezervimi nuk u dërgua. Provo përsëri.");
        return;
    }

    alert("Kërkesa u regjistrua me sukses! Do të kontaktohesh së shpejti.");

    form.reset();
    closeBooking();
});
