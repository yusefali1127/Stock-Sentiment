import * as React from 'react';
import { useState } from 'react';
import Box from '@mui/material/Box';
import { ListItemButton, ListItemText } from '@mui/material';
import { List } from '@mui/material';
import { Typography } from '@mui/material';
import { Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import StockPage from './StockPage';

export default function HomePage() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState([]);
    const [selectedStock, setSelectedStock] = useState(null);
    const navigate = useNavigate(); // Hook for URL navigation

    const search = async (query) => {
        setLoading(true);
        setError("");
        setResults([]);

    try {
        const response = await fetch(`http://localhost:5000/api/search?query=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (!response.ok) throw new Error(`Server error: ${response.statusText}`);
        setResults(data?.results || []);
    } catch (err) {
        setError(err.message || "An unexpected error occurred.");
    } finally {
        setLoading(false);
    }
    };

    const handleStockClick = (stock) => {
        navigate(`/stock/${stock.symbol}`);
    }

    return (
        <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, px: 2 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Stock Search
            </Typography>

            <SearchBar onSearch={search} />

            <Box sx={{ mt: 2 }}>
                {loading && <Typography>Loading...</Typography>}
                {error && <Alert sx={{ paddingTop: 0 }} color="error">{error}</Alert>}

                <List>
                    {results.map((res) => (
                        <ListItemButton onClick={() => handleStockClick(res)} key = {`${res.symbol}-${res.exchange || ""}`}>
                            <ListItemText primary={`${res.shortName} (${res.symbol})`} secondary={res.exchange} />
                        </ListItemButton>
                    ))}
                </List>
            </Box>
        </Box> 
    );
}

