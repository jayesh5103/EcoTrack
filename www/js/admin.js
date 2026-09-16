/* 
   EcoTrack Officer & Administrative Operations JS
   Orchestrates counters arithmetic, management tables (Wards, Routes, Vehicles),
   complaints dispatcher logic, broadcast notifications, and SVG metrics charts.
*/

document.addEventListener('DOMContentLoaded', () => {
    // Authenticate Admin
    const currentUser = checkAuth('admin');
    if (!currentUser) return;

    // Set Admin Officer Profile name
    const adminNameEl = document.getElementById('adminOfficerName');
    if (adminNameEl) {
        adminNameEl.textContent = currentUser.name;
    }

    // Sync theme
    const savedTheme = localStorage.getItem('ecotrack_theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);

    // Initial load: Stats, Management Lists, Reports
    syncAdminDashboard();

    // Bind Forms
    const addWardForm = document.getElementById('addWardForm');
    if (addWardForm) addWardForm.addEventListener('submit', addWardAction);

    const addRouteForm = document.getElementById('addRouteForm');
    if (addRouteForm) addRouteForm.addEventListener('submit', addRouteAction);

    const broadcastForm = document.getElementById('broadcastForm');
    if (broadcastForm) broadcastForm.addEventListener('submit', broadcastNotificationAction);
});

// Sync stats counters and lists
const syncAdminDashboard = () => {
    // 1. Fetch from localStorage
    const users = JSON.parse(localStorage.getItem('ecotrack_users') || '[]');
    const vehicles = JSON.parse(localStorage.getItem('ecotrack_vehicles') || '[]');
    const complaints = JSON.parse(localStorage.getItem('ecotrack_complaints') || '[]');

    const citizensCount = users.filter(u => u.role === 'citizen').length;
    const driversCount = users.filter(u => u.role === 'driver').length;
    const vehiclesActive = vehicles.filter(v => v.active).length;

    const pendingComplaintsCount = complaints.filter(c => c.status === 'Pending').length;
    const resolvedComplaintsCount = complaints.filter(c => c.status === 'Resolved').length;

    // 2. Set stats in DOM
    const elCitizens = document.getElementById('statCitizens');
    const elDrivers = document.getElementById('statDrivers');
    const elVehicles = document.getElementById('statVehicles');
    const elPending = document.getElementById('statPending');
    const elResolved = document.getElementById('statResolved');

    if (elCitizens) elCitizens.textContent = citizensCount;
    if (elDrivers) elDrivers.textContent = driversCount;
    if (elVehicles) elVehicles.textContent = `${vehiclesActive}/${vehicles.length}`;
    if (elPending) elPending.textContent = pendingComplaintsCount;
    if (elResolved) elResolved.textContent = resolvedComplaintsCount;

    // 3. Render Management Tabs
    renderWardsTable();
    renderRoutesTable();
    renderCitizensTable(users.filter(u => u.role === 'citizen'));
    renderDriversTable(users.filter(u => u.role === 'driver'), vehicles);
    renderVehiclesTable(vehicles);
    renderAdminComplaints(complaints);
};

// 1. WARDS MANAGEMENT
const renderWardsTable = () => {
    const tableBody = document.getElementById('wardsTableBody');
    if (!tableBody) return;

    if (!localStorage.getItem('ecotrack_wards')) {
        const defaultWards = [
            { id: 'W04', name: 'Ward 4 (Kothrud)', population: '45,000', supervisor: 'Inspector K. Patil' },
            { id: 'W09', name: 'Ward 9 (Aundh)', population: '38,000', supervisor: 'Inspector A. Joshi' },
            { id: 'W12', name: 'Ward 12 (Shivajinagar)', population: '52,000', supervisor: 'Inspector S. Shinde' }
        ];
        localStorage.setItem('ecotrack_wards', JSON.stringify(defaultWards));
    }

    const wards = JSON.parse(localStorage.getItem('ecotrack_wards'));
    tableBody.innerHTML = wards.map(w => `
        <tr>
            <td><strong>${w.id}</strong></td>
            <td>${w.name}</td>
            <td>${w.supervisor}</td>
            <td><button class="btn btn-outline" style="padding: 4px 8px; font-size:11px; width:auto;" onclick="deleteWard('${w.id}')"><i class="fas fa-trash-alt" style="color:var(--danger)"></i></button></td>
        </tr>
    `).join('');
};

const addWardAction = (e) => {
    e.preventDefault();
    const id = document.getElementById('wardId').value.trim().toUpperCase();
    const name = document.getElementById('wardName').value.trim();
    const supervisor = document.getElementById('wardSupervisor').value.trim();

    if (!id || !name || !supervisor) return;

    const wards = JSON.parse(localStorage.getItem('ecotrack_wards'));
    if (wards.some(w => w.id === id)) {
        showToast('Ward ID already exists', 'warning');
        return;
    }

    wards.push({ id, name, population: '30,000', supervisor });
    localStorage.setItem('ecotrack_wards', JSON.stringify(wards));
    showToast('Ward added successfully', 'success');

    // Clear inputs
    document.getElementById('wardId').value = '';
    document.getElementById('wardName').value = '';
    document.getElementById('wardSupervisor').value = '';

    syncAdminDashboard();
};

const deleteWard = (id) => {
    let wards = JSON.parse(localStorage.getItem('ecotrack_wards'));
    wards = wards.filter(w => w.id !== id);
    localStorage.setItem('ecotrack_wards', JSON.stringify(wards));
    showToast(`Ward ${id} deleted`, 'info');
    syncAdminDashboard();
};

// 2. ROUTES MANAGEMENT
const renderRoutesTable = () => {
    const tableBody = document.getElementById('routesTableBody');
    if (!tableBody) return;

    if (!localStorage.getItem('ecotrack_routes')) {
        const defaultRoutes = [
            { id: 'R04', name: 'Ward 4 Green Line', startPoint: 'Depot', vehicleId: 'V01', stops: '12 Bin Stops' },
            { id: 'R09', name: 'Ward 9 North Loop', startPoint: 'Transit Station', vehicleId: 'V02', stops: '18 Bin Stops' }
        ];
        localStorage.setItem('ecotrack_routes', JSON.stringify(defaultRoutes));
    }

    const routes = JSON.parse(localStorage.getItem('ecotrack_routes'));
    tableBody.innerHTML = routes.map(r => `
        <tr>
            <td><strong>${r.id}</strong></td>
            <td>${r.name}</td>
            <td>${r.vehicleId}</td>
            <td><button class="btn btn-outline" style="padding: 4px 8px; font-size:11px; width:auto;" onclick="deleteRoute('${r.id}')"><i class="fas fa-trash-alt" style="color:var(--danger)"></i></button></td>
        </tr>
    `).join('');
};

const addRouteAction = (e) => {
    e.preventDefault();
    const id = document.getElementById('routeId').value.trim().toUpperCase();
    const name = document.getElementById('routeName').value.trim();
    const vehicleId = document.getElementById('routeVehicle').value;

    if (!id || !name) return;

    const routes = JSON.parse(localStorage.getItem('ecotrack_routes'));
    if (routes.some(r => r.id === id)) {
        showToast('Route ID already exists', 'warning');
        return;
    }

    routes.push({ id, name, startPoint: 'Depot Gate', vehicleId, stops: '10 Stops' });
    localStorage.setItem('ecotrack_routes', JSON.stringify(routes));
    showToast('Route created successfully', 'success');

    document.getElementById('routeId').value = '';
    document.getElementById('routeName').value = '';

    syncAdminDashboard();
};

const deleteRoute = (id) => {
    let routes = JSON.parse(localStorage.getItem('ecotrack_routes'));
    routes = routes.filter(r => r.id !== id);
    localStorage.setItem('ecotrack_routes', JSON.stringify(routes));
    showToast(`Route ${id} removed`, 'info');
    syncAdminDashboard();
};

// 3. CITIZENS LIST
const renderCitizensTable = (citizens) => {
    const tableBody = document.getElementById('citizensTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = citizens.map(c => `
        <tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.address}</td>
            <td>${c.phone}</td>
        </tr>
    `).join('');
};

// 4. DRIVERS LIST
const renderDriversTable = (drivers, vehicles) => {
    const tableBody = document.getElementById('driversTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = drivers.map(d => {
        const vehicle = vehicles.find(v => v.id === d.vehicleId);
        return `
            <tr>
                <td><strong>${d.name}</strong></td>
                <td>${d.license}</td>
                <td>${vehicle ? vehicle.plate : 'Unassigned'}</td>
            </tr>
        `;
    }).join('');
};

// 5. VEHICLES LIST
const renderVehiclesTable = (vehicles) => {
    const tableBody = document.getElementById('vehiclesTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = vehicles.map(v => `
        <tr>
            <td><strong>${v.id}</strong></td>
            <td>${v.plate}</td>
            <td><span class="badge ${v.active ? 'badge-success' : 'badge-danger'}">${v.active ? 'Active' : 'Down'}</span></td>
            <td>
                <select class="form-input" style="padding: 4px 8px; font-size:12px; width:auto; border-radius: 4px;" onchange="toggleVehicleActive('${v.id}', this.value)">
                    <option value="true" ${v.active ? 'selected' : ''}>Active</option>
                    <option value="false" ${!v.active ? 'selected' : ''}>Down</option>
                </select>
            </td>
        </tr>
    `).join('');
};

const toggleVehicleActive = (id, activeVal) => {
    const vehicles = JSON.parse(localStorage.getItem('ecotrack_vehicles') || '[]');
    const index = vehicles.findIndex(v => v.id === id);
    if (index !== -1) {
        vehicles[index].active = activeVal === 'true';
        localStorage.setItem('ecotrack_vehicles', JSON.stringify(vehicles));
        showToast(`Vehicle ${id} availability toggled`, 'success');
        syncAdminDashboard();
    }
};

// 6. COMPLAINTS RESOLUTION PANEL
const renderAdminComplaints = (complaints) => {
    const listBody = document.getElementById('adminComplaintsList');
    if (!listBody) return;

    if (complaints.length === 0) {
        listBody.innerHTML = '<p class="text-center" style="font-size:13px; color:var(--text-muted); padding: 16px;">No registered tickets.</p>';
        return;
    }

    listBody.innerHTML = complaints.map(c => {
        let badgeClass = 'badge-warning';
        if (c.status === 'Resolved') badgeClass = 'badge-success';
        if (c.status === 'In Progress') badgeClass = 'badge-info';

        return `
            <div class="card" style="border-left: 4px solid var(--border-dark);">
                <div class="flex-row space-between">
                    <span class="badge ${badgeClass}">${c.status}</span>
                    <span style="font-size:11px; color:var(--text-muted);">${c.date}</span>
                </div>
                <div>
                    <h4 style="font-size:14px; font-weight:700;">${c.category} (Ref: ${c.id})</h4>
                    <p style="font-size:12px; color:var(--text-secondary); margin-top:3px;">Reporter: ${c.name} (${c.phone})</p>
                    <p style="font-size:12px; color:var(--text-primary); margin-top:6px; line-height:1.4; background-color:var(--bg-app); padding:8px; border-radius:4px;">${c.desc}</p>
                </div>
                
                <!-- Action Row to dispatch or resolve -->
                <div class="flex-row space-between" style="border-top:1px solid var(--border); padding-top:8px; gap: 8px;">
                    <select class="form-input" style="padding: 6px 8px; font-size:12px; width:auto; border-radius:4px; height:32px;" onchange="dispatchComplaintStatus('${c.id}', this.value)">
                        <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                        <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                    <input type="text" placeholder="Resolution comments..." class="form-input" style="flex:1; height:32px; font-size:12px; padding: 4px 8px; border-radius:4px;" id="comments-${c.id}" value="${c.comments || ''}">
                    <button class="btn btn-primary" style="width:auto; height:32px; font-size:11px; padding:0 12px; border-radius:4px;" onclick="saveComplaintComments('${c.id}')">Save</button>
                </div>
            </div>
        `;
    }).reverse().join('');
};

const dispatchComplaintStatus = (id, newStatus) => {
    const complaints = JSON.parse(localStorage.getItem('ecotrack_complaints') || '[]');
    const index = complaints.findIndex(c => c.id === id);
    if (index !== -1) {
        complaints[index].status = newStatus;
        localStorage.setItem('ecotrack_complaints', JSON.stringify(complaints));
        showToast(`Complaint ${id} set to ${newStatus}`, 'success');

        // Publish Alert Notification
        publishAlertToCitizen(
            `Ticket Update: ${id}`,
            `Your complaint regarding "${complaints[index].category}" has been updated to "${newStatus}".`,
            newStatus === 'Resolved' ? 'success' : 'info'
        );

        syncAdminDashboard();
    }
};

const saveComplaintComments = (id) => {
    const commentVal = document.getElementById(`comments-${id}`).value.trim();
    if (!commentVal) {
        showToast('Please insert resolution comments.', 'warning');
        return;
    }

    const complaints = JSON.parse(localStorage.getItem('ecotrack_complaints') || '[]');
    const index = complaints.findIndex(c => c.id === id);
    if (index !== -1) {
        complaints[index].comments = commentVal;
        localStorage.setItem('ecotrack_complaints', JSON.stringify(complaints));
        showToast(`Comments saved for ${id}`, 'success');
        syncAdminDashboard();
    }
};

// 7. BROADCAST ALERT SYSTEM
const broadcastNotificationAction = (e) => {
    e.preventDefault();
    const title = document.getElementById('broadcastTitle').value.trim();
    const body = document.getElementById('broadcastBody').value.trim();

    if (!title || !body) return;

    publishAlertToCitizen(title, body, 'warning');

    showToast('Alert broadcasted to all citizens!', 'success');

    document.getElementById('broadcastTitle').value = '';
    document.getElementById('broadcastBody').value = '';
};

// Publish Helper
const publishAlertToCitizen = (title, body, type = 'info') => {
    const notifs = JSON.parse(localStorage.getItem('ecotrack_notifications') || '[]');
    const newNotif = {
        id: `N${100 + notifs.length + 1}`,
        title,
        body,
        time: 'Just now',
        type,
        read: false,
        role: 'citizen'
    };
    notifs.push(newNotif);
    localStorage.setItem('ecotrack_notifications', JSON.stringify(notifs));
};
