import { useState, useEffect } from "react";
import ComparisonChart from "../components/ComparisonChart";
import { Box, Chip, Typography, Tabs, Tab, Paper, Alert } from "@mui/material";
import SearchBar from "../components/SearchBar";

const MAX_STOCKS = 3;
const periods = ["1d", "1wk", "1mo", "3mo", "1y", "max"];

export default function ComparisonPage() {
    const [symbols, setSymbols] = useState([]);
    const [period, setPeriod] = useState("1mo");
    const [seriesData, setSeriesData] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState("");

    const handleAddStock = (stock) => {
        if (symbols.some(s => s.symbol === stock.symbol)) return; // Prevent duplicates
        if (symbols.length >= MAX_STOCKS) return; // Limit to 3 stocks
        setSymbols(prev => [...prev, { symbol: stock.symbol, name: stock.shortName || stock.symbol }]);
    }

    const handleRemoveStock = (symbol) => {
        // Remove stock from symbols and seriesData
        setSymbols(prev => prev.filter(s => s.symbol !== symbol));
        setSeriesData(prev => prev.filter(s => s.symbol !== symbol));
    }

    useEffect(() => {
        // Empty data if no symbols selected
        if (symbols.length === 0) {
            setSeriesData([]);
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            setError("");

            try {
                // Fetch price history for selected stocks
                const results = await Promise.all(
                    symbols.map(async ({ symbol }) => {
                        const response = await fetch(`http://localhost:5000/api/stock/${encodeURIComponent(symbol)}?period=${encodeURIComponent(period)}`);
                        const data = await response.json();
                        if (!response.ok) throw new Error(`Failed to fetch data for ${symbol}: ${data.error || response.statusText}`);
                        // Return symbol and price history for chart
                        return { symbol, priceHistory: data?.results?.[0]?.priceHistory || [] };
                    })
                );
                setSeriesData(results);
            } catch (error) {
                setError(error.message || "An error occurred while fetching data.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [symbols, period]);

    // Render comparison chart with fetched data
    return (
        <Box sx={{ px: { xs: 1, sm: 4, md: 16 }, mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Stock Comparison
            </Typography>

            {symbols.length < MAX_STOCKS ? (
                <Box sx={{ mb: 2 }}>
                    <SearchBar
                        placeholder={`Add a stock to compare... (${symbols.length}/${MAX_STOCKS})`}
                        onSelect={handleAddStock}
                    />
                </Box>
            ) : (
                <Typography color="textSecondary" sx={{ mb: 2 }}>
                    Maximum of {MAX_STOCKS} stocks can be compared. Remove a stock to add another.
                </Typography>
            )}

            {symbols.length > 0 && (
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
                   {symbols.map(s => (
                        <Chip
                            key={s.symbol}
                            label={`${s.symbol} (${s.name})`}
                            onDelete={() => handleRemoveStock(s.symbol)}
                            color="primary"
                            variant="outlined"
                         />
                   ))}
                </Box> 
            )}
            {symbols.length === 0 && (
                <Typography color="text.secondary">
                    Use the search bar above to add stocks for comparison. You can compare up to {MAX_STOCKS} stocks at a time.
                </Typography>
            )}

            {symbols.length > 0 && (
                <>
                    <Tabs variant="fullWidth" sx={{ mb: 2 }} value={period} onChange={(_, v) => setPeriod(v)}>
                        {periods.map(p => <Tab key={p} label={p.toUpperCase()} value={p} />)}
                    </Tabs>
                    
                    {loading && <Alert severity="info">Loading data...</Alert>}
                    {error && <Alert severity="error">{error}</Alert>}
                    {!loading && !error && seriesData.length > 0 && (
                        <Paper elevation={3} sx={{ p: 2 }}>
                            <ComparisonChart seriesData={seriesData} period={period} />
                        </Paper>
                    )}
                </>
            )}
        </Box>
    )
}