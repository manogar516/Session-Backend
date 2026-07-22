# DataVault - Full-Stack MongoDB Atlas Text Entry Web App

A clean, modern, mobile-first full-stack web application built with **Node.js, Express, and MongoDB Atlas**. Users can save text entries to a cloud database and view them on a dynamic data feed sorted by newest entries first.

---

## 🛠️ Technology Stack
- **Backend**: Node.js, Express.js, Mongoose, dotenv, cors
- **Database**: MongoDB Atlas
- **Frontend**: Mobile-first Responsive HTML5, Custom Glassmorphic CSS, Vanilla JavaScript (ES6+), FontAwesome Icons

---

## 📁 Project Structure
```text
├── models/
│   └── Entry.js          # Mongoose schema for text entries
├── public/
│   ├── index.html        # Main HTML layout with Form & Feed views
│   ├── styles.css        # Glassmorphism & mobile-first styling
│   └── app.js            # Client-side API integration & UI logic
├── .env                  # Environment configuration (MongoDB URI, Port)
├── .gitignore            # Git ignore rules
├── package.json          # Dependencies & npm scripts
├── server.js             # Express application & API routes
└── README.md             # Instructions & documentation
```

---

## 🚀 Setup & Installation Instructions

### 1. Prerequisite
Ensure you have **Node.js** (v14+ recommended) installed on your machine.

### 2. Environment Configuration
Create a `.env` file in the project root directory with the following variables:

```env
PORT=5000
MONGODB_URI="mongodb://manogar:m4juk6xuxte7jzu@ac-sm0sxxa-shard-00-00.z5cuwmw.mongodb.net:27017,ac-sm0sxxa-shard-00-01.z5cuwmw.mongodb.net:27017,ac-sm0sxxa-shard-00-02.z5cuwmw.mongodb.net:27017/?ssl=true&replicaSet=atlas-1sq6vy-shard-0&authSource=admin&appName=GirlyStore"
```

### 3. Install Dependencies
Run the following command in your terminal to install the required packages (`express`, `mongoose`, `dotenv`, `cors`):

```bash
npm install
```

### 4. Start the Server
Run the Express server using `npm start` or `node server.js`:

```bash
npm start
```

Or for automatic reloads in development:

```bash
npm run dev
```

Once running, access the web app in your browser at:
`http://localhost:5000`

---

## 🔌 API Documentation

### `POST /api/entries`
- **Description**: Validates and saves a new text entry to MongoDB Atlas.
- **Request Body**:
  ```json
  {
    "content": "Sample text entry content"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "message": "Text entry saved successfully!",
    "data": {
      "_id": "669ba43b1234567890abcdef",
      "content": "Sample text entry content",
      "createdAt": "2026-07-20T18:30:00.000Z"
    }
  }
  ```

### `GET /api/entries`
- **Description**: Fetches all text entries from MongoDB Atlas, sorted by newest first (`createdAt: -1`).
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "669ba43b1234567890abcdef",
        "content": "Sample text entry content",
        "createdAt": "2026-07-20T18:30:00.000Z"
      }
    ]
  }
  ```

### `DELETE /api/entries/:id`
- **Description**: Deletes a specific entry by MongoDB `_id`.
- **Response**: `200 OK`

---

## ✨ Features
- **MongoDB Atlas Integration**: Reliable database connection error handling & success logs.
- **Tabbed Interface**: Seamless switching between **New Entry (Form View)** and **Saved Feed (Data View)**.
- **Visual Feedback**: Real-time validation messages, loading spinners, and character counters.
- **Dynamic Feed**: Responsive cards display saved entries with human-readable timestamps and search filtering.
- **Mobile-First Design**: Glassmorphic UI with vibrant gradients and micro-interactions optimized for all screen sizes.
