import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Grid, Box, Paper, Typography, Tabs, Tab, Alert, Chip, Button, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton, Tooltip, TextField, InputLabel, FormControl, MenuItem, Snackbar } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import DeleteIcon from '@mui/icons-material/Delete';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { Chart } from "chart.js/auto";
import SearchBar from '../components/SearchBar';
import StockChart from '../components/StockChart';
import StockNews from '../components/StockNews';
import { useFavourites } from "../hooks/useFavourites";
import { useRecentlyViewed } from "../hooks/useRecentlyViewed";
import { useAlerts } from '../hooks/useAlerts';
import { useBlacklist } from '../hooks/useBlacklist';
import { getDomain } from '../components/StockNews';


export default function StockPage({ alerts, addAlert, removeAlert }) {
    const { symbol } = useParams();
    const [period, setPeriod] = useState('1d');
    const [loading, setLoading] = useState(false);
    const [stockData, setStockData] = useState(null);
    const [stockCache, setStockCache] = useState({}); // Cache for stock data
    const [newsCache, setNewsCache] = useState({}); // Cache for news data
    const [sentimentLoading, setSentimentLoading] = useState(false);
    const [sentimentError, setSentimentError] = useState("");
    const [sentimentResult, setSentimentResult] = useState(null);
    const { toggle, isFavourite } = useFavourites();
    const { addRecentStock } = useRecentlyViewed();
    const hasAddedToRecentlyViewed = useRef(false); // Track if we've added to recently viewed
    const [snackOpen, setSnackOpen] = useState(false); // Snackbar state for alert notifications
    const [snackMessage, setSnackMessage] = useState(""); // Snackbar message state
    const [alertThreshold, setAlertThreshold] = useState("");
    const { blacklist, addToBlacklist } = useBlacklist();
    const [shownNewsCount, setShownNewsCount] = useState(20); // Number of articles to show
    const [removedUrls, setRemovedUrls] = useState(new Set()); // Track removed articles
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

    useEffect(() => {
        setSentimentResult(null); // Clear previous sentiment result when symbol changes
        setRemovedUrls(new Set()); // Clear removed articles when changing stock
    }, [symbol]);


    const stockInfo = stockData?.results?.[0];
    const isDataForCurrentPeriod = stockInfo?.period === period;

    // Add stock to recently viewed when stockInfo is available and symbol changes
    useEffect(() => {
        if (stockInfo && stockInfo.symbol !== hasAddedToRecentlyViewed.current) {
            hasAddedToRecentlyViewed.current = stockInfo.symbol;
            addRecentStock({
                symbol: stockInfo.symbol || symbol,
                name: stockInfo.name,
                price: stockInfo.currentPrice,
                currency: stockInfo.currency,
                logo: stockInfo.logo,
            })
        }
    }, [stockInfo])

    // Convert code to symbol
    const getCurrencySymbol = (currencyCode) => {
        // Add more symbols if needed
        const symbols = {
            USD: "$",
            EUR: "€",
            GBP: "£",
            JPY: "¥",
            CNY: "¥",
            INR: "₹",
        };
        return symbols[currencyCode] || currencyCode;
    }

    // Send articles to backend for sentiment analysis
    const runSentiment = async () => {
        // Filter out blacklisted domains and removed articles
        const articles = (stockInfo?.news?.articles || [])
            .filter(a => !blacklist.includes(getDomain(a.url)))
            .filter(a => !removedUrls.has(a.url))
            .slice(0, shownNewsCount);
        setSentimentLoading(true);
        setSentimentError("");

        try {
            const response = await fetch(`http://localhost:5000/api/sentiment`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ symbol, articles }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(`Server error: ${data.error || response.statusText}`);
            setSentimentResult(data);
        } catch (err) {
            setSentimentError(err.message || "Failed to run analysis - an unexpected error occurred.");
            setSentimentResult(null);
            } finally {
                setSentimentLoading(false);
            }
    };

 
    // Map sentiment result to article
    const renderSentimentResult = React.useMemo(()=> {
        const map = new Map();
        (sentimentResult?.articles || []).forEach(article => {
            if (article.url) {
                map.set(article.url, article.compound);
            }
        });
        return map;
    }, [sentimentResult]);

    // Make sentiment arrow per timeframe (hourly for 1d, daily for longer periods)
    const sentimentArrows = React.useMemo(() => {
        if (!sentimentResult) return [];

        const visibleArticles = (stockInfo?.news?.articles || []).filter(a => !blacklist.includes(getDomain(a.url))).filter(a => !removedUrls.has(a.url)).slice(0, shownNewsCount);
        if (visibleArticles.length === 0) return [];

        const bucketKey = (publishedAt) => {
            const date = new Date(publishedAt);
            if (Number.isNaN(date.getTime())) return null; // Invalid date
            const iso = date.toISOString();
            return period === "1d" ? iso.slice(0, 13) : iso.slice(0, 10); // 1d = group by hour, longer = group by day 
        };

        // Group articles into buckets by time/date
        const buckets = new Map();
        for (const article of visibleArticles) {
            const url = article?.url; 
            const publishedAt = article?.publishedAt;
            if (!url || !publishedAt) continue; // Skip if missing data

            const compound = renderSentimentResult.get(url);
            if (typeof compound !== "number") continue; // Skip if no sentiment score

            const key = bucketKey(publishedAt);
            if (!key) continue; // Skip if date is invalid

            const bucketDate = 
                key.length === 10
                    ? new Date(`${key}T00:00:00Z`) // Use midnight for daily buckets
                    : new Date(`${key}:00:00Z`); // Use start of hour for hourly buckets

            const prev = buckets.get(key) || { date: bucketDate, sum: 0, n: 0 };
            prev.sum += compound;
            prev.n += 1;
            buckets.set(key, prev);
        }

        return Array.from(buckets.values())
            .map((b) => ({ date: b.date, compound: b.sum / b.n }))
            .sort((a, b) => a.date - b.date); // Sort by date
    }, [sentimentResult, stockInfo?.news?.articles, renderSentimentResult, period, blacklist, shownNewsCount, removedUrls]);

    // Get overall sentiment score
    const overall = sentimentResult?.overallSentiment

    // Set colour of sentiment score
    let overallSentimentColour = "text.secondary";
    // Ensure score is a number before comparing
    if (typeof overall === "number") {
    overallSentimentColour = overall >= 0.05 ? "success.main" // Green
                    : overall <= -0.05 ? "error.main" // Red
                    : "text.secondary";
    }

    // Request permission to show alerts
    const handleAddAlert = async (threshold) => {
        // Request permission if not granted
        if (Notification.permission === "default") {
            await Notification.requestPermission();
        }
        if (Notification.permission === "granted") {
            // If threshold is above current price, alert when price goes above threshold, otherwise alert when it goes below
            const type = threshold > stockInfo.currentPrice ? "above" : "below";
            addAlert(symbol, threshold, type, getCurrencySymbol(stockInfo?.currency));
            setSnackMessage(`Alert set for ${symbol} at ${getCurrencySymbol(stockInfo?.currency)}${Number(threshold).toFixed(2)}`);
            setAlertThreshold("");
            setSnackOpen(true); // Show snackbar notification
        }
    }
    // Filter alerts for current stock
    const symbolAlerts = alerts.filter(alert => alert.symbol === symbol)

    return (
        <Box sx={{ px: 3, py: 2 }}>
        <SearchBar />
        <Box sx={{ mb: 2, textAlign: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 1 }}>
                <img src={stockInfo?.logo} alt={`${symbol} logo`} style={{ height: 50, display: stockInfo?.logo ? "block" : "none" }} onError={(e) => { e.target.style.display = "none"; }} />
                <Typography variant="h4" component="h1" >
                    {stockInfo?.name} ({symbol})
                </Typography>
                {stockInfo && (
                    <Tooltip title={isFavourite(symbol) ? "Remove from favourites" : "Add to favourites"}>
                        <IconButton
                            onClick={() => toggle({
                                symbol: stockInfo.symbol || symbol,
                                name: stockInfo.name,
                                price: stockInfo.currentPrice,
                                currency: stockInfo.currency,
                                logo: stockInfo.logo,
                            })}
                            color={isFavourite(symbol) ? "warning" : "default"}
                        >
                            {isFavourite(symbol) ? <StarIcon /> : <StarBorderIcon />}
                        </IconButton>
                    </Tooltip>
                )}
            </Box>

            {stockInfo && (
                <Box sx={{ mb: 0.1 }}>
                    <Typography variant="h6">
                        Current Price: {getCurrencySymbol(stockInfo.currency)}{stockInfo.currentPrice?.toFixed(2)}
                    </Typography>
                    {/* Only show change percent if valid number */}
                    {typeof stockInfo.changePercent === "number" && (
                        <Typography variant="body1" color={stockInfo.changePercent >= 0 ? "success.main" : "error.main"}>
                            {stockInfo.changePercent >= 0 ? "▲" : "▼"} {stockInfo.changePercent.toFixed(2)}%
                        </Typography>
                    )}
                    <Typography variant="body2" color="textSecondary">
                        Exchange: {stockInfo.exchange} | Currency: {stockInfo.currency}
                    </Typography>
                    <Button 
                        variant="contained" 
                        color="success" 
                        sx={{ mt: 2, mb: 2 }} 
                        onClick={runSentiment} 
                        // Disable button while loading or if result already exists or if there are no articles
                        disabled={sentimentLoading || Boolean(sentimentResult) || !(stockInfo?.news?.articles?.length > 0)}
                    >
                        Run Sentiment Analysis
                    </Button>

                    {typeof overall === "number" && (
                        <Typography sx={{ color: overallSentimentColour }}>
                            Overall Sentiment: {overall.toFixed(2)} ({sentimentResult?.direction})
                        </Typography>
                    )}
                </Box>
            )}

            <Box sx={{ display: "flex", gap: 1, alignItems: "center", justifyContent: "center", mb: 2, flexWrap: "wrap" }}>
                <TextField
                    label="Price Threshold"
                    size="small"
                    type="number"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                    sx={{ width: 150 }}
                />
                <Button
                    variant="outlined"
                    onClick={() => {
                        const t = parseFloat(alertThreshold);
                        if (!isNaN(t)) handleAddAlert(t);
                    }}
                    disabled={!alertThreshold || parseFloat(alertThreshold) === stockInfo?.currentPrice}
                >
                    Add Alert
                </Button>
            </Box>

            {symbolAlerts.length > 0 && (
                <Box sx={{ mt: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Typography variant="caption" color="textSecondary">Active Alerts:</Typography>
                    <List dense>
                        {symbolAlerts.map(alert => (
                            <ListItem key={alert.id} sx={{ opacity: alert.fired ? 0.5 : 1}}>
                                <ListItemText primary={
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <span>{alert.type === "above" ? "▲ Above" : "▼ Below"} {alert.currency}{Number(alert.threshold).toFixed(2)}</span>
                                         {alert.fired && <Chip label="Reached" size="small" color="error" /> /* Show chip if alert has been hit */}
                                    </Box>
                                } />
                                <ListItemSecondaryAction>
                                    <IconButton edge="end" size="small" onClick={() => removeAlert(alert.id)}>
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </ListItemSecondaryAction>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            )}

            <Box 
                sx={{
                    display: 'flex',
                    flexDirection: { xs: "column", lg: "row" },
                    gap: 2,
                    alignItems: "stretch",
                    width: "100%",
                }}>

                <Box sx={{ flex: "1 1 auto", minWidth: 500}}>
                    <Tabs variant="fullWidth" sx={{ mb: 2 }} value={period} onChange={(e, newValue) => setPeriod(newValue)}>
                        {periods.map(p => (
                            <Tab key={p} label={p.toUpperCase()} value={p} />
                        ))}
                    </Tabs>

                    {loading && <Alert severity="info">Loading data...</Alert>}
                    {stockData?.error && <Alert severity="error">{stockData.error}</Alert>}

                    {/* Changing timeframe doesn't work */}
                    {!loading && !stockData?.error && stockInfo && isDataForCurrentPeriod && stockInfo?.priceHistory?.length === 0 && (
                        <Alert severity="warning">No data available for the selected timeframe.</Alert>
                    )}

                    {stockInfo?.priceHistory && isDataForCurrentPeriod && (
                        <Paper elevation={3} sx={{ p: 2, mb: 2, minWidth: 0 }}>
                            <StockChart
                                priceHistory={stockInfo.priceHistory}
                                stockName={stockInfo.name}
                                symbol={symbol}
                                period={period}
                                sentimentArrows={sentimentArrows}
                                currency={getCurrencySymbol(stockInfo.currency)}
                            />
                        </Paper>
                    )}
                </Box>

                <Box 
                    sx={{
                        flex: { xs: "1 1 auto", md: "0 0 900px" },
                        width: { md: 900 },
                        maxWidth: { md: 900 },
                        minWidth: { md: 280 },
                        minWidth: 280,
                    }}>
                    <Paper elevation={3} sx={{ p: 2, minWidth: 0 }}>
                        <StockNews
                            news={stockInfo?.news?.articles} 
                            sentimentResult={renderSentimentResult} 
                            blacklist={blacklist} 
                            onBlacklist={(domain) => { addToBlacklist(domain); setSentimentResult(null); }} // Clear sentiment result when blacklisting a domain
                            onCountChange = {(count) => { setShownNewsCount(count); setSentimentResult(null); }} // Clear sentiment result when changing article count
                            onArticleRemove={(url) => { setRemovedUrls(prev => new Set([...prev, url])); setSentimentResult(null); }} // Clear sentiment result when removing an article
                            removedUrls={removedUrls}
                            shownNewsCount={shownNewsCount}
                        />
                    </Paper>
                </Box>
            </Box>
        </Box>
        <Snackbar
            open={snackOpen}
            autoHideDuration={3000}
            onClose={() => setSnackOpen(false)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            message={snackMessage}
        />
        </Box>
    )
}