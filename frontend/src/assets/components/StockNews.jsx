
import { Box, Paper, Card, CardContent, Typography, Link, IconButton, Tooltip, Select, FormControl, InputLabel, MenuItem } from '@mui/material';
import DoDisturbIcon from '@mui/icons-material/DoDisturb';
import DeleteIcon from '@mui/icons-material/Delete';
import { useState } from 'react';

export const getDomain = (url) => {
    try {
        // Regex to extract domain from URL
        return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
        return null;
    }
}

export default function StockNews({ news, sentimentResult, blacklist = [], onBlacklist, onCountChange, onArticleRemove, shownNewsCount, removedUrls = new Set() }) {
    // Track removed articles
    //const [removed, setRemoved] = useState(new Set());
    // const [shownNewsCount, setShownNewsCount] = useState(20); // Initial number of shown articles


    if (!news || news.length === 0) {
        return <Typography variant="body1">No news available.</Typography>;
    }

    // Filter out articles from blacklisted domains
    const filteredArticles = news.filter(article => {
        const domain = getDomain(article.url);
        return domain ? !blacklist.includes(domain) : true; // If domain can't be extracted, show the article
    }).filter(article => !removedUrls.has(article.url)); // Filter out deleted articles

    // Slice filtered articles before rendering
    const displayedArticles = filteredArticles.slice(0, shownNewsCount);

    if (filteredArticles.length === 0) {
        return <Typography variant="body1">No news available.</Typography>
    }

    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
                <Box sx={{ flex: 1 }} /> {/* Spacer to keep typography centred */}
                <Typography variant="h6" gutterBottom>
                    Latest News
                </Typography>
                <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
                    <FormControl size="small" sx={{ mb: 1, minWidth: 120 }}>
                        <InputLabel>Articles to display</InputLabel>
                        <Select value={shownNewsCount} label="Articles to display" onChange={((e) => {
                            if (onCountChange) onCountChange(e.target.value); // Call the callback when changing article count
                        })}>
                            <MenuItem value={5}>5</MenuItem>
                            <MenuItem value={10}>10</MenuItem>
                            <MenuItem value={20}>20</MenuItem>
                            <MenuItem value={50}>50</MenuItem>
                            <MenuItem value={100}>100</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Box>
        <Box sx={{ maxHeight: "600px", overflowX: "hidden", overflowY: "auto" }}>
            {displayedArticles.map((article, index) => {
                const score = article?.url ? sentimentResult?.get(article.url) : undefined;
                const domain = getDomain(article.url);


                // Set colour of sentiment score
                let sentimentColour = "text.secondary";
                // Ensure score is a number before comparing
                if (typeof score === "number") {
                    sentimentColour = score >= 0.05 ? "success.main" // Green
                                    : score <= -0.05 ? "error.main" // Red
                                    : "text.secondary";
                }
                return (
                <Box key={index}>
                    <Card variant="outlined" sx={{ mb: 2, width: "100%" }}>
                        <CardContent>
                            <Link
                                href={article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                underline="hover"
                                color="inherit"
                            >
                                <Typography variant="h6" gutterBottom>
                                    {typeof score === "number" && (
                                        <Typography
                                            component="span"
                                            sx={{ color: sentimentColour, fontWeight: "600" }}>
                                                {` (${score.toFixed(2)}) | `}
                                        </Typography>)}
                                     {article.title}
                                </Typography>
                            </Link>

                            <Typography variant="body2" sx={{ mb: 1.5, wordBreak: "break-word", overflowWrap: "break-word" }}>
                                {article.description}
                            </Typography>
                            <Tooltip title="Remove article">
                                <IconButton size="small" onClick={() => {
                                    if (onArticleRemove) onArticleRemove(article.url);
                                }}>
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            {domain && onBlacklist && (
                                <Tooltip title={`Blacklist all news from ${domain}`}>
                                    <IconButton sx={{ mr: 1 }} size="small" onClick={() => onBlacklist(domain)}>
                                        <DoDisturbIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                            <Typography variant="caption" color="text.secondary">
                                {article.source?.name} - {new Date(article.publishedAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric"
                                })}
                            </Typography>
                        </CardContent>
                    </Card>
                </Box>
                );
            })}
        </Box>
        </>
    )
}