# 💊 MediTrack – Medicine Inventory Management System

## 📌 Project Overview

MediTrack is a web-based Medicine Inventory Management System designed to simplify medicine stock management, supplier management, and expiry tracking.

The application helps users manage medicine records, monitor available stock, identify low-stock medicines, and receive alerts for medicines approaching their expiry dates.

## 🎯 Objectives

- Manage medicine inventory efficiently.
- Track medicine quantities and prices.
- Monitor medicine expiry dates.
- Manage supplier information.
- Display inventory statistics through a dashboard.
- Store application data securely using PostgreSQL.

## ✨ Features

### 1. User Authentication
- User registration and login.
- Password protection.
- JWT-based authentication.

### 2. Dashboard
- Total medicines.
- Total stock quantity.
- Low-stock alerts.
- Expiring medicines.
- Recent medicine activity.

### 3. Medicine Management
- Add new medicines.
- View medicine details.
- Update medicine information.
- Delete medicine records.
- Search medicines.

### 4. Supplier Management
- Add suppliers.
- View supplier details.
- Edit supplier information.
- Delete supplier records.

### 5. Expiry Management
- Track medicine expiry dates.
- Identify medicines expiring within 30 days.
- Display expiry alerts.

### 6. Reports
- Inventory statistics and stock information.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| Supabase PostgreSQL | Database |
| JWT | Authentication |
| Git & GitHub | Version control |
| Netlify | Frontend deployment |
| Render | Backend deployment |

## 📂 Project Structure

```text
Medi_track/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── medicines.html
│   ├── add-medicine.html
│   ├── edit-medicine.html
│   ├── suppliers.html
│   ├── reports.html
│   ├── profile.html
│   │
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   │
│   └── js/
│       ├── config.js
│       ├── auth.js
│       ├── dashboard.js
│       ├── medicines.js
│       ├── suppliers.js
│       ├── reports.js
│       └── profile.js
│
├── backend/
│   ├── server.js
│   ├── database-postgres.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── medicines.js
│   │   ├── suppliers.js
│   │   └── dashboard.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- npm
- Supabase account
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/jayanthiyadav/MediTrack.git
cd Medi_track
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
DATABASE_URL=your_supabase_database_url
JWT_SECRET=your_secret_key
FRONTEND_URL=https://medi-tra.netlify.app
```

Keep your `.env` file private. Never upload database credentials or secret keys to GitHub.

### Step 4: Start Backend

```bash
npm start
```

Backend runs locally at:

```text
http://localhost:5000
```

### Step 5: Run Frontend

Open the frontend using VS Code Live Server or another static web server.

## 🌐 Live Application

**Frontend:** https://medi-tra.netlify.app

**Backend:** https://meditrack-jjdb.onrender.com

## 🗄️ Database

MediTrack uses Supabase PostgreSQL to store application data.

Main database tables:

- `users`
- `medicines`
- `suppliers`

## 🔐 Security

- JWT-based user authentication.
- Password hashing.
- Protected API routes.
- Environment variables for sensitive credentials.
- User-specific inventory records.

## 🚀 Future Enhancements

- PDF inventory reports.
- Advanced medicine search and filtering.
- Supplier purchase history.
- Notification system for expiry alerts.
- Advanced analytics and visual charts.
- Role-based access management.

## 👩‍💻 Developer

**Project Name:** MediTrack

**Developer:** Jayanthi

**GitHub:** https://github.com/jayanthiyadav

## 📄 License

This project is developed for educational and academic purposes.
