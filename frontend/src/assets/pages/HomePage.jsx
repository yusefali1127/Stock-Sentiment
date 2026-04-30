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
import { useFavourites } from "../hooks/useFavourites";
import FavouritesCard from '../components/FavouritesCard';
import { useRecentlyViewed } from "../hooks/useRecentlyViewed";

export default function HomePage() {
    const { favourites } = useFavourites();
    const { recentlyViewed } = useRecentlyViewed();

    return (
        <Box sx={{ width: "100%", maxWidth: "1500px", mx: "auto", mt: 4, px: { xs: 1, sm: 2 } }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Stock Search
            </Typography>

            <SearchBar />

            {favourites.length > 0 && (
                <Box sx={{ mt: 4 }}>
                    <Typography textAlign="left" variant="h5" gutterBottom>
                        Your Favourites
                    </Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {favourites.map(stock => (
                            <FavouritesCard key={stock.symbol} stock={stock} />
                        ))}
                    </Box>
                </Box>
            )}

            {recentlyViewed.length > 0 && (
                <Box sx={{ mt: 4 }}>
                    <Typography textAlign="left" variant="h5" gutterBottom>
                        Recently Viewed
                    </Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                        {recentlyViewed.map(stock => (
                            <FavouritesCard key={stock.symbol} stock={stock} />
                        ))}
                    </Box>
                </Box>
            )}
        </Box> 
    );
}

