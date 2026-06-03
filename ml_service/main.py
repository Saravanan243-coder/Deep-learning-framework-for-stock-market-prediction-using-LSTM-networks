from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression
import os

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def calculate_indicators(df):
    # Simple Moving Averages
    df['SMA_20'] = df['Close'].rolling(window=20).mean()
    df['SMA_50'] = df['Close'].rolling(window=50).mean()
    
    # Relative Strength Index (RSI)
    delta = df['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['RSI'] = 100 - (100 / (1 + rs))
    
    return df.dropna()

@app.get("/")
def read_root():
    return {"message": "Stock Prediction ML Service is running"}

@app.get("/predict/{symbol}")
def get_prediction(symbol: str):
    try:
        # Fetch historical data
        ticker = yf.Ticker(symbol)
        df = ticker.history(period="1y")
        
        if df.empty:
            raise HTTPException(status_code=404, detail="Stock data not found")
        
        # Calculate Indicators
        df = calculate_indicators(df)
        
        # Simple Linear Regression for short-term prediction
        # Prepare data for training
        df['Date_Ordinal'] = pd.to_datetime(df.index).map(pd.Timestamp.toordinal)
        X = df[['Date_Ordinal']]
        y = df['Close']
        
        model = LinearRegression()
        model.fit(X, y)
        
        # Predict next 7 days
        last_date = pd.to_datetime(df.index[-1])
        future_dates = [last_date + timedelta(days=i) for i in range(1, 8)]
        future_ordinals = np.array([d.toordinal() for d in future_dates]).reshape(-1, 1)
        predictions = model.predict(future_ordinals)
        
        # Format results
        history = df[['Close']].tail(30).reset_index()
        history['Date'] = history['Date'].dt.strftime('%Y-%m-%d')
        
        current_price = float(df['Close'].iloc[-1])
        predicted_price = float(predictions[0])
        trend = "Bullish" if predicted_price > current_price else "Bearish"
        confidence = 0.85 # Placeholder for initial regression
        
        return {
            "symbol": symbol,
            "currentPrice": current_price,
            "predictedPrice": round(predicted_price, 2),
            "trend": trend,
            "confidence": f"{int(confidence * 100)}%",
            "historicalData": history.to_dict(orient='records'),
            "forecast": [
                {"date": d.strftime('%Y-%m-%d'), "price": round(p, 2)}
                for d, p in zip(future_dates, predictions)
            ]
        }
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
