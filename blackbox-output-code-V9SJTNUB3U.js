let map;
let marker;
let watchId = null;
let isTracking = false;
let locationHistory = JSON.parse(localStorage.getItem('locationHistory')) || [];
let contacts = JSON.parse(localStorage.getItem('contacts')) || [];

function initMap(lat, lon) {
    if (!map) {
        map = L.map('map').setView([lat, lon], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    } else {
        map.setView([lat, lon], 13);
    }
    if (marker) map.removeLayer(marker);
    marker = L.marker([lat, lon]).addTo(map);
}

function toggleTracking() {
    const btn = document.getElementById('trackBtn');
    const status = document.getElementById('status');
    
    if (!navigator.geolocation) {
        status.textContent = 'Geolocation not supported.';
        return;
    }
    
    if (isTracking) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
        isTracking = false;
        btn.textContent = 'Start Tracking';
        status.textContent = 'Tracking stopped.';
    } else {
        status.textContent = 'Starting real-time tracking...';
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const timestamp = new Date().toLocaleString();
                document.getElementById('coords').textContent = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                status.textContent = 'Tracking active...';
                initMap(lat, lon);
                
                // Log location
                locationHistory.push({ lat, lon, timestamp });
                localStorage.setItem('locationHistory', JSON.stringify(locationHistory));
                renderLog();
            },
            (error) => {
                status.textContent = `Error: ${error.message}`;
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
        isTracking = true;
        btn.textContent = 'Stop Tracking';
    }
}

function renderLog() {
    const log = document.getElementById('locationLog');
    log.innerHTML = '';
    locationHistory.slice(-20).forEach(entry => { // Show last 20 entries
        const li = document.createElement('li');
        li.textContent = `${entry.timestamp} - ${entry.lat.toFixed(4)}, ${entry.lon.toFixed(4)}`;
        log.appendChild(li);
    });
}

function clearLog() {
    locationHistory = [];
    localStorage.removeItem('locationHistory');
    renderLog();
}

function addContact() {
    const input = document.getElementById('phoneInput');
    const phone = input.value.trim();
    if (phone && !contacts.some(c => c.phone === phone)) {
        contacts.push({ phone, location: 'Not tracked yet' });
        localStorage.setItem('contacts', JSON.stringify(contacts));
        input.value = '';
        renderContacts();
    }
}

function renderContacts() {
    const list = document.getElementById('contactList');
    list.innerHTML = '';
    contacts.forEach((contact, index) => {
        const li = document.createElement('li');
        li.textContent = `${contact.phone} - ${contact.location}`;
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Remove';
        removeBtn.onclick = () => {
            contacts.splice(index, 1);
            localStorage.setItem('contacts', JSON.stringify(contacts));
            renderContacts();
        };
        li.appendChild(removeBtn);
        list.appendChild(li);
    });
}

renderLog();
renderContacts();