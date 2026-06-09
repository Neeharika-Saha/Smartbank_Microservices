# SmartBank Microservices

SmartBank is a modern, secure, and full-featured retail banking application designed using a **Microservices Architecture** with **Spring Boot 3**, **Spring Cloud**, **PostgreSQL**, and **React 19 (Vite + Tailwind CSS)**.

The system supports standard banking operations (deposits, withdrawals, fund transfers), robust authentication (JWT), dynamic email notifications via SMTP, security features like account locking/blocking by administrators, and a dedicated customer support ticketing helpdesk.

---

## 🏛️ System Architecture Diagram

```
                 +-----------------------+
                 |   React Frontend SPA  |
                 |      (Port 5173)      |
                 +-----------+-----------+
                             | (REST API Calls)
                             v
                 +-----------------------+
                 |  Spring Cloud Gateway | <-----+ (Service Discovery)
                 |      (Port 8080)      |       |
                 +-----------+-----------+       |
                             |                   |
        +--------------------+-------------------+--------------------+
        |                    |                   |                    |
        v                    v                   v                    v
+---------------+    +---------------+    +---------------+    +--------------+
| Auth Service  |    | User Service  |    | Account Serv. |    | Transact. S. |
|  (Port 8081)  |    |  (Port 8082)  |    |  (Port 8083)  |    | (Port 8084)  |
+-------+-------+    +-------+-------+    +-------+-------+    +-------+------+
        |                    |                    |                    |
        v (PostgreSQL)       v (PostgreSQL)       v (PostgreSQL)       v (PostgreSQL)
  smartbank_auth       smartbank_user      smartbank_account    smartbank_trans
```

---

## 🛠️ Microservices Directory & Port Map

| Port | Service Name | DB Schema | Key Responsibility / Feature |
| :--- | :--- | :--- | :--- |
| **8761** | **Eureka Server** | *None* | Service Registry & Discovery |
| **8080** | **API Gateway** | *None* | Routing, global CORS, JWT security filter & header injection |
| **8081** | **Auth Service** | `smartbank_auth` | User registration, login token generation, and password OTP recovery |
| **8082** | **User Service** | `smartbank_user` | User profiles, Support Desk ticket processing, and Notification Hub (SMTP) |
| **8083** | **Account Service**| `smartbank_account`| Bank accounts ledger (SAVINGS/CURRENT), balance operations, status toggle |
| **8084** | **Transaction Service**| `smartbank_transaction`| Transfer, deposit, and withdraw operations (uses Saga compensating transactions) |
| **5173** | **Vite Frontend** | *None* | React 19 Single Page App dashboard, inbox notifications, and support center |

---

## 🌟 Key Features Implemented

1. **Compensating Transactions (Saga Pattern)**: Ensures database consistency during inter-service fund transfers. If crediting the destination account fails, the system automatically reverses the debit from the source account.
2. **Notification Hub (Gmail SMTP)**: Centralized notification engine inside the User Service sends actual real-time emails to clients when transactions happen, registrations succeed, or support inquiries are raised.
3. **Forgot Password OTP Recovery**: Authenticated code generator sends a 6-digit verification code to the registered email for password recovery.
4. **Admin Dashboard Controls**: Admins can block or activate bank accounts in real-time to immediately freeze credit/debit capabilities.
5. **Customer Help Desk**: Front-end help desk allowing guests or users to submit tickets directly to support mailboxes (`sahaneeharika2@gmail.com`) with auto-receipt confirmations sent to users.

---

## 🚀 Getting Started

### Prerequisites
- **Java 17**
- **Node.js (v18+)**
- **PostgreSQL Database Server**
- **Maven**

### 1. Database Initialization
Create the following PostgreSQL databases:
```sql
CREATE DATABASE smartbank_auth;
CREATE DATABASE smartbank_user;
CREATE DATABASE smartbank_account;
CREATE DATABASE smartbank_transaction;
```

### 2. Backend Configurations
Set up SMTP and Database credentials in the sub-services `src/main/resources/application.properties` configuration files:
- **Auth Service**: Configure PostgreSQL connection.
- **User Service**: Configure PostgreSQL connection + your SMTP credentials:
  ```properties
  spring.mail.host=smtp.gmail.com
  spring.mail.port=587
  spring.mail.username=sahaneeharika2@gmail.com
  spring.mail.password=qgzl pgka peah odlj
  spring.mail.properties.mail.smtp.auth=true
  spring.mail.properties.mail.smtp.starttls.enable=true
  ```

### 3. Run the Backend
From the root directory (`smartbank_backend`), run Maven wrapper:
```bash
# Clean and compile packages
mvn clean install

# Run microservices in this order:
# 1. Eureka Server (eureka-server)
# 2. API Gateway (api-gateway)
# 3. Auth Service (auth-service)
# 4. User Service (user-service)
# 5. Account Service (account-service)
# 6. Transaction Service (transaction-service)
```

### 4. Run the Frontend
Navigate to the frontend directory (`smartbank_frontend`):
```bash
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🔒 Default Credentials
- **Admin Username**: `admin`
- **Admin Password**: `admin123`
