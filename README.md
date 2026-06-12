# HealthBot Pro 🩺

Welcome to **HealthBot Pro**, a full-stack, AI-powered health monitoring and assistance application. It provides users with an empathetic chatbot companion, symptom tracking with automated AI diagnostics, a wellness index dashboard, medication adherence tracking, and interactive health trend visualizations.

---

## 📂 Project Structure

```
healthbot/
├── backend/                  # Flask REST API
│   ├── models/
│   │   ├── chatbot.py        # OpenAI Chatbot integration with mock fallback
│   │   └── symptom_analyzer.py # Structured JSON symptom reports
│   ├── routes/
│   │   ├── auth_routes.py    # Login, Registration, JWT authentication
│   │   ├── chat_routes.py    # Conversation routes & database history
│   │   └── health_routes.py  # Symptom logs, medication checklists, and scores
│   ├── app.py                # Main Flask entry point
│   ├── database.py           # SQLAlchemy SQLite schema and operations
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # Environment config template
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx     # Auth login/signup with profiles
│   │   │   ├── DashboardPage.jsx # Health Score Circle, Symptom Form, Medications
│   │   │   ├── ChatPage.jsx      # Dynamic chat bubbles and question chips
│   │   │   └── HistoryPage.jsx   # Recharts Line Chart and logs feed
│   │   ├── App.jsx           # App layout, Router, and Sidebar navigation
│   │   └── index.css         # Custom font (Outfit) and Tailwind import
│   └── package.json          # Frontend packages (Lucide, Recharts, Axios, Tailwind)
├── notebooks/
│   └── data_analysis.ipynb   # Wellness data analysis and visualization notebook
└── README.md                 # Project guide (this file)
```

---

## 🚀 Getting Started

### 1. Backend Service Setup

To set up the Flask API:
1. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment (recommended):
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables in `.env` (the SQLite database `health.db` will be created automatically):
   - Modify the `OPENAI_API_KEY` if you have a key, or leave it as default to run in **Mock Fallback Mode** (the app provides realistic, simulated AI wellness responses without an active billing key!).
5. Start the backend server:
   ```bash
   python app.py
   ```
   *The server runs locally at `http://localhost:5000`.*

---

### 2. Frontend React Setup

We have configured the frontend to resolve dependencies and import Tailwind CSS. To launch the React application:
1. Open a new terminal and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Start the development server:
   ```bash
   npm start
   ```
   *The web application will automatically open in your browser at `http://localhost:3000`.*

---

### 3. Data Analysis Notebook

To view and run the analytics:
1. Navigate to the `notebooks/` folder:
   ```bash
   cd notebooks
   ```
2. Launch Jupyter Notebook or VS Code Jupyter:
   ```bash
   jupyter notebook
   ```
3. Open `data_analysis.ipynb` and run all cells to generate synthetic logs, plot severity charts, and evaluate medication compliance correlations.

---

## ✨ Key Features

- **Empathetic Chatbot**: Talk to a conversational assistant with a profile-context booster (sends age and symptoms to customize LLM guidelines). Includes clickable suggestion chips to fast-track queries.
- **Dynamic Wellness Index**: A beautiful circular score index that grades the user's health from 10-100 based on symptom frequency, log severity, and medication adherence.
- **Symptom Assessor**: Check off logged symptoms with a severity slider. It generates a detailed triage report displaying *Possible Causes*, *Triage Level* (Low/Medium/High), *Self-Care Steps*, and *Doctor Checklist Questions*.
- **Interactive Recharts Trends**: Check out a chronological line chart of symptom severity levels over time. Expand any log card to inspect old AI diagnostics.
- **Medications Manager**: Checkbox log for active daily prescriptions.
- **Secure Profiles**: Session-persistent login and signup with age and demographic data collection.
