import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Paper, Typography, Tabs, Tab, Alert } from '@mui/material';
import { Chart } from "chart.js/auto";
import SearchBar from '../components/SearchBar';
import StockChart from '../components/StockChart';

export default function StockPage() {
    const { symbol } = useParams();
    const [period, setPeriod] = useState('1d');
    const [loading, setLoading] = useState(false);
    const [stockData, setStockData] = useState(null);
    const [stockCache, setStockCache] = useState({}); // Cache for stock data
    const [newsCache, setNewsCache] = useState({}); // Cache for news data

    const periods = ['1d', '1wk', '1mo', '3mo', '1y', 'max'];

    useEffect(() => {
        const fetchData = async () => {
            if (stockCache[`${symbol}-${period}`]) {
                setStockData(stockCache[`${symbol}-${period}`]);
                return;
            } // Use cached data if available

            setStockData(null); // Clear previous data when symbol or period changes
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:5000/api/stock/${encodeURIComponent(symbol)}?period=${encodeURIComponent(period)}`);
                const data = await response.json();
                if (!response.ok) throw new Error(`Server error: ${data.error || response.statusText}`);
                setStockData(data);
                setStockCache(prev => ({ ...prev, [`${symbol}-${period}`]: data })); // Cache the fetched data
            }
            catch (err) {
                setStockData({ error: err.message || "An unexpected error occurred." });
            }
            finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [symbol, period]);

    const stockInfo = stockData?.results?.[0];
    const isDataForCurrentPeriod = stockInfo?.period === period;

    return (
        <>
        <SearchBar />
        <Box sx={{ mb: 2 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                {stockInfo?.name} ({symbol})
            </Typography>

            {stockInfo && (
                <Box sx={{ mb: 2 }}>
                    <Typography variant="h6">
                        Current Price: {stockInfo.currentPrice?.toFixed(2)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Exchange: {stockInfo.exchange} | Currency: {stockInfo.currency}
                    </Typography>
                </Box>
            )}

            <Tabs sx={{ mb: 2 }} value={period} onChange={(e, newValue) => setPeriod(newValue)}>
                {periods.map(p => (
                    <Tab key={p} label={p.toUpperCase()} value={p} />
                ))}
            </Tabs>

            {loading && <Alert severity="info">Loading data...</Alert>}
            {stockData?.error && <Alert severity="error">{stockData.error}</Alert>}

            {stockInfo?.priceHistory && isDataForCurrentPeriod && (
                <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
                    <StockChart
                        priceHistory={stockInfo.priceHistory}
                        stockName={stockInfo.name}
                        symbol={symbol}
                        period={period}
                    />
                </Paper>
            )}
        </Box>
        </>
    )
}