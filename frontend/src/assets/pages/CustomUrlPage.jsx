import React, { useState } from "react";
import { Box, TextField, Button, Typography, Chip, Paper, List, ListItem, ListItemText, Alert } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from '@mui/icons-material/Delete';
import { set } from "date-fns";


export default function CustomUrlPage() {
    const [urls, setUrls] = useState([]); // State for custom URL input in news section
    const [error, setError] = useState(""); // State for custom URL error message
    const [loading, setLoading] = useState(false); 
    const [results, setResults] = useState(null); // State for user submitted URL sentiment result
    const [inputUrl, setInputUrl] = useState(""); // State for current input URL

    // Add URL to list 
    const handleAddUrl = () => {
        const trimmedUrl = inputUrl.trim();
        if (!trimmedUrl) return; // Ignore empty input
        if (urls.includes(trimmedUrl)) return; // Ignore duplicates
        setUrls(prev => [...prev, trimmedUrl]);
        setInputUrl(""); // Clear input field
    }

    const handleRemoveUrl = (url) => {
        setUrls(prev => prev.filter(u => u !== url));
    }

    // Send user submitted URL for sentiment analysis
    const runCustomUrlSentiment = async () => {
        setLoading(true);
        setError("");
        setResults(null);
        try {
            const response = await fetch("http://localhost:5000/api/sentiment/url", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ urls }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || response.statusText);
            setResults(data);
        } catch (err) {
            setError(err.message || "Failed to analyze URLs");
        } finally {
            setLoading(false);
        }
    }

    // Set sentiment colours (green for positive, red for negative, grey for neutral)
    const sentimentColour = (compound) =>
        compound >= 0.05 ? "success.main" : compound <= -0.05 ? "error.main" : "text.secondary";

    return (
        <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, p: 2 }}>
            <Typography variant="h5" gutterBottom>Custom URL Sentiment Analysis</Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>Enter one or more news article URLs to analyse their sentiment using VADER.</Typography>

            {/* URL Input field */}
            <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <TextField
                    label="https://..."
                    variant="outlined"
                    fullWidth
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleAddUrl();
                        }
                    }}
                />
                <Button variant="outlined" onClick={handleAddUrl} disabled={!inputUrl.trim()}>Add</Button>
        </Box>

        {/* Display URL list */}
        {urls.length > 0 && (
            <Paper variant="outlined" sx={{ mt: 2, p: 2 }}>
                <List dense>
                    {urls.map((url, index) => (
                        <ListItem
                            key={url}
                            secondaryAction={
                                <IconButton edge="end" size="small"onClick={() => handleRemoveUrl(url)}>
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            }
                        >
                            <ListItemText
                                primary={url}
                                primaryTypographyProps={{ noWrap: true, sx: { maxWidth: 500, overflow: "hidden", textOverflow: "ellipsis"} }}
                            />
                        </ListItem>
                    ))}
                </List>
            </Paper>
        )}

        <Button
            variant="contained"
            color="success"
            sx={{ mt: 3 }}
            onClick={runCustomUrlSentiment}
            disabled={urls.length === 0 || loading}
        >
            {loading ? "Analysing URLs..." : "Analyse All"}
        </Button>

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

        {/* Results */}
        {results && (
            <Box sx={{ mt: 4 }}>
                {urls.length > 1 && (
                    <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                        <Typography variant="subtitle1" fontWeight="bold">Overall Sentiment</Typography>
                        <Typography sx={{ color: sentimentColour(results.overallSentiment) }}>
                            {results.overallSentiment.toFixed(3)} ({results.direction})
                        </Typography>
                    </Paper>
                )}

                {/* Individual URL results */}
                {results.results.map((res, index) => (
                    <Paper key={res.url} variant="outlined" sx={{ p: 2, mb: 2 }}>
                        {res.error ? (
                            <>
                                <Typography variant="body2" color="text.secondary" fontWeight="bold">{res.url}</Typography>
                                <Alert severity="error" sx={{ mt: 1 }}>{res.error}</Alert>
                            </>
                        ) : (
                            <>
                                <Typography variant="subtitle1" fontWeight="bold">{res.title || res.url}</Typography>
                                {res.description && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {res.description}
                                    </Typography>
                                )}
                                <Box sx={{ display: "flex", gap: 2, mt: 1, flexWrap: "wrap", alignItems: "center" }}>
                                    <Typography variant="body2" sx={{ color: sentimentColour(res.compound), fontWeight: "bold" }}>
                                        Score: {res.compound.toFixed(3)} ({res.direction})
                                    </Typography>
                                    <Chip size="small" label={`Pos: ${res.score.pos.toFixed(2)}`} color="success" variant="outlined" />
                                    <Chip size="small" label={`Neu: ${res.score.neu.toFixed(2)}`} variant="outlined" />
                                    <Chip size="small" label={`Neg: ${res.score.neg.toFixed(2)}`} color="error" variant="outlined" />
                                </Box>
                            </>
                        )}
                    </Paper>
                ))}
            </Box>
        )}
    </Box>
    );
}