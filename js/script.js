// --- DATA ---
const apartmentsData = [
    { id: 'apt1', name: 'Chic Downtown Loft', location: 'Downtown Core', price: 20000, beds: 1, baths: 1, sqft: 850, description: 'A stylish loft with modern amenities...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/1.jpeg', amenities: ['gym', 'wifi', 'balcony'], rating: 4.8 },
    { id: 'apt2', name: 'Riverside Serenity Suite', location: 'Riverside District', price: 18500, beds: 2, baths: 2, sqft: 1100, description: 'Enjoy peaceful river views...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/2.jpeg', amenities: ['pool', 'pet friendly', 'balcony'], rating: 4.5 },
    { id: 'apt3', name: 'Parkview Family Home', location: 'Parkside Suburb', price: 29000, beds: 3, baths: 2, sqft: 1500, description: 'Spacious 3-bedroom home with a garden...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/3.jpeg', amenities: ['pet friendly', 'gym'], rating: 4.2 },
    { id: 'apt4', name: 'Studio Sparkle', location: 'Downtown Core', price: 14500, beds: 0, baths: 1, sqft: 550, description: 'A bright and modern studio apartment...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/4.jpeg', amenities: ['wifi', 'gym'], rating: 4.0 },
    { id: 'apt5', name: 'Uptown Modern Flat', location: 'Uptown Views', price: 26000, beds: 2, baths: 2, sqft: 1250, description: 'Sleek and contemporary 2-bedroom flat...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/5.jpeg', amenities: ['gym', 'pool', 'balcony'], rating: 4.7 },
    { id: 'apt6', name: 'Cozy Garden Studio', location: 'Parkside Suburb', price: 13500, beds: 1, baths: 1, sqft: 600, description: 'Charming studio with a private garden...', imgSrc: 'https://raw.githubusercontent.com/farazc60/Project-Images/refs/heads/main/Rent%20Apartment%20Booking%20Template/6.jpeg', amenities: ['pet friendly', 'wifi'], rating: 4.3 }
];

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    console.log("Script loaded successfully!");

    // 1. Initial Render of Apartments
    renderApartments(apartmentsData);

    // 2. Setup Date Restrictions
    const dateInput = document.getElementById('start-date');
    if(dateInput) {
        dateInput.setAttribute('min', new Date().toISOString().split('T')[0]);
    }

    // 3. Set Year in Footer
    const yearEl = document.getElementById('currentYear');
    if(yearEl) yearEl.textContent = new Date().getFullYear();

    // 4. Booking Form Logic (EmailJS + Summary Modal)
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            event.preventDefault();

            // UI Feedback: Button state
            const btn = event.target.querySelector('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = "Envoi en cours...";
            btn.disabled = true;

            // Data Gathering & Calculations
            const apartmentSelect = document.getElementById('apartment-select');
            const selectedOption = apartmentSelect.options[apartmentSelect.selectedIndex];
            const pricePerNight = parseFloat(selectedOption.getAttribute('data-price')) || 0;
            const duration = parseInt(document.getElementById('duration').value) || 0;
            const totalPrice = pricePerNight * duration;
            const startDate = document.getElementById('start-date').value;

            // Prepare Parameters for EmailJS
            const templateParams = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                apartment: selectedOption.text,
                price_per_night: pricePerNight.toLocaleString(),
                duration: duration,
                start_date: startDate,
                total_price: totalPrice.toLocaleString()
            };

            // STEP 1: Send the Email
            emailjs.send('service_5ojaxm8', 'template_86z9r8i', templateParams)
                .then(() => {
                    // Reset Button
                    btn.innerHTML = originalText;
                    btn.disabled = false;

                    // STEP 2: Show the Summary Modal to the user
                    showSummaryModal(templateParams);

                    // Optional: Reset form
                    bookingForm.reset();
                }, (err) => {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                    alert("Erreur lors de l'envoi : " + JSON.stringify(err));
                });
        });
    }

    // 5. Filter Listeners
    setupFilters();
});

// --- CORE FUNCTIONS ---

function renderApartments(apartmentsToRender) {
    const grid = document.getElementById('apartment-grid');
    if(!grid) return;
    grid.innerHTML = ''; 

    apartmentsToRender.forEach(apt => {
        const card = `
            <div class="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all group">
                <img src="${apt.imgSrc}" alt="${apt.name}" class="w-full h-48 object-cover">
                <div class="p-6">
                    <h3 class="text-xl font-semibold mb-2">${apt.name}</h3>
                    <p class="text-emerald-600 font-bold mb-4">${apt.price.toLocaleString()} frs /nuit</p>
                    <button onclick="scrollToBooking('${apt.name}')" class="w-full bg-emerald-500 text-white py-2 rounded-lg">Réserver</button>
                </div>
            </div>`;
        grid.innerHTML += card;
    });
}

function showSummaryModal(data) {
    const modal = document.getElementById('bookingModal');
    const modalContent = document.getElementById('modalContent');
    
    if(!modal) return;

    // Fill IDs with data
    setFieldText('summaryName', data.name);
    setFieldText('summaryEmail', data.email);
    setFieldText('summaryPhone', data.phone);
    setFieldText('summaryApartmentName', data.apartment);
    setFieldText('summaryTotalCost', data.total_price);
    setFieldText('summaryDuration', data.duration);
    
    if(document.getElementById('summaryStartDate')) {
        const dateOptions = { year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('summaryStartDate').textContent = new Date(data.start_date).toLocaleDateString('fr-FR', dateOptions);
    }

    // Animation Show
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('opacity-100');
        if(modalContent) {
            modalContent.classList.remove('scale-95', 'opacity-0');
            modalContent.classList.add('scale-100', 'opacity-100');
        }
    }, 10);
    document.body.style.overflow = 'hidden';
}

function setFieldText(id, value) {
    const el = document.getElementById(id);
    if(el) el.textContent = value;
}

function hideModal() {
    const modal = document.getElementById('bookingModal');
    const modalContent = document.getElementById('modalContent');
    
    if(modalContent) {
        modalContent.classList.remove('scale-100', 'opacity-100');
        modalContent.classList.add('scale-95', 'opacity-0');
    }
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }, 300);
}

function scrollToBooking(apartmentName) {
    const bookingSection = document.getElementById('booking');
    const apartmentSelect = document.getElementById('apartment-select');
    if(!apartmentSelect) return;

    for (let i = 0; i < apartmentSelect.options.length; i++) {
        // Match the text or value
        if (apartmentSelect.options[i].value === apartmentName || apartmentSelect.options[i].text.includes(apartmentName)) {
            apartmentSelect.selectedIndex = i;
            break;
        }
    }
    bookingSection.scrollIntoView({ behavior: 'smooth' });
}

function setupFilters() {
    const loc = document.getElementById('filter-location');
    const price = document.getElementById('filter-price');
    if(loc) loc.addEventListener('change', applyFilters);
    if(price) price.addEventListener('change', applyFilters);
}

function applyFilters() {
    // Basic filter logic placeholder based on your previous script
    renderApartments(apartmentsData); 
}