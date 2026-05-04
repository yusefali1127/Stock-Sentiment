import * as React from 'react';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';
import { Box } from '@mui/material';
import { ListItemButton, ListItemText } from '@mui/material';
import { List } from '@mui/material';
import { Typography } from '@mui/material';
import { Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { set } from 'date-fns';


export default function SearchBar({ placeholder = "Enter stock name or ticker...", onSelect }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState([]);
    const [query, setQuery] = useState('');
    const navigate = useNavigate(); // Hook for URL navigation
    const [activeIndex, setActiveIndex] = useState(-1); // Track for keyboard navigation

    const search = async (query) => {
        const trimmedQuery = (query ?? "").trim();

        // Prevent query passing upon page load
        if (!trimmedQuery) {
            setLoading(false);
            setResults([]);
            setError("");
            return;
        }
        setLoading(true);
        setError("");
        setResults([]);
 
        try {
            const response = await fetch(`http://localhost:5000/api/search?query=${encodeURIComponent(trimmedQuery)}`);
            const data = await response.json();
            if (!response.ok) throw new Error(`Server error: ${response.statusText}`);
            setResults(data?.results || []);
        } catch (err) {
            setError(err.message || "An unexpected error occurred.");
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    // Navigate to stock page on result click
    const handleStockClick = (stock) => {
        // If onSelect is provided, call it instead of navigating
        if (onSelect) {
            onSelect(stock);
            setQuery(''); // Clear search input after selection
            setResults([]); // Clear results after selection
        } else {
            setQuery(''); // Clear search input after selection
            setResults([]); // Clear results after selection
            navigate(`/stock/${stock.symbol}`);
        }
    };

    // Debounce search input 
    useEffect(() => {
        setError("");
        const timeout = setTimeout(() => {
            search(query);
        }, 300); // Wait 300ms after user stops typing to trigger search
        return () => clearTimeout(timeout); 
    }, [query]);

    useEffect(() => {
        setActiveIndex(-1); // Reset active index when results change
    }, [results]);

    // Handle keyboard navigation for search results
    const handleKeyDown = (e) => {
        if (results.length === 0) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex(prev => Math.min(prev + 1, results.length - 1)); // Go down on list
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex(prev => Math.max(prev - 1, -1)); // Go up on list
        } else if (e.key === "Enter") {
            e.preventDefault();
            const target = activeIndex >= 0 ? results[activeIndex] : results[0]; // Select active or first result
            if (target) {
                handleStockClick(target);
            }
        }
    };

    return (
        <>
                <TextField
                    fullWidth
                    placeholder={placeholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton type="submit" aria-label="search">
                                    <SearchIcon />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
            <Box sx={{ mt: 2 }}>
                    {loading && <Typography>Loading...</Typography>}
                    {error && <Typography color="error">{error}</Typography>}

                    {/* Display error when no results found */}
                    {!loading && !error && query.trim() && results.length === 0 && (
                        <Typography color="textSecondary">No results found for "{query}"</Typography>
                    )}

                    <List>
                        {results.map((res, index) => (
                            <ListItemButton 
                                onClick={() => handleStockClick(res)} 
                                key = {`${res.symbol}-${res.exchange || ""}`}
                                selected={index === activeIndex} // Highlight active item
                                onMouseEnter={() => setActiveIndex(index)} // Set active index on hover
                            >
                                <ListItemText primary={`${res.shortName} (${res.symbol})`} secondary={res.exchange} />
                            </ListItemButton>
                        ))}
                    </List>
            </Box>
        </>
    )
}
