/* 
   EcoTrack Citizen Operations Controller
   Manages complaint submissions, SVG map vehicle positioning,
   ETA counters, rating stars, and local dark-mode settings storage.
*/

document.addEventListener('DOMContentLoaded', () => {
    // Authenticate Citizen
    const currentUser = checkAuth('citizen');
    if (!currentUser) return;

    // Display Citizen profile name across headers
    const citizenNameEl = document.getElementById('citizenName');
    if (citizenNameEl) {
        citizenNameEl.textContent = currentUser.name;
    }

    // Toggle settings page theme switch
    const darkThemeToggle = document.getElementById('darkThemeToggle');
    if (darkThemeToggle) {
        // Read active theme
        const savedTheme = localStorage.getItem('ecotrack_theme') || 'light';
        darkThemeToggle.checked = savedTheme === 'dark';
        document.body.setAttribute('data-theme', savedTheme);

        darkThemeToggle.addEventListener('change', (e) => {
            const newTheme = e.target.checked ? 'dark' : 'light';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('ecotrack_theme', newTheme);
            showToast(`Switched to ${newTheme} mode`, 'success');
        });
    } else {
        // Sync theme on other screens
        const savedTheme = localStorage.getItem('ecotrack_theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
    }

    // 1. DASHBOARD OVERVIEW INITIALIZATION
    initCitizenDashboard();

    // 2. LIVE VEHICLE TRACKING SIMULATION
    initVehicleTracker();

    // 3. COMPLAINTS LIST AND FORM HANDLERS
    initComplaintsManager();

    // 4. FEEDBACK RATING STARS
    initFeedbackStars();
});

// CITIZEN DASHBOARD LOGIC
const initCitizenDashboard = async () => {
    const dashboardStats = document.getElementById('citizenDashboardStats');
    if (!dashboardStats) return;

    const truckStatusEl = document.getElementById('dashboardTruckStatus');
    const truckEtaEl = document.getElementById('dashboardTruckEta');
    const truckBtnEl = document.getElementById('dashboardTrackBtn');

    // Fetch live vehicle status from backend
    try {
        const vehicleRes = await fetch(`${API_BASE_URL}/vehicles/V01`, {
            headers: { 'Bypass-Tunnel-Reminder': 'true' }
        });
        if (vehicleRes.ok) {
            const activeVehicle = await vehicleRes.json();
            if (truckStatusEl && truckEtaEl) {
                truckStatusEl.textContent = activeVehicle.status;
                if (activeVehicle.status === 'On Route') {
                    truckStatusEl.className = 'badge badge-info';
                    truckEtaEl.textContent = '8 - 12 mins away';
                    if (truckBtnEl) truckBtnEl.innerHTML = 'Track Vehicle <i class="fas fa-location-arrow"></i>';
                } else if (activeVehicle.status === 'Completed') {
                    truckStatusEl.className = 'badge badge-success';
                    truckEtaEl.textContent = 'Collected Today';
                    if (truckBtnEl) truckBtnEl.innerHTML = 'View Report <i class="fas fa-check-double"></i>';
                } else {
                    truckStatusEl.className = 'badge badge-warning';
                    truckEtaEl.textContent = 'Starts at 09:00 AM';
                    if (truckBtnEl) truckBtnEl.innerHTML = 'Set Alert <i class="fas fa-bell"></i>';
                }
            }
        }
    } catch (err) {
        console.warn('Could not load vehicle status:', err);
    }

    // Populate recent complaint preview from backend
    const recentComplaintEl = document.getElementById('dashboardRecentComplaint');
    if (recentComplaintEl) {
        try {
            const user = getCurrentUser();
            const cRes = await fetch(`${API_BASE_URL}/complaints?phone=${user.phone}`, {
                headers: { 'Bypass-Tunnel-Reminder': 'true' }
            });
            if (cRes.ok) {
                const citizenComplaints = await cRes.json();
                if (citizenComplaints.length > 0) {
                    const recent = citizenComplaints[citizenComplaints.length - 1];
                    let statusBadge = 'badge-warning';
                    if (recent.status === 'Resolved') statusBadge = 'badge-success';
                    if (recent.status === 'In Progress') statusBadge = 'badge-info';
                    recentComplaintEl.innerHTML = `
                        <div class="list-item" onclick="location.href='complaints.html'">
                            <div class="list-item-content">
                                <div class="list-item-icon"><i class="fas fa-exclamation-triangle" style="color: var(--danger)"></i></div>
                                <div class="list-item-details">
                                    <h4>${recent.category}</h4>
                                    <p>Ref: #${recent.id} &bull; ${recent.date}</p>
                                </div>
                            </div>
                            <span class="badge ${statusBadge}">${recent.status}</span>
                        </div>
                    `;
                } else {
                    recentComplaintEl.innerHTML = `<p class="text-center" style="font-size: 13px; color: var(--text-muted); padding: 12px 0;">No recent complaints.</p>`;
                }
            }
        } catch (err) {
            console.warn('Could not load recent complaint:', err);
        }
    }
};

// Leaflet LIVE MAP SIMULATOR via WebSockets
const initVehicleTracker = () => {
    const mapArea = document.getElementById('trackingMapArea');
    if (!mapArea) return;

    const trackingEtaText = document.getElementById('trackingEtaText');
    const trackingStatusText = document.getElementById('trackingStatusText');
    const trackingProgressFill = document.getElementById('trackingProgressFill');

    // Init Leaflet map
    let citizenMap = null;
    let truckMarker = null;
    
    if (typeof L !== 'undefined' && document.getElementById('map')) {
        citizenMap = L.map('map').setView([18.5204, 73.8567], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(citizenMap);
    }

    const updateTruckOnMap = (progValue, status, lat, lon) => {
        if (citizenMap && lat && lon) {
            if (!truckMarker) {
                // Initialize marker if first time
                truckMarker = L.marker([lat, lon]).addTo(citizenMap);
            } else {
                truckMarker.setLatLng([lat, lon]);
            }
            citizenMap.setView([lat, lon], 16);
        }

        if (trackingEtaText) {
            if (status === 'Completed' || progValue >= 100) {
                trackingEtaText.textContent = 'Arrived';
            } else {
                // Mock ETA based on progress
                let rem = 100 - progValue;
                trackingEtaText.textContent = `${Math.max(1, Math.floor(rem/5))} mins`;
            }
        }
        if (trackingProgressFill) {
            trackingProgressFill.style.width = `${progValue}%`;
        }
        
        if (trackingStatusText) {
            if (status === 'On Route') {
                trackingStatusText.innerHTML = '<span class="pulse-container" style="display:inline-block; vertical-align:middle; margin-right:4px;"><span class="pulse-ring"></span><span class="pulse-dot"></span></span> On Route';
                trackingStatusText.className = 'badge badge-info';
            } else {
                trackingStatusText.textContent = status;
                trackingStatusText.className = status === 'Completed' ? 'badge badge-success' : 'badge badge-warning';
            }
        }
    };

    // Connect to STOMP WebSockets
    const socket = new SockJS(`${API_BASE_URL.replace('/api', '')}/ws-ecotrack`);
    const stompClient = Stomp.over(socket);
    
    stompClient.connect({}, function (frame) {
        console.log('Connected to Live Tracking: ' + frame);
        
        stompClient.subscribe('/topic/tracking', function (message) {
            const liveData = JSON.parse(message.body);
            if (liveData.id === 'V01') {
                updateTruckOnMap(liveData.routeProgress, liveData.status, liveData.latitude, liveData.longitude);
            }
        });
    });

    // Default static state before socket pushes anything
    updateTruckOnMap(0, 'Waiting for driver', 18.5204, 73.8567);
};

// COMPLAINTS MANAGEMENT
const initComplaintsManager = () => {
    const registerComplaintForm = document.getElementById('registerComplaintForm');
    const complaintsList = document.getElementById('complaintsList');

    // Capacitor Plugins Setup
    const btnTakePhoto = document.getElementById('btnTakePhoto');
    const btnGetLocation = document.getElementById('btnGetLocation');
    
    if (btnTakePhoto) {
        btnTakePhoto.addEventListener('click', async () => {
            try {
                if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Camera) {
                    const Camera = window.Capacitor.Plugins.Camera;
                    const image = await Camera.getPhoto({
                        quality: 90,
                        allowEditing: false,
                        resultType: 'base64' // Using base64 to send with form
                    });
                    
                    const imgData = 'data:image/jpeg;base64,' + image.base64String;
                    document.getElementById('complaintPhotoData').value = imgData;
                    
                    // Show preview
                    const previewContainer = document.getElementById('photoPreviewContainer');
                    const preview = document.getElementById('photoPreview');
                    preview.src = imgData;
                    previewContainer.style.display = 'block';
                    
                    showToast('Photo captured successfully', 'success');
                } else {
                    showToast('Camera plugin not available. Use gallery attach.', 'warning');
                }
            } catch (err) {
                console.error('Camera error:', err);
                showToast('Failed to take photo', 'danger');
            }
        });
    }

    if (btnGetLocation) {
        btnGetLocation.addEventListener('click', async () => {
            try {
                if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation) {
                    const Geolocation = window.Capacitor.Plugins.Geolocation;
                    const position = await Geolocation.getCurrentPosition();
                    
                    document.getElementById('complaintLocationLat').value = position.coords.latitude;
                    document.getElementById('complaintLocationLng').value = position.coords.longitude;
                    
                    document.getElementById('locationStatus').textContent = `Location captured: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`;
                    showToast('Location captured', 'success');
                } else {
                    showToast('Geolocation plugin not available', 'warning');
                }
            } catch (err) {
                console.error('Location error:', err);
                showToast('Failed to get location', 'danger');
            }
        });
    }

    // Submit new complaint
    if (registerComplaintForm) {
        registerComplaintForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const category = document.getElementById('complaintCategory').value;
            const ward = document.getElementById('complaintWard').value;
            const desc = document.getElementById('complaintDesc').value.trim();
            const imageFile = document.getElementById('complaintImage').files[0];
            const photoData = document.getElementById('complaintPhotoData').value;
            const lat = document.getElementById('complaintLocationLat').value;
            const lng = document.getElementById('complaintLocationLng').value;

            if (!desc) {
                showToast('Please describe the problem.', 'warning');
                return;
            }

            const formData = new FormData();
            formData.append('category', category);
            formData.append('ward', ward);
            formData.append('description', desc);
            formData.append('citizenName', getCurrentUser().name);
            formData.append('citizenPhone', getCurrentUser().phone);
            
            if (lat && lng) {
                formData.append('latitude', lat);
                formData.append('longitude', lng);
            }
            
            if (photoData) {
                formData.append('photoBase64', photoData);
            } else if (imageFile) {
                formData.append('image', imageFile);
            }

            try {
                const response = await fetch(`${API_BASE_URL}/complaints`, {
                    method: 'POST',
                    headers: { 'Bypass-Tunnel-Reminder': 'true' },
                    body: formData
                });
                
                if (response.ok) {
                    const saved = await response.json();
                    showToast(`Complaint registered successfully! Ticket ID: ${saved.id}`, 'success');
                    document.getElementById('complaintDesc').value = '';
                    if (document.getElementById('complaintImage')) {
                        document.getElementById('complaintImage').value = '';
                    }
                    setTimeout(() => window.location.href = 'complaints.html', 1000);
                } else {
                    showToast('Failed to register complaint. Try again.', 'danger');
                }
            } catch (err) {
                showToast('Network error while saving complaint.', 'danger');
            }
        });
    }

    // Populate List
    if (complaintsList) {
        const user = getCurrentUser();
        fetch(`${API_BASE_URL}/complaints?phone=${user.phone}`, {
            headers: { 'Bypass-Tunnel-Reminder': 'true' }
        })
            .then(res => res.json())
            .then(citizenComplaints => {
                if (citizenComplaints.length === 0) {
                    complaintsList.innerHTML = `
                        <div style="text-align: center; padding: 32px 16px;">
                            <i class="fas fa-clipboard-list" style="font-size: 48px; color: var(--text-muted); margin-bottom: 12px;"></i>
                            <p style="color: var(--text-secondary);">No complaints logged.</p>
                        </div>
                    `;
                    return;
                }
                
                // Keep local copy for modal
                window._cachedComplaints = citizenComplaints;

                complaintsList.innerHTML = citizenComplaints.map(c => {
                    let badgeClass = 'badge-warning';
                    if (c.status === 'Resolved') badgeClass = 'badge-success';
                    if (c.status === 'In Progress') badgeClass = 'badge-info';
                    
                    const baseUrl = API_BASE_URL.replace('/api', '');
                    const imgHtml = c.imageUrl ? `<img src="${baseUrl}${c.imageUrl}" style="max-width: 100%; border-radius: 8px; margin-top: 8px;">` : '';

                    return `
                        <div class="card" onclick="openComplaintDetails('${c.id}')">
                            <div class="flex-row space-between">
                                <span class="badge ${badgeClass}">${c.status}</span>
                                <span style="font-size: 12px; color: var(--text-secondary);">${c.date}</span>
                            </div>
                            <div>
                                <h4 style="font-size: 15px; font-weight: 700;">${c.category}</h4>
                                <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.4; margin-top: 4px;">
                                    ${c.description.length > 80 ? c.description.substring(0, 80) + '...' : c.description}
                                </p>
                                ${imgHtml}
                            </div>
                            <div class="flex-row space-between" style="border-top: 1px solid var(--border); padding-top: 8px; font-size: 12px; color: var(--text-muted); margin-top: 12px;">
                                <span>Ticket ID: <strong>${c.id}</strong></span>
                                <span>View Details <i class="fas fa-chevron-right" style="font-size: 10px;"></i></span>
                            </div>
                        </div>
                    `;
                }).reverse().join('');
            });
    }
};

