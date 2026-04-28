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


export default function SearchBar({ placeholder = "Enter ticker...", onSelect }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState([]);
    const [query, setQuery] = useState('');
    const navigate = useNavigate(); // Hook for URL navigation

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

    // {error && <Alert sx={{ paddingTop: 0 }} color="error">{error}</Alert>} put this above the List component 

    return (
        <>
                <TextField
                    fullWidth
                    placeholder={placeholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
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
                    

                    <List>
                        {results.map((res) => (
                            <ListItemButton onClick={() => handleStockClick(res)} key = {`${res.symbol}-${res.exchange || ""}`}>
                                <ListItemText primary={`${res.shortName} (${res.symbol})`} secondary={res.exchange} />
                            </ListItemButton>
                        ))}
                    </List>
            </Box>
        </>
    )
}
