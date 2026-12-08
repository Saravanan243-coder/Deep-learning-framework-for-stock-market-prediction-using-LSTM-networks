import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  RefreshCcw, 
  Activity, 
  Clock, 
  ChevronRight,
  BarChart3,
  BrainCircuit,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [symbol, setSymbol] = useState('AAPL');
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async (stockSymbol) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE}/stock/${stockSymbol}`);
      setData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch stock data. Ensure backend and ML services are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(symbol);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput) {
      setSymbol(searchInput.toUpperCase());
      fetchData(searchInput.toUpperCase());
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-primary/30">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-primary to-secondary rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              Antigravity <span className="text-primary">StockAI</span>
            </h1>
          </div>
          
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search stocks (e.g. TSLA, NVDA)..." 
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all placeholder:text-muted/50"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </form>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => fetchData(symbol)}
              className="p-2.5 hover:bg-white/5 rounded-xl transition-colors text-muted hover:text-white"
            >
              <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin text-primary' : ''}`} />
            </button>
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-2xl text-accent flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <Info className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Current Price" 
            value={data ? `$${data.currentPrice.toLocaleString()}` : '--'} 
            sub="Updated just now"
            icon={<Clock className="w-5 h-5" />}
          />
          <StatCard 
            title="Prediction (7D)" 
            value={data ? `$${data.predictedPrice.toLocaleString()}` : '--'} 
            sub={data ? `${data.trend === 'Bullish' ? '+' : '-'}${Math.abs(((data.predictedPrice - data.currentPrice) / data.currentPrice) * 100).toFixed(2)}% expected` : '--'}
            icon={<BrainCircuit className="w-5 h-5" />}
            highlight={data?.trend === 'Bullish' ? 'success' : 'accent'}
          />
          <StatCard 
            title="Trend" 
            value={data ? data.trend : '--'} 
            sub="Based on 1Y trends"
            icon={data?.trend === 'Bullish' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            highlight={data?.trend === 'Bullish' ? 'success' : 'accent'}
          />
          <StatCard 
            title="Model Confidence" 
            value={data ? data.confidence : '--'} 
            sub="Standard Linear Baseline"
            icon={<BarChart3 className="w-5 h-5" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 glass-card p-6 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-semibold mb-1">{symbol} Analytics</h2>
                <p className="text-muted text-sm">Historical price vs. linear regression baseline</p>
              </div>
              <div className="flex bg-white/5 p-1 rounded-xl">
                {['1H', '1D', '1W', '1M', '1Y'].map(t => (
                  <button key={t} className={`px-4 py-1.5 rounded-lg text-sm transition-all ${t === '1Y' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted hover:text-white'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 w-full h-full min-h-[400px]">
              {loading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <RefreshCcw className="w-10 h-10 animate-spin text-primary/20" />
                </div>
              ) : data ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.historicalData.concat(data.forecast.map(f => ({ ...f, isForecast: true })))}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="Date" 
                      hide={true}
                    />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      axisLine={false}
                      tickLine={false}
                      tick={{fill: '#94a3b8', fontSize: 12}}
                    />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="Close" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                      animationDuration={1500}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      fillOpacity={1} 
                      fill="url(#colorForecast)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted gap-4">
                  <BarChart3 className="w-12 h-12 opacity-20" />
                  <p>Search for a stock to see analytics</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Insights */}
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-primary" />
                ML Insights
              </h3>
              <div className="space-y-4">
                <InsightItem 
                  label="Daily Volatility" 
                  value="1.2%" 
                  desc="Higher than 30D average"
                />
                <InsightItem 
                  label="SMA(20) Crossover" 
                  value="Bullish Confirm" 
                  desc="Positive momentum detected"
                   highlight="success"
                />
                <InsightItem 
                  label="RSI Index" 
                  value="62" 
                  desc="Approaching overbought zone"
                />
              </div>
            </div>

            <div className="glass-card p-6 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
              <h3 className="text-lg font-semibold mb-2">Upgrade to Pro</h3>
              <p className="text-muted text-sm mb-6">Unlock LSTM Deep Learning models and real-time WebSocket updates.</p>
              <button className="w-full btn-primary flex items-center justify-center gap-2">
                Learn More <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon, highlight }) {
  const getHighlightClass = () => {
    if (highlight === 'success') return 'text-success';
    if (highlight === 'accent') return 'text-accent';
    return 'text-white';
  };

  return (
    <div className="glass-card p-6 group hover:border-primary/30 transition-all duration-500">
      <div className="flex items-center justify-between mb-4">
        <p className="text-muted text-sm font-medium">{title}</p>
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-muted group-hover:text-primary transition-colors">
          {icon}
        </div>
      </div>
      <h3 className={`text-2xl font-bold mb-1 ${getHighlightClass()}`}>{value}</h3>
      <p className="text-muted/60 text-xs">{sub}</p>
    </div>
  );
}

function InsightItem({ label, value, desc, highlight }) {
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted uppercase tracking-wider font-semibold">{label}</span>
        <span className={`text-sm font-bold ${highlight === 'success' ? 'text-success' : 'text-white'}`}>{value}</span>
      </div>
      <p className="text-[10px] text-muted/70">{desc}</p>
    </div>
  );
}

export default App;
