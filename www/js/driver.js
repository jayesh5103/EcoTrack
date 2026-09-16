/* 
   EcoTrack Driver Panel Controller
   Coordinates active vehicle routing status, checkpoint progress logging,
   and GPS sharing simulation (updating coordinates/progress in localStorage).
*/

let gpsWatchId = null;
let stompClient = null;
let driverMap = null;
let driverMarker = null;

// Connect to WebSocket
const connectWebSocket = () => {
    const socket = new SockJS(`${API_BASE_URL.replace('/api', '')}/ws-ecotrack`);
    stompClient = Stomp.over(socket);
    stompClient.connect({}, function (frame) {
        console.log('Connected to Tracking WebSocket: ' + frame);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    // Authenticate Driver
    const currentUser = checkAuth('driver');
    if (!currentUser) return;

    connectWebSocket();

    // Set Driver Name
    const driverNameEl = document.getElementById('driverName');
    if (driverNameEl) {
        driverNameEl.textContent = currentUser.name;
    }

    // Sync theme
    const savedTheme = localStorage.getItem('ecotrack_theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);

    // Initialize Leaflet Map if present
    const mapContainer = document.getElementById('driverMap');
    if (mapContainer && typeof L !== 'undefined') {
        driverMap = L.map('driverMap').setView([18.5204, 73.8567], 13); // Default Pune
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(driverMap);

        driverMarker = L.marker([18.5204, 73.8567]).addTo(driverMap);
    }

    // Initial load sync
    syncDriverDashboard();

    // Bind controls
    const startRouteBtn = document.getElementById('startRouteBtn');
    const endRouteBtn = document.getElementById('endRouteBtn');

    if (startRouteBtn) {
        startRouteBtn.addEventListener('click', startCollectionRoute);
    }
    if (endRouteBtn) {
        endRouteBtn.addEventListener('click', endCollectionRoute);
    }
});

// Sync UI details with localStorage database
const syncDriverDashboard = () => {
    const vehicles = JSON.parse(localStorage.getItem('ecotrack_vehicles') || '[]');
    const myVehicle = vehicles.find(v => v.driver === 'Rajesh Kumar'); // রাজেশ's assigned vehicle

    if (!myVehicle) return;

    const routeStatusBadge = document.getElementById('driverRouteStatus');
    const gpsShareText = document.getElementById('gpsShareText');
    const routeProgressFill = document.getElementById('driverProgressFill');
    const routeProgressText = document.getElementById('driverProgressText');
    
    const startRouteBtn = document.getElementById('startRouteBtn');
    const endRouteBtn = document.getElementById('endRouteBtn');

    if (routeStatusBadge) {
        routeStatusBadge.textContent = myVehicle.status;
        if (myVehicle.status === 'On Route') {
            routeStatusBadge.className = 'badge badge-info';
            if (gpsShareText) gpsShareText.innerHTML = '<span class="pulse-container" style="display:inline-block; vertical-align:middle; margin-right:4px;"><span class="pulse-ring"></span><span class="pulse-dot"></span></span> Broadcasting GPS coordinates...';
            if (startRouteBtn) startRouteBtn.style.display = 'none';
            if (endRouteBtn) endRouteBtn.style.display = 'block';
        } else if (myVehicle.status === 'Completed') {
            routeStatusBadge.className = 'badge badge-success';
            if (gpsShareText) gpsShareText.textContent = 'GPS sharing suspended (Route finished)';
            if (startRouteBtn) startRouteBtn.style.display = 'block';
            if (startRouteBtn) startRouteBtn.innerHTML = 'Restart Route <i class="fas fa-redo"></i>';
            if (endRouteBtn) endRouteBtn.style.display = 'none';
        } else {
            routeStatusBadge.className = 'badge badge-warning';
            if (gpsShareText) gpsShareText.textContent = 'GPS sharing inactive';
            if (startRouteBtn) startRouteBtn.style.display = 'block';
            if (startRouteBtn) startRouteBtn.innerHTML = 'Start Collection Route <i class="fas fa-play"></i>';
            if (endRouteBtn) endRouteBtn.style.display = 'none';
        }
    }

    // Set Progress fill
    if (routeProgressFill && routeProgressText) {
        routeProgressFill.style.width = `${myVehicle.routeProgress}%`;
        routeProgressText.textContent = `${myVehicle.routeProgress}% Completed`;
    }

    // Update Checkpoints visually based on progress
    syncCheckpointsUI(myVehicle.routeProgress);
};

// Start route and begin simulation
const startCollectionRoute = () => {
    showToast('Collection route started! GPS Broadcasting active.', 'success');
    
    // Simulate real GPS location updates pushing over WebSocket
    simulateGPSMovement();
    
    // Trigger notification citizen side (Simulate notification insertion)
    triggerRouteStartNotification('MH-12-EQ-8833');
};

// End collection route
const endCollectionRoute = () => {
    if (gpsWatchId) {
        navigator.geolocation.clearWatch(gpsWatchId);
        gpsWatchId = null;
    }

    showToast('Route Completed! Ward data updated.', 'success');
    
    // Reset visually
    const routeStatusBadge = document.getElementById('driverRouteStatus');
    if (routeStatusBadge) {
        routeStatusBadge.textContent = 'Completed';
        routeStatusBadge.className = 'badge badge-success';
    }
};

// Real GPS tracking using navigator.geolocation
const simulateGPSMovement = () => {
    if (gpsWatchId) navigator.geolocation.clearWatch(gpsWatchId);

    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', 'danger');
        return;
    }

    let progress = 0; // Keeping progress static or calculate based on route length
    showToast('Requesting GPS permissions...', 'info');

    gpsWatchId = navigator.geolocation.watchPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            if (driverMap && driverMarker) {
                driverMarker.setLatLng([lat, lon]);
                driverMap.setView([lat, lon], 16);
            }

            // Pseudo progress calculation just for UI effect
            progress += 5;
            if (progress > 100) progress = 100;
            
            let status = progress >= 100 ? 'Completed' : 'On Route';

            // Push over WebSocket
            if (stompClient && stompClient.connected) {
                stompClient.send("/app/gps.update", {}, JSON.stringify({
                    id: 'V01',
                    plate: 'MH-12-EQ-8833',
                    driverName: 'Rajesh Kumar',
                    ward: 'Ward 4 (Kothrud)',
                    status: status,
                    routeProgress: progress,
                    latitude: lat,
                    longitude: lon,
                    active: true
                }));
            }

            // Update UI locally
            const routeProgressFill = document.getElementById('driverProgressFill');
            const routeProgressText = document.getElementById('driverProgressText');
            const routeStatusBadge = document.getElementById('driverRouteStatus');
            
            if (routeStatusBadge) {
                routeStatusBadge.textContent = status;
                routeStatusBadge.className = status === 'Completed' ? 'badge badge-success' : 'badge badge-info';
            }

            if (routeProgressFill && routeProgressText) {
                routeProgressFill.style.width = `${progress}%`;
                routeProgressText.textContent = `${progress}% Completed`;
            }

            syncCheckpointsUI(progress);
            
            if (status === 'Completed') {
                navigator.geolocation.clearWatch(gpsWatchId);
                showToast('Route complete! Good job pilot.', 'success');
            }
        },
        (error) => {
            console.error("GPS Error", error);
            showToast('Unable to fetch GPS location', 'danger');
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 5000
        }
    );
};

