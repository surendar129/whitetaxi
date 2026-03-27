AOS.init({ once: true, duration: 1000 });

// Global Booking Data State
let bookingData = {
    name: '',
    phone: '',
    pickup: '',
    dropoff: '',
    date: '',
    time: '',
    carType: ''
};

// --- DOM ELEMENTS ---
const bookingForm = document.getElementById('bookingForm');
const nextBtn = document.getElementById('goToCarSelect');
const formInputs = bookingForm.querySelectorAll('input');

// --- VALIDATION LOGIC ---

/**
 * Validates a single field and updates UI only if requested (don't show errors on first load)
 */
function validateField(input, showFeedback = true) {
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = "This field is required";

    // Common check: Empty
    if (!value) {
        isValid = false;
    } 
    // Phone specific check
    else if (input.id === 'passengerPhone') {
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMessage = "Enter valid 10-digit phone number";
        }
    }

    // Toggle CSS classes for UI feedback
    if (showFeedback) {
        // Update error message text
        const errorEl = input.parentElement.querySelector('.error-text');
        if (errorEl) errorEl.textContent = errorMessage;

        if (isValid) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        } else {
            input.classList.remove('is-valid');
            input.classList.add('is-invalid');
        }
    }

    return isValid;
}

/**
 * Validates all fields in Step 1
 * Initial check (showFeedback=false) won't color the inputs
 */
function validateStep1(showFeedback = true) {
    let allValid = true;
    formInputs.forEach(input => {
        // We only show feedback if the field was interacted with (input/blur)
        // or if it's a global check (but here we pass showFeedback down)
        if (!validateField(input, showFeedback)) {
            allValid = false;
        }
    });
    
    // Enable/Disable Next Button based on true validity
    nextBtn.disabled = !allValid;
    return allValid;
}

/**
 * Separate check that only updates button status without showing red borders
 */
function updateButtonStatus() {
    let allValid = true;
    formInputs.forEach(input => {
        const value = input.value.trim();
        if (!value) allValid = false;
        if (input.id === 'passengerPhone') {
            const phoneRegex = /^[0-9]{10}$/;
            if (!phoneRegex.test(value)) allValid = false;
        }
    });
    nextBtn.disabled = !allValid;
    return allValid;
}

// Attach real-time validation listeners
formInputs.forEach(input => {
    // Phone: only allow numbers
    if (input.id === 'passengerPhone') {
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
    }

    input.addEventListener('input', () => {
        validateField(input, true); // show feedback while typing
        updateButtonStatus();
    });

    input.addEventListener('blur', () => {
        validateField(input, true); // show feedback when leaving
        updateButtonStatus();
    });
});

// --- NAVIGATION ---

function goToStep2() {
    // Final check before proceeding
    if (!updateButtonStatus()) return;

    // Save data
    bookingData.name = document.getElementById('passengerName').value.trim();
    bookingData.phone = document.getElementById('passengerPhone').value.trim();
    bookingData.pickup = document.getElementById('pickup').value.trim();
    bookingData.dropoff = document.getElementById('dropoff').value.trim();
    bookingData.date = document.getElementById('journeyDate').value;
    bookingData.time = document.getElementById('journeyTime').value;

    // Transition with animation
    const currentStep = document.getElementById('formStep');
    const nextStep = document.getElementById('carStep');

    currentStep.classList.add('fade-out');
    setTimeout(() => {
        currentStep.classList.add('d-none');
        nextStep.classList.remove('d-none');
        nextStep.classList.add('fade-in');
        
        // Progress UI
        document.getElementById('step1').classList.remove('active');
        document.getElementById('step1').classList.add('done');
        let line = document.querySelectorAll('.step-line')[0];
        if (line) line.classList.add('done');
        document.getElementById('step2').classList.add('active');

        // Scroll into view if needed
        nextStep.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Handle pre-selection if any
        if (window._preSelectCar) {
            selectCar(window._preSelectCar.carId, window._preSelectCar.rate);
            window._preSelectCar = null;
        }
    }, 400);
}

function goToStep1() {
    const currentStep = document.getElementById('carStep');
    const prevStep = document.getElementById('formStep');

    currentStep.classList.remove('fade-in');
    currentStep.classList.add('fade-out');
    
    setTimeout(() => {
        currentStep.classList.add('d-none');
        currentStep.classList.remove('fade-out');
        prevStep.classList.remove('d-none');
        prevStep.classList.remove('fade-out');
        prevStep.classList.add('fade-in');

        // Progress UI Reset
        document.getElementById('step2').classList.remove('active');
        document.getElementById('step1').classList.remove('done');
        document.getElementById('step1').classList.add('active');
        let line = document.querySelectorAll('.step-line')[0];
        if (line) line.classList.remove('done');
    }, 400);
}

// Next button click listener
nextBtn.addEventListener('click', goToStep2);

function selectCar(carId, rate) {
    // Reset selections
    document.querySelectorAll('.car-option-card').forEach(el => {
        el.classList.remove('selected');
        el.style.borderColor = '#e2e8f0';
        el.style.backgroundColor = 'transparent';
    });

    // Select chosen car
    const card = document.getElementById('card-' + carId);
    if (card) {
        card.classList.add('selected');
        card.style.borderColor = 'var(--primary-yellow)';
        card.style.backgroundColor = 'rgba(249, 215, 28, 0.05)';
        
        bookingData.carType = carId === 'dzire' ? 'Swift Dzire' : 'Maruti Ertiga';
        
        // Enable Confirm Button
        document.getElementById('confirmBtn').removeAttribute('disabled');
    }
}