// Complaint Detail Modal Trigger
const openComplaintDetails = (complaintId) => {
    const complaints = window._cachedComplaints || [];
    // Note: complaintId is Long in backend so it's a number, but in JS it might be passed as string.
    const complaint = complaints.find(c => c.id == complaintId);

    if (!complaint) return;

    // Build modal markup dynamically
    let modal = document.getElementById('complaintDetailModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'complaintDetailModal';
        modal.className = 'modal-overlay';
        document.querySelector('.device-screen').appendChild(modal);
    }

    let stepperStatusClass1 = 'completed';
    let stepperStatusClass2 = complaint.status !== 'Pending' ? 'active' : '';
    let stepperStatusClass3 = complaint.status === 'Resolved' ? 'active' : '';

    if (complaint.status === 'Resolved') {
        stepperStatusClass2 = 'completed';
        stepperStatusClass3 = 'completed';
    } else if (complaint.status === 'In Progress') {
        stepperStatusClass2 = 'active';
    }

    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Complaint Status</h3>
                <button class="btn-close" onclick="closeModal('complaintDetailModal')">&times;</button>
            </div>
            <div class="flex-column" style="gap: 16px;">
                <div style="background-color: var(--border); padding: 12px; border-radius: var(--radius-sm);">
                    <div class="flex-row space-between m-b-8">
                        <span style="font-weight: 700; font-size: 14px; color: var(--text-primary);">${complaint.category}</span>
                        <span style="font-size: 11px; color: var(--text-muted);">${complaint.id}</span>
                    </div>
                    <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.4;">${complaint.description}</p>
                </div>

                <!-- Stepper Progress -->
                <div class="stepper">
                    <div class="stepper-item ${stepperStatusClass1}">
                        <div class="stepper-badge"><i class="fas fa-check"></i></div>
                        <div class="stepper-title">Registered</div>
                        <div class="stepper-desc">Logged on ${complaint.date}</div>
                    </div>
                    <div class="stepper-item ${stepperStatusClass2}">
                        <div class="stepper-badge">${complaint.status === 'Resolved' || complaint.status === 'In Progress' ? '<i class="fas fa-truck-moving"></i>' : '2'}</div>
                        <div class="stepper-title">In Progress</div>
                        <div class="stepper-desc">Assigned to Collection Wing</div>
                    </div>
                    <div class="stepper-item ${stepperStatusClass3}">
                        <div class="stepper-badge">${complaint.status === 'Resolved' ? '<i class="fas fa-check-double"></i>' : '3'}</div>
                        <div class="stepper-title">Resolved</div>
                        <div class="stepper-desc">${complaint.adminComments || 'Resolution comments pending'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    modal.classList.add('active');
};

const closeModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
};

