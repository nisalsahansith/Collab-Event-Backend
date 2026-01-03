# Collab-Event Backend API 🚀

## 📌 Overview
This is the server-side application for the **Collab-Event** platform. It provides a RESTful API for user authentication, event management, and real-time communication. Built with **Node.js, Express, and TypeScript**, it utilizes **MongoDB** for data persistence and **Socket.io** for real-time chat features.

The backend is deployed securely on **Vercel** as serverless functions.

## 🔗 Live Base URL
**Production:** `https://collab-event-backend-splt.vercel.app`

---

## 🛠 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Runtime** | Node.js |
| **Framework** | Express.js |
| **Language** | TypeScript |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Real-time** | Socket.io |
| **Authentication** | JWT (JSON Web Tokens) |
| **File Storage** | Cloudinary |
| **Hosting** | Vercel |

---

## ⚙️ Local Installation & Setup

### 1. Prerequisites
Ensure you have the following installed:
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Account (Atlas) or local instance

### 2. Clone & Install
```bash
# Clone the repository
git clone [https://github.com/nisalsahansith/Collab-Event-Backend.git](https://github.com/nisalsahansith/Collab-Event-Backend.git)

# Navigate to directory
cd Collab-Event-Backend

# Install dependencies
npm install

```

### 3. Environment Variables

Create a `.env` file in the root directory and add the following keys:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/collab-event
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=30d

# Cloudinary (For Image Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional (For specific environments)
NODE_ENV=development

```

### 4. Run the Server

```bash
# Development Mode (with hot-reload)
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start Production Server
npm start

```

---

## 📂 Folder Structure

```bash
src/
├── config/         # DB connection and External service configs (Cloudinary)
├── controllers/    # Request logic & handlers
├── middleware/     # Auth checks, File uploads (Multer), Error handling
├── models/         # Mongoose Schemas (User, Post, Message)
├── routes/         # API Route definitions
├── services/       # Business logic helper functions
├── utils/          # Helper utilities
├── index.ts        # Entry point
└── vercel.json     # Vercel deployment configuration

```

---

## 📡 API Endpoints

### 🔐 Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Register a new user |
| `POST` | `/api/v1/auth/login` | Login user & get Token |
| `POST` | `/api/v1/auth/refresh-token` | Refresh Access Token |
| `POST` | `/api/v1/auth/logout` | Logout user |

### 👤 Users

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/users/profile` | Get current user profile |
| `PATCH` | `/api/v1/users/profile` | Update profile info |
| `GET` | `/api/v1/users/:id` | Get specific user details |

### 📝 Posts (Events)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/post` | Fetch all posts |
| `POST` | `/api/v1/post` | Create a new post |
| `GET` | `/api/v1/post/:id` | Get single post details |
| `DELETE` | `/api/v1/post/:id` | Delete a post |

### 💬 Messages (Chat)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/messages/chats` | Get list of user chats |
| `GET` | `/api/v1/messages/:id` | Get messages with a specific user |
| `POST` | `/api/v1/messages` | Send a message (HTTP fallback) |

### 🛡 Admin

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/admin/stats` | Get dashboard statistics |
| `GET` | `/api/v1/admin/users` | Get all users list |
| `PATCH` | `/api/v1/admin/users/:id/ban` | Ban/Unban user |
| `GET` | `/api/v1/admin/reports` | View reported content |

---

## 🚀 Deployment

This project is configured for **Vercel**.

1. **Push to GitHub.**
2. **Import Project** in Vercel.
3. **Add Environment Variables** in Vercel Settings.
4. **Deploy.**

*Note: The `vercel.json` file handles the routing to serverless functions.*

---

## 🤝 Contributing

1. Fork the repo.
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request.

---

**Developed by Nisal Sahansith**