function confirmBooking() {
    const currentStep = document.getElementById('carStep');
    const loadingStep = document.getElementById('loadingStep');

    // Sync latest from inputs right before final confirmation
    bookingData.name = document.getElementById('passengerName').value.trim();
    bookingData.phone = document.getElementById('passengerPhone').value.trim();
    bookingData.pickup = document.getElementById('pickup').value.trim();
    bookingData.dropoff = document.getElementById('dropoff').value.trim();
    bookingData.date = document.getElementById('journeyDate').value;
    bookingData.time = document.getElementById('journeyTime').value;

    currentStep.classList.add('fade-out');
    
    setTimeout(() => {
        currentStep.classList.add('d-none');
        loadingStep.classList.remove('d-none');
        loadingStep.classList.add('fade-in');

        document.getElementById('step2').classList.remove('active');
        document.getElementById('step2').classList.add('done');
        let line = document.querySelectorAll('.step-line')[1];
        if (line) line.classList.add('done');
        document.getElementById('step3').classList.add('active');

        setTimeout(() => {
            loadingStep.classList.add('d-none');
            const confirmStep = document.getElementById('confirmStep');
            confirmStep.classList.remove('d-none');
            confirmStep.classList.add('fade-in');
            
            // Format date to DD-MM-YYYY
            const rawDate = new Date(bookingData.date);
            const formattedDate = rawDate.toLocaleDateString('en-GB'); // DD/MM/YYYY

            document.getElementById('sumDate').textContent = formattedDate;
            document.getElementById('sumTime').textContent = bookingData.time;
            document.getElementById('sumPickup').textContent = bookingData.pickup;
            document.getElementById('sumFleet').textContent = bookingData.carType;
        }, 2000);
    }, 400);
}

function sendWhatsAppMessage() {
    // Format date for message
    const rawDate = new Date(bookingData.date);
    const formattedDate = rawDate.toLocaleDateString('en-GB');

    const msg = `*🚕 WHITE TAXI - NEW RESERVATION*%0A%0A` +
                `*Passenger:* ${bookingData.name}%0A` +
                `*Contact:* ${bookingData.phone}%0A` +
                `*Pickup:* ${bookingData.pickup}%0A` +
                `*Drop:* ${bookingData.dropoff}%0A` +
                `*Date:* ${formattedDate}%0A` +
                `*Time:* ${bookingData.time}%0A` +
                `*Fleet:* ${bookingData.carType}%0A%0A` +
                `Please confirm my royal reservation.`;

    window.open(`https://wa.me/919751897129?text=${msg}`, '_blank');
}

function resetBooking() {
    // Redirect to same page or reset UI
    location.reload(); 
}

// Navbar Scroll Logic
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.navbar');
    if (nav) {
        if (window.scrollY > 100) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
    }
});

// ====== PRE-SELECT CAR FROM FLEET ======
function preSelectCar(carId, rate) {
    // Scroll to booking and store intent
    document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
    window._preSelectCar = { carId, rate };
}

// ====== GENERIC CAR SLIDER LOGIC ======
function setupCarSlider(sliderId, dotsId, nextName, prevName) {
    const slider = document.getElementById(sliderId);
    const dotsContainer = document.getElementById(dotsId);
    if (!slider) return;

    const slides = slider.querySelectorAll('.slide');
    if (!slides.length) return;

    let currentIdx = 0;
    let interval = null;

    // Create Dots
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
            dot.onclick = () => showSlide(i);
            dotsContainer.appendChild(dot);
        });
    }

    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.slider-dot') : [];
        dots.forEach(d => d.classList.remove('active'));

        currentIdx = (index + slides.length) % slides.length;
        slides[currentIdx].classList.add('active');
        if (dots[currentIdx]) dots[currentIdx].classList.add('active');
    }

    // Export navigation functions to window so inline onclicks work
    window[nextName] = () => showSlide(currentIdx + 1);
    window[prevName] = () => showSlide(currentIdx - 1);

    // Auto Slide Every 4s
    interval = setInterval(window[nextName], 4000);

    // Pause on hover
    slider.addEventListener('mouseenter', () => clearInterval(interval));
    slider.addEventListener('mouseleave', () => interval = setInterval(window[nextName], 4000));
}

// Initialize on load
// --- Video.js & Like Handling ---
function toggleLike(el) {
    el.classList.toggle('liked');
    if (el.classList.contains('liked')) {
        console.log("Video Liked!");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Standard initializations
    setupCarSlider('dzireSlider', 'dzireDots', 'dzireNextSlide', 'dzirePrevSlide');
    setupCarSlider('ertigaSlider', 'ertigaDots', 'ertigaNextSlide', 'ertigaPrevSlide');

    // Initialize Step 1 Status state (button only)
    updateButtonStatus();

    // Floating Action Buttons Logic
    const topBtn = document.getElementById('scrollTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            topBtn.classList.add('show');
        } else {
            topBtn.classList.remove('show');
        }
    });

    // Remove default date/time assignment – user requested placeholders to be visible instead
    const dateInput = document.getElementById('journeyDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today); // Keep min date as today for validation
    }


    topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// --- BOOKING LOGIC ---
// (The previous form validation and step logic remains)
// This file is now clean of map dependencies.



