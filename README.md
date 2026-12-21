# EcoPulse AI – Smart Personal Carbon Footprint Auditor 🌱

EcoPulse AI is a smart personal carbon footprint auditor platform that helps users calculate, track, and reduce their daily carbon emissions. Users can audit their lifestyle habits, view detailed analytics on an interactive dashboard, and receive AI-powered recommendations to live a greener and more sustainable life.

Instead of complex environmental reports, EcoPulse AI encourages eco-friendly living through simple tracking and smart AI insights.

---

## ✨ Features

* **User Authentication:** Secure user registration and login.
* **Carbon Footprint Calculator:** Easily calculate daily or monthly carbon emissions.
* **AI-Powered Auditor:** Get smart analysis and personalized eco-friendly tips using AI services.
* **Interactive Dashboard:** View your carbon audit results and track progress visually.
* **Profile Management:** Create and manage personal user profiles.
* **Responsive UI:** Clean and user-friendly interface built with Tailwind CSS.

---

## 🛠️ Tech Stack

### Frontend

* React.js
* React Router DOM
* Tailwind CSS
* Axios
* Vite

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* bcryptjs
* AI Service Integration

---

## 📂 Project Structure

```text
EcoPulse-AI--Smart-Personal-Carbon-Footprint-Auditor/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── app.js
│   │
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   └── my-app/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── components/
│       │   ├── constants/
│       │   ├── context/
│       │   ├── hooks/
│       │   ├── pages/
│       │   ├── services/
│       │   ├── App.css
│       │   ├── App.jsx
│       │   ├── index.css
│       │   └── main.jsx
│       │
│       ├── index.html
│       └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/saurabhrajput06/EcoPulse-AI--Smart-Personal-Carbon-Footprint-Auditor.git
```

Navigate to the project folder:

```bash
cd EcoPulse-AI--Smart-Personal-Carbon-Footprint-Auditor
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` directory and configure your environment variables according to your backend configuration.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
AI_API_KEY=your_ai_api_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the `my-app` folder inside `Frontend`:

```bash
cd Frontend/my-app
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🔄 How EcoPulse AI Works

1. Register or log in to your account.
2. Explore the Home Page and start your carbon footprint assessment.
3. Enter your daily lifestyle details (travel, energy use, food, etc.).
4. Submit your data to the AI-powered audit engine.
5. View your total carbon footprint score on the interactive dashboard.
6. Follow personalized AI tips to reduce your emissions and track your progress.

---

## 🎯 Project Objective

The main objective of EcoPulse AI is to raise awareness about personal carbon emissions and empower individuals to make sustainable choices.

It aims to make environmental tracking simple, accessible, and actionable for everyone.

---

## 🔮 Future Enhancements

* **Automatic Bill Scanning:** Users can upload a photo of their electricity or gas bill, allowing the app to automatically extract usage units without manual typing.
* **State-Wise & EV Support:** Add state-wise electricity rates, electric vehicle (EV) calculations, and solar panel savings for more accurate carbon footprint estimates.
* **AI Eco-Coach Chat:** Introduce an interactive AI chat assistant to answer daily questions about saving energy and reducing pollution.
* **Habit & Goal Tracking:** Save the eco-friendly tips users follow each month and display how much carbon they have reduced over time.
* **Community Leaderboard:** Enable friends, colleges, or offices to compare green scores and earn badges for lowering their carbon footprint.

---

## 👨‍💻 Developer

**Saurabh Rajput**

GitHub: https://github.com/saurabhrajput06

---

## 📄 License

This project is developed to promote environmental sustainability and awareness purposes.

⭐ If you like this project, consider giving it a star on GitHub!

**EcoPulse AI – Track Your Footprint, Save the Planet**
