# Things Finder 🔍

A full-stack application for reporting and finding lost/found items with authentication, role-based access control, and ticket-based claim verification system.

![Things Finder](https://img.shields.io/badge/Things-Finder-6366f1?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

## ✨ Features

- 🔐 **Authentication System** - User registration and login with JWT
- 👥 **Role-Based Access Control (RBAC)** - Users and Administrators with different permissions
- 📝 **Report Items** - Report missing or found items with photos, descriptions, and locations
- 🔍 **Smart Filtering** - Filter items by status (Missing, Found, Resolved) and category
- 🔎 **Search Functionality** - Search through items by name, description, or location
- 🎫 **Ticket System** - Raise claims with proof of ownership
- ✅ **Admin Verification** - Admins can verify claims and update item status
- 🎨 **Interactive UI** - Modern, responsive design with smooth animations
- 📱 **Mobile Responsive** - Works seamlessly on all device sizes

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **React Toastify** - Toast notifications
- **CSS3** - Styling with custom animations

## 📁 Project Structure

```
thingsfinder/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── middleware/
│   │   ├── auth.js            # Authentication middleware
│   │   └── upload.js          # File upload middleware
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Item.js            # Item model
│   │   └── Ticket.js          # Ticket model
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── items.js           # Items routes
│   │   └── tickets.js         # Tickets routes
│   ├── uploads/               # Uploaded files
│   ├── .env                   # Environment variables
│   ├── .env.example           # Example env file
│   ├── seed.js                # Database seeder
│   ├── server.js              # Entry point
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.js
│   │   │   ├── ItemCard.js
│   │   │   ├── Modal.js
│   │   │   ├── Loading.js
│   │   │   ├── PrivateRoute.js
│   │   │   └── AdminRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js # Auth state management
│   │   ├── pages/             # Page components
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── ItemDetail.js
│   │   │   ├── ReportItem.js
│   │   │   ├── MyItems.js
│   │   │   ├── MyTickets.js
│   │   │   ├── AdminDashboard.js
│   │   │   └── Profile.js
│   │   ├── utils/
│   │   │   └── api.js         # Axios instance
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css          # Global styles
│   └── package.json
└── README.md
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local installation or MongoDB Atlas account) - [Download](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### Step 1: Clone/Navigate to the project
```bash
cd thingsfinder
```

### Step 2: Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# The .env file is already created with default values
# Edit .env if you need to change MongoDB URI or JWT secret

# (Optional) Seed the database with sample data
npm run seed

# Start the backend server (development mode with auto-reload)
npm run dev

# OR start in production mode
npm start
```

The backend server will start on **http://localhost:5000**

### Step 3: Setup Frontend

```bash
# Open a new terminal window/tab
# Navigate to frontend directory from project root
cd frontend

# Install dependencies
npm install

# Start the frontend development server
npm start
```

The frontend will start on **http://localhost:3000** and automatically open in your browser.

### Step 4: Access the Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5001/api |
| API Health Check | http://localhost:5001/api/health |

## 👤 Demo Credentials

After running the seed script (`npm run seed` in backend), you can use these accounts:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@thingsfinder.com | admin123 |
| **User** | john@example.com | password123 |

## 📚 API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update profile | Private |

### Items
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/items` | Get all items (with filters) | Public |
| GET | `/api/items/:id` | Get single item | Public |
| GET | `/api/items/my-items` | Get user's items | Private |
| POST | `/api/items` | Create new item | Private |
| PUT | `/api/items/:id` | Update item | Private (Owner/Admin) |
| DELETE | `/api/items/:id` | Delete item | Private (Owner/Admin) |

### Tickets
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/tickets` | Get tickets | Private |
| GET | `/api/tickets/:id` | Get single ticket | Private |
| POST | `/api/tickets` | Create claim ticket | Private |
| PUT | `/api/tickets/:id` | Update ticket status | Admin |
| DELETE | `/api/tickets/:id` | Delete ticket | Private |

## 📖 Usage Guide

### For Users:
1. **Register/Login** - Create an account or sign in
2. **Browse Items** - View all reported items on the home page
3. **Filter & Search** - Use filters (Missing/Found/Resolved) and search to find items
4. **Report Missing Item** - Click "Report Item" → Select "Missing" → Fill details
5. **Report Found Item** - Click "Report Item" → Select "Found" → Fill details
6. **Claim an Item** - When you find your missing item, click "Claim This Item" and submit proof of ownership
7. **Track Claims** - View your submitted claims in "My Tickets"

### For Admins:
1. **Access Admin Dashboard** - Click "Admin" in the navigation
2. **Review Tickets** - View pending claims from users
3. **Verify Claims** - Review proof and approve/reject claims
4. **Manage Items** - View and delete any items
5. **When Approved** - Item status automatically changes to "Resolved"

## 🎨 UI Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Smooth Animations** - Fade-in, slide-in, and hover effects
- **Toast Notifications** - Success/error feedback messages
- **Loading States** - Custom loading spinners
- **Filter Badges** - Color-coded status badges (Red: Missing, Blue: Found, Green: Resolved)
- **Modal Dialogs** - For claims and confirmations
- **Image Upload Preview** - See images before uploading

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/thingsfinder
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### Frontend (optional .env)
```env
REACT_APP_API_URL=http://localhost:5001/api
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally, or
- Use MongoDB Atlas and update the `MONGODB_URI` in `.env`

### Port Already in Use
- Change the PORT in backend `.env` file
- Or kill the process using the port: `lsof -ti:5001 | xargs kill`

### CORS Issues
- The backend is configured to accept requests from any origin
- If issues persist, check the `cors` middleware in `server.js`

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ for helping people find their lost items
