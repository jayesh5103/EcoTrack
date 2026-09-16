# EcoTrack – Java Spring Boot Backend (Phase 2)

Backend service for **EcoTrack – Smart Waste Collection & Real-Time Vehicle Tracking System**.

---

## 📋 Prerequisites & Versions

| Component | Required Version | Installed / Configured |
|-----------|------------------|------------------------|
| **Java (JDK)** | Java 17 LTS or higher | Java 17 (Checked on system) |
| **Maven** | Maven 3.8+ (or use included `mvnw.cmd`) | Maven Wrapper 3.9.6 |
| **MySQL Server** | MySQL 8.0+ | MySQL Community Server |
| **Spring Boot** | 3.2.5 | 3.2.5 |

---

## 🗄️ MySQL Database Setup

### Step 1: Open MySQL Command Line Client or Workbench
Log in with your MySQL root account:
```bash
mysql -u root -p
```

### Step 2: Create Database
Run the following SQL statement:
```sql
CREATE DATABASE IF NOT EXISTS ecotrack_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> **Note:** The Spring Boot backend is configured with `createDatabaseIfNotExist=true`, so it will automatically attempt to create the database if permissions permit.

---

## ⚙️ Database Configuration

Configuration is located in `src/main/resources/application.properties`.

By default, it uses:
- **URL**: `jdbc:mysql://localhost:3306/ecotrack_db`
- **Username**: `root`
- **Password**: *(empty by default)*

### Option A: Set Environment Variables (Recommended)
Set environment variables in your terminal before running:
```powershell
# Windows PowerShell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

### Option B: Modify `application.properties` Directly
Update the values in `src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

---

## 🚀 How to Run the Spring Boot Backend

Navigate to the `backend/` directory:

```bash
cd backend
```

### Using Maven Wrapper (No Maven installation required):

**On Windows:**
```cmd
.\mvnw.cmd clean compile
.\mvnw.cmd spring-boot:run
```

**Using Global Maven (if installed):**
```bash
mvn clean compile
mvn spring-boot:run
```

### Package into Executable JAR:
```cmd
.\mvnw.cmd clean package -DskipTests
java -jar target/ecotrack-backend-0.0.1-SNAPSHOT.jar
```

---

## 🌐 Endpoints & Testing

### Base Backend URL
```text
http://localhost:8080
```

### Health Check & Test Endpoint
```text
GET http://localhost:8080/api/test
```

**Expected JSON Response (`200 OK`):**
```json
{
  "service": "EcoTrack - Smart Waste Collection & Real-Time Vehicle Tracking System",
  "message": "EcoTrack Backend is running successfully",
  "status": "UP"
}
```

---

## 📮 How to Test with Postman

1. Open **Postman**.
2. Click **New** -> **HTTP Request**.
3. Set the HTTP Method to **`GET`**.
4. Enter Request URL: **`http://localhost:8080/api/test`**.
5. Click **Send**.
6. Verify status code is **`200 OK`** and JSON response body matches the output above.

---

## 🔒 CORS Configuration

CORS is globally enabled in `com.ecotrack.config.CorsConfig` for:
- `http://localhost:8000` (Phase 1 Frontend Live Server)
- `http://127.0.0.1:8000`
- `capacitor://localhost` (Capacitor Android Mobile App)
