# Stock Forecast Dashboard

This project is a full-stack web application that fetches real-time stock data, analyzes trends using Machine Learning, and displays insights through an interactive React dashboard.

## 🚀 Tech Stack

- **Frontend:** React.js, Tailwind CSS, Recharts, Framer Motion
- **Backend:** Node.js, Express, Axios
- **ML Service:** Python, FastAPI, Scikit-learn, yfinance, Pandas
- **Database:** MongoDB (Optional/Ready)

## 🛠️ Installation & Setup

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- npm

### 2. Setup ML Service
```bash
cd ml_service
pip install -r requirements.txt
python main.py
```

### 3. Setup Backend
```bash
cd server
npm install
node index.js
```

### 4. Setup Frontend
```bash
cd client
npm install
npm run dev
```

## 📈 ML Approach
- **Baseline:** Linear Regression for short-term price forecasting.
- **Indicators:** SMA (20, 50), RSI, and Volatility analysis.
- **Data Source:** real-time historical data via Yahoo Finance API.

## 🎨 UI Features
- **Glassmorphism Design:** Modern transparent cards with blur effects.
- **Interactive Charts:** Historical price vs. ML forecast overlays.
- **Real-time Insights:** Automated trend detection (Bullish/Bearish).