// Checkpoint markers mapping
const syncCheckpointsUI = (progress) => {
    const cp1 = document.getElementById('checkpoint1');
    const cp2 = document.getElementById('checkpoint2');
    const cp3 = document.getElementById('checkpoint3');

    if (!cp1 || !cp2 || !cp3) return;

    // Reset styles
    cp1.className = 'list-item';
    cp2.className = 'list-item';
    cp3.className = 'list-item';

    if (progress >= 30) {
        cp1.classList.add('checkpoint-checked');
        cp1.style.borderLeft = '4px solid var(--success)';
        cp1.querySelector('.checkpoint-icon').innerHTML = '<i class="fas fa-check-circle" style="color: var(--success)"></i>';
    } else {
        cp1.querySelector('.checkpoint-icon').innerHTML = '<i class="far fa-circle"></i>';
    }

    if (progress >= 60) {
        cp2.classList.add('checkpoint-checked');
        cp2.style.borderLeft = '4px solid var(--success)';
        cp2.querySelector('.checkpoint-icon').innerHTML = '<i class="fas fa-check-circle" style="color: var(--success)"></i>';
    } else {
        cp2.querySelector('.checkpoint-icon').innerHTML = '<i class="far fa-circle"></i>';
    }

    if (progress >= 100) {
        cp3.classList.add('checkpoint-checked');
        cp3.style.borderLeft = '4px solid var(--success)';
        cp3.querySelector('.checkpoint-icon').innerHTML = '<i class="fas fa-check-circle" style="color: var(--success)"></i>';
    } else {
        cp3.querySelector('.checkpoint-icon').innerHTML = '<i class="far fa-circle"></i>';
    }
};

// Helper notification publisher
const triggerRouteStartNotification = (plate) => {
    // Disabled mock localStorage push. Real system would make a POST to /api/notifications here.
};
