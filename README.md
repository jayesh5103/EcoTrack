# EcoTrack – Waste Management & Real-Time Tracking Frontend (Phase 1)

This project contains the complete mobile-first responsive frontend UI and navigation for **EcoTrack – Smart Waste Collection & Real-Time Vehicle Tracking System**. 

The frontend represents a mock simulation of a smart city waste management application. It is designed to be packed into a native Android app in Phase 2 using Capacitor.

---

## 📂 Project Structure & Created Files

The repository is organized under a standard Capacitor-friendly layout:

```
ecotrack/
│
├── index.html                  # Splash, Onboarding Carousel & Role Selector
│
├── pages/
│   ├── home.html              # Dynamic Router (analyzes localStorage session)
│   ├── login.html             # Mock Login Form with quick credentials tooltip
│   ├── register.html          # Registration form for Citizen, Driver, Admin
│   ├── citizen-dashboard.html # Citizen Home panel, quick grids, pickup summary
│   ├── tracking.html          # Live SVG map tracker with path coordinate increments
│   ├── complaints.html        # Tabbed ticket submission form & history list
│   ├── schedule.html          # Ward-sorted collection calendars
│   ├── notifications.html     # Alert log filtered dynamically by role
│   ├── profile.html           # Settings, star rating form & dark theme switcher
│   ├── driver-dashboard.html  # Pilot console, vehicles logs, route checkpoints
│   └── admin-dashboard.html   # Admin desk, wards configure table, SVG tonnage graphs
│
├── css/
│   ├── style.css              # Main theme values, resets & desktop viewport framing
│   ├── components.css         # Buttons, card widgets, bottom navigation bars, toasts
│   └── responsive.css         # Keyframe animations, spin loaders & landscape adjustments
│
├── js/
│   ├── app.js                 # LocalStorage DB seeder, Toaster controller, clock synchronizer
│   ├── auth.js                # Forms checker, mock passwords verify & user redirects
│   ├── citizen.js             # SVG location updates, ETA counters, modal drawer
│   ├── driver.js              # Route simulator timer, checkpoints check status
│   └── admin.js               # Ward/Route creator tables, complaints statuses toggle
│
└── README.md                  # Operational documentation (This File)
```

---

## 🚀 How to Run the Frontend Locally

Since the application uses standard multi-page structures and `localStorage` cookies/API mechanisms, you must run it through a local HTTP server to avoid CORS constraints and page navigation limitations.

Use any of the following standard options:

### Option A: Python (Built-in)
Open a terminal in the project directory and run:
* **Python 3.x**: `python -m http.server 8000`
* **Python 2.x**: `python -m SimpleHTTPServer 8000`

Then open [http://localhost:8000](http://localhost:8000) in your web browser.

### Option B: Node.js / NPX (Zero Setup)
Open your terminal and run:
```bash
npx http-server -p 8000
```
Then open [http://localhost:8000](http://localhost:8000).

### Option C: VS Code Live Server
If using VS Code, install the extension **"Live Server"** by Ritwick Dey. Right-click on `index.html` and select **"Open with Live Server"**.

---

## 🧪 How to Test & Review (Interactive Workflows)

### 1. Viewport Emulation
To review the app, simulate a mobile device viewport in your browser:
1. Open [http://localhost:8000](http://localhost:8000) in **Chrome** or **Edge**.
2. Press `F12` to open Developer Tools.
3. Click the **Device Toggle Toolbar** icon (mobile/tablet icon) or press `Ctrl + Shift + M`.
4. Choose **iPhone 12 Pro** or **Pixel 7** from the top device list.

---

### 2. Testing Role-Based Workflows
For academic evaluation, use the pre-seeded credentials:
* **Citizen Account**: `citizen@ecotrack.com` / `password123`
* **Driver Account**: `driver@ecotrack.com` / `password123`
* **Admin Account**: `admin@ecotrack.com` / `password123`

#### Workflow A: Citizen Submits Complaint -> Admin Resolves
1. Navigate to **Login**, click the **Citizen** pre-fill link. Login.
2. Select **Complaints** -> **Raise Ticket**.
3. Choose a category (e.g. *Garbage Overflow*), describe the problem, and click **Submit Complaint**.
4. Log out (using the power icon in the header).
5. Login as **Admin** (`admin@ecotrack.com`).
6. Under the **Complaints Desk** tab, look for your newly submitted complaint ticket.
7. Change the status from `Pending` to `In Progress` or `Resolved` using the dropdown, input a comment, and click **Save**.
8. Log out, and log back in as **Citizen**.
9. Select **Complaints** -> **Ticket History**. Click on your ticket card to view the dynamic stepper updated to **Resolved** with the Officer's comment!

#### Workflow B: Driver Broadcasts Location -> Citizen Tracks Live
1. Login as **Driver** (`driver@ecotrack.com`).
2. On the dashboard, click **Start Collection Route**. 
3. You will notice the status change to *Broadcasting GPS* and the progress bar updating in intervals.
4. Log out (or open citizen dashboard in another browser tab).
5. Login as **Citizen** (`citizen@ecotrack.com`).
6. Select **Track Vehicle**. You will see the truck marker moving along the green line route in real-time, accompanied by a counting-down ETA!
7. Once the driver finishes the route, both consoles will report the status as **Completed**.

---

## 📱 How to Run the Android App (Simple Daily Process)

Since the Android project is already set up, you only need to follow these easy steps to open and run the app on an emulator or your phone:

### 1. Sync any changes
If you made any changes to your HTML, CSS, or JS files, synchronize them with the Android project by running:
```bash
npx cap sync
```

### 2. Open Android Studio
To launch the project in Android Studio, run:
```bash
npx cap open android
```

### 3. Run the App
Once Android Studio opens:
1. Wait for it to finish "syncing" or "indexing" (watch the progress bar at the bottom right).
2. Select your Android Emulator or connected physical device from the device dropdown at the top.
3. Click the green **Play (Run)** button to launch the app!

*(Note: If you haven't installed the project dependencies yet, run `npm install` first.)*

---

## 🛠️ (Optional) How the Web App was Initially Converted to Android

Capacitor makes it extremely easy to convert this HTML/CSS/JS web asset structure into a fully functional native Android `.apk` package. The following steps **have already been completed** for this project, but are kept here for reference:

### 1. Initialize Node Package Manager
In the project directory root, run:
```bash
npm init -y
```

### 2. Install Capacitor Core & Command Line Interface
Install Capacitor as developer dependencies:
```bash
npm install @capacitor/core
npm install -D @capacitor/cli
```

### 3. Initialize Capacitor
Initialize Capacitor with your project properties. Set the web asset directory to `./` (current directory, or if you compile files, use your distribution path).
```bash
npx cap init "EcoTrack" "com.ecotrack.app" --web-dir="."
```

### 4. Install the Android Platform Library
Install the Android SDK integration wrapper:
```bash
npm install @capacitor/android
```

### 5. Add Android Project Build Assets
Generate the native Android studio folder structure:
```bash
npx cap add android
```
