import { useState, useEffect } from "react";
import { Search, Bell, User, TrendingUp, TrendingDown, Star, MoreVertical, Eye, EyeOff, Menu, X, Check, Crown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BuySellAlerts } from "@/components/BuySellAlerts";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Python Backend API Configuration
const API_BASE_URL = "http://localhost:8000/api";

// Fetch with timeout - silently returns null on any error
function fetchWithTimeout(url: string, timeout = 5000): Promise<any> {
  return new Promise((resolve) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, timeout);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        clearTimeout(timeoutId);
        if (!response.ok) {
          resolve(null);
          return;
        }
        return response.json().then((data) => resolve(data)).catch(() => resolve(null));
      })
      .catch(() => {
        clearTimeout(timeoutId);
        resolve(null);
      });
  });
}

// API Helper Functions
async function fetchQuoteFromBackend(symbol: string): Promise<any> {
  const result = await fetchWithTimeout(`${API_BASE_URL}/quote/${symbol}`, 5000);

  if (result && result.status === "success") {
    return result.data;
  }
  return null;
}

async function fetchWatchlistFromBackend(symbols: string[]): Promise<any[]> {
  const symbolsStr = symbols.join(",");
  const result = await fetchWithTimeout(
    `${API_BASE_URL}/quotes?symbols=${symbolsStr}`,
    5000
  );

  if (result && result.status === "success") {
    return Object.values(result.data);
  }
  return [];
}

async function fetchChartFromBackend(
  symbol: string,
  period: string = "1mo",
  interval: string = "1d"
): Promise<any[]> {
  const result = await fetchWithTimeout(
    `${API_BASE_URL}/chart/${symbol}?period=${period}&interval=${interval}`,
    5000
  );

  if (result && result.status === "success") {
    return result.data;
  }
  return [];
}
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Mock candlestick data
const generateChartData = () => {
  const data = [];
  let price = 45000;
  const now = new Date();

  for (let i = 50; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 3600000);
    const variance = (Math.random() - 0.5) * 2000;
    const open = price;
    const close = price + variance;
    const high = Math.max(open, close) + Math.random() * 1000;
    const low = Math.min(open, close) - Math.random() * 1000;

    data.push({
      time: date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      open,
      close,
      high,
      low,
      volume: Math.floor(Math.random() * 100000) + 50000,
    });

    price = close;
  }
  return data;
};

interface Watchlist {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  favorite: boolean;
}

const DEFAULT_WATCHLIST: Watchlist[] = [
  { id: "1", symbol: "RELIANCE", name: "Reliance Industries", price: 2950.50, change: 65.20, changePercent: 2.26, favorite: true },
  { id: "2", symbol: "TCS", name: "Tata Consultancy Services", price: 3875.75, change: -125.30, changePercent: -3.13, favorite: true },
  { id: "3", symbol: "INFY", name: "Infosys Limited", price: 1680.45, change: 45.50, changePercent: 2.78, favorite: false },
  { id: "4", symbol: "HDFC", name: "HDFC Bank Limited", price: 1520.30, change: -42.50, changePercent: -2.72, favorite: false },
  { id: "5", symbol: "WIPRO", name: "Wipro Limited", price: 542.80, change: 15.20, changePercent: 2.88, favorite: false },
  { id: "6", symbol: "SBIN", name: "State Bank of India", price: 780.45, change: 25.30, changePercent: 3.35, favorite: false },
];

interface PricingTier {
  name: string;
  price: string;
  period: string;
  description: string;
  badge?: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  {
    name: "Basic",
    price: "Free",
    period: "Forever",
    description: "Perfect for getting started with NSE & BSE",
    features: [
      "Real-time NSE/BSE quotes",
      "Daily charts & candlesticks",
      "5 watchlist symbols",
      "Standard market data",
      "Mobile app access",
      "Market indices (NIFTY 50, SENSEX)",
    ],
    cta: "Current Plan",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "₹499",
    period: "/month",
    description: "For active NSE & BSE traders",
    badge: "Most Popular",
    features: [
      "Everything in Basic",
      "Advanced technical indicators",
      "Unlimited watchlist",
      "1-minute quote refresh",
      "Level 2 market depth (NSE)",
      "Advanced screening tools",
      "Priority support",
      "Desktop & mobile access",
      "Options chain analysis",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Premium",
    price: "₹1,499",
    period: "/month",
    description: "For professional traders & fund managers",
    features: [
      "Everything in Pro",
      "Real-time Level 2 & Level 3 data",
      "Advanced research & analysis tools",
      "REST & WebSocket API access",
      "Custom alerts & notifications",
      "Portfolio analytics",
      "Multi-account management",
      "Dedicated account manager",
      "Basket trading tools",
      "Advanced charting tools",
    ],
    cta: "Upgrade to Premium",
    highlighted: false,
  },
];

export default function Index() {
  const mockChartData = generateChartData();
  const [chartData, setChartData] = useState(mockChartData);
  const [watchlist, setWatchlist] = useState<Watchlist[]>(DEFAULT_WATCHLIST);
  const [selectedSymbol, setSelectedSymbol] = useState("RELIANCE");
  const [showPrices, setShowPrices] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );
  const [subscriptionOpen, setSubscriptionOpen] = useState(false);