// FEEDBACK AND RATING SYSTEM
const initFeedbackStars = () => {
    const starContainer = document.getElementById('feedbackStars');
    const feedbackForm = document.getElementById('feedbackForm');

    if (!starContainer) return;

    const stars = starContainer.querySelectorAll('i');
    let selectedRating = 0;

    stars.forEach(star => {
        // Hover highlights
        star.addEventListener('mouseover', () => {
            const rating = parseInt(star.getAttribute('data-val'));
            highlightStars(rating);
        });

        // Mouse out resets to selected rating
        star.addEventListener('mouseout', () => {
            highlightStars(selectedRating);
        });

        // Click selects rating
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.getAttribute('data-val'));
            highlightStars(selectedRating);
            showToast(`Selected rating: ${selectedRating} Stars`, 'info');
        });
    });

    const highlightStars = (rating) => {
        stars.forEach(star => {
            const starVal = parseInt(star.getAttribute('data-val'));
            if (starVal <= rating) {
                star.classList.add('fas');
                star.classList.remove('far');
                star.style.color = '#F59E0B'; // Amber star color
            } else {
                star.classList.remove('fas');
                star.classList.add('far');
                star.style.color = 'var(--text-muted)';
            }
        });
    };

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const comments = document.getElementById('feedbackComments').value.trim();

            if (selectedRating === 0) {
                showToast('Please select a star rating first.', 'warning');
                return;
            }

            // Save rating representation in local logs
            const ratings = JSON.parse(localStorage.getItem('ecotrack_feedback') || '[]');
            ratings.push({
                rating: selectedRating,
                comments,
                date: new Date().toISOString().split('T')[0]
            });
            localStorage.setItem('ecotrack_feedback', JSON.stringify(ratings));

            showToast('Feedback submitted! Thank you for rating.', 'success');
            
            // Clear inputs
            selectedRating = 0;
            highlightStars(0);
            document.getElementById('feedbackComments').value = '';

            setTimeout(() => {
                window.location.href = 'citizen-dashboard.html';
            }, 1000);
        });
    }
};