  const toggleFavorite = (id: string) => {
    setWatchlist(
      watchlist.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item,
      ),
    );
  };

  const selectedWatchlistItem = watchlist.find((item) => item.symbol === selectedSymbol) || watchlist[0];

  // Fetch watchlist data on component mount
  useEffect(() => {
    const loadWatchlist = async () => {
      const symbols = DEFAULT_WATCHLIST.map((item) => item.symbol);
      const backendData = await fetchWatchlistFromBackend(symbols);

      if (backendData && backendData.length > 0) {
        // Backend data available - use it with favorites preserved
        const updatedWatchlist = backendData.map((item, index) => ({
          id: (index + 1).toString(),
          symbol: item.symbol,
          name: item.name,
          price: item.price,
          change: item.change,
          changePercent: item.changePercent,
          favorite: DEFAULT_WATCHLIST.find((w) => w.symbol === item.symbol)?.favorite || false,
        }));
        setWatchlist(updatedWatchlist);
      }
      // If no backend data, keep using DEFAULT_WATCHLIST (mock data)
    };

    loadWatchlist();
    // Refresh watchlist every 30 seconds only if backend is available
    const interval = setInterval(loadWatchlist, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch chart data when symbol changes
  useEffect(() => {
    const loadChartData = async () => {
      const backendData = await fetchChartFromBackend(selectedSymbol, "1mo", "1d");

      if (backendData && backendData.length > 0) {
        // Backend data available - use it
        setChartData(backendData);
      } else {
        // Backend not available - use mock data
        setChartData(mockChartData);
      }
    };

    loadChartData();
  }, [selectedSymbol, mockChartData]);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar - Markets Navigation */}
      <aside className={`${sidebarOpen ? "w-64" : "w-0"} fixed lg:relative z-40 h-screen lg:h-auto lg:z-auto transition-all duration-300 border-r border-border bg-card flex flex-col overflow-hidden`}>
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">IndiaTrader</h1>
              <p className="text-xs text-muted-foreground">NSE • BSE</p>
            </div>
          </div>
        </div>

        {/* Market Categories */}
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Watchlist</h3>
              <div className="space-y-2">
                {watchlist.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedSymbol(item.symbol)}
                    className={`w-full text-left px-3 py-2 rounded transition-colors ${
                      selectedSymbol === item.symbol
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{item.symbol}</span>
                      {item.favorite && <Star className="w-3 h-3 fill-current" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Indices & Markets</h3>
              <div className="space-y-2">
                {["NIFTY 50", "SENSEX", "MIDCAP", "NSE Stocks", "BSE Stocks", "Commodities"].map((market) => (
                  <button
                    key={market}
                    className="w-full text-left px-3 py-2 rounded text-muted-foreground hover:bg-secondary transition-colors"
                  >
                    {market}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Settings */}
        <div className="p-4 border-t border-border">
          <button className="w-full px-3 py-2 rounded text-muted-foreground hover:bg-secondary transition-colors text-left text-sm">
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-border bg-card px-8 flex items-center justify-between">
          {/* Title and Current Symbol */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-secondary rounded transition-colors lg:hidden"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div>
              <h2 className="text-2xl font-bold">{selectedSymbol}</h2>
              <p className="text-sm text-muted-foreground">{selectedWatchlistItem.name}</p>
            </div>
            <div className="hidden sm:flex items-baseline gap-2 ml-8">
              <span className="text-lg lg:text-2xl font-semibold">₹{selectedWatchlistItem.price.toFixed(2)}</span>
              <span
                className={`text-sm lg:text-lg font-semibold flex items-center gap-1 ${
                  selectedWatchlistItem.change >= 0 ? "text-gain" : "text-loss"
                }`}
              >
                {selectedWatchlistItem.change >= 0 ? "+" : ""}
                {selectedWatchlistItem.change.toFixed(2)} ({selectedWatchlistItem.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 lg:gap-4">
            {/* Search */}
            <div className="relative w-40 lg:w-64 hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search symbols..."
                className="pl-10 bg-secondary border-border"
              />
            </div>

            {/* Controls */}
            <button
              onClick={() => setSubscriptionOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary to-accent rounded text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Crown className="w-4 h-4" />
              Upgrade
            </button>
            <button className="p-2 hover:bg-secondary rounded transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
            </button>
            <button
              onClick={() => setShowPrices(!showPrices)}
              className="p-2 hover:bg-secondary rounded transition-colors"
            >
              {showPrices ? (
                <Eye className="w-5 h-5 text-muted-foreground" />
              ) : (
                <EyeOff className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
            <button className="p-2 hover:bg-secondary rounded transition-colors">
              <User className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row gap-4 p-2 lg:p-4">
          {/* Chart */}
          <div className="flex-1 flex flex-col bg-card rounded-lg border border-border overflow-hidden">
            {/* Chart Controls */}
            <div className="px-4 lg:px-6 py-3 lg:py-4 border-b border-border flex items-center justify-between overflow-x-auto">
              <div className="flex gap-2">
                {["1m", "5m", "15m", "1h", "4h", "1d", "1w", "1M"].map((timeframe) => (
                  <button
                    key={timeframe}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      timeframe === "1d"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {timeframe}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 rounded text-sm text-muted-foreground hover:bg-secondary transition-colors">
                  Indicators
                </button>
                <button className="px-3 py-1 rounded text-sm text-muted-foreground hover:bg-secondary transition-colors">
                  Tools
                </button>
              </div>
            </div>

            {/* Chart */}
            <div className="flex-1 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="time" stroke="#666" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#666" style={{ fontSize: "12px" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                    formatter={(value) =>
                      typeof value === "number" ? `₹${value.toFixed(2)}` : value
                    }
                  />
                  <Bar
                    dataKey="volume"
                    fill="#444"
                    opacity={0.3}
                  />
                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Sidebar - Watchlist */}
          <aside className="w-full lg:w-80 h-64 lg:h-auto bg-card rounded-lg border border-border flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-lg font-bold">Watchlist</h3>
            </div>

            {/* Watchlist Items */}
            <div className="flex-1 overflow-y-auto">
              {watchlist.map((item) => (
                <div
                  key={item.id}
                  className={`px-6 py-4 border-b border-border hover:bg-secondary transition-colors cursor-pointer ${
                    selectedSymbol === item.symbol ? "bg-primary/10" : ""
                  }`}
                  onClick={() => setSelectedSymbol(item.symbol)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold">{item.symbol}</h4>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.id);
                        }}
                        className="p-1 hover:bg-secondary rounded transition-colors"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            item.favorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    </div>
                    <button className="p-1 hover:bg-secondary rounded transition-colors">
                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{item.name}</p>
                      {showPrices && (
                        <p className="font-semibold">₹{item.price.toFixed(2)}</p>
                      )}
                    </div>
                    <div className="text-right">
                      {showPrices && (
                        <>
                          <p
                            className={`text-sm font-semibold ${
                              item.change >= 0 ? "text-gain" : "text-loss"
                            }`}
                          >
                            {item.change >= 0 ? "+" : ""}
                            {item.change.toFixed(2)}
                          </p>
                          <p
                            className={`text-xs font-semibold flex items-center justify-end gap-1 ${
                              item.change >= 0 ? "text-gain" : "text-loss"
                            }`}
                          >
                            {item.changePercent >= 0 ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : (
                              <TrendingDown className="w-3 h-3" />
                            )}
                            {Math.abs(item.changePercent).toFixed(2)}%
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border">
              <Button className="w-full">+ Add Symbol</Button>
            </div>
          </aside>
        </div>
      </div>

      {/* Subscription Panel Dialog */}
      <Dialog open={subscriptionOpen} onOpenChange={setSubscriptionOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-card border border-border">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold">Master Indian Markets with IndiaTrader</DialogTitle>
            <DialogDescription className="text-muted-foreground text-base">
              Trade NSE & BSE with powerful tools, real-time data, and advanced analysis. Choose your plan and start trading smarter
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
            {PRICING_TIERS.map((tier, index) => (
              <div
                key={index}
                className={`relative rounded-lg border-2 transition-all ${
                  tier.highlighted
                    ? "border-primary bg-primary/5 scale-105"
                    : "border-border hover:border-primary/50"
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-accent px-4 py-1 rounded-full text-xs font-bold text-primary-foreground">
                    {tier.badge}
                  </div>
                )}

                <div className="p-8">
                  {/* Plan Header */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{tier.description}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">{tier.price}</span>
                      {tier.price !== "Free" && (
                        <span className="text-muted-foreground">{tier.period}</span>
                      )}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button
                    className={`w-full py-3 rounded-lg font-semibold transition-all mb-8 ${
                      tier.highlighted
                        ? "bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90"
                        : "border border-primary text-primary hover:bg-primary/10"
                    }`}
                  >
                    {tier.cta}
                  </button>

                  {/* Features List */}
                  <div className="space-y-3">
                    {tier.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-gain flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-8 border-t border-border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <h4 className="font-semibold mb-2">Cancel Anytime</h4>
                <p className="text-sm text-muted-foreground">No long-term contracts or hidden fees</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">14-Day Free Trial</h4>
                <p className="text-sm text-muted-foreground">Try Pro or Premium risk-free</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Money-Back Guarantee</h4>
                <p className="text-sm text-muted-foreground">Full refund within 30 days</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
