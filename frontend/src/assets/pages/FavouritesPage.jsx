import React from 'react';
import { Typography, Box, Card, CardActionArea, CardContent, Avatar } from '@mui/material';
import FavouritesCard from '../components/FavouritesCard';
import { useFavourites } from "../hooks/useFavourites";

export default function FavouritesPage() {
    const { favourites } = useFavourites();

    return (
        <Box sx={{ px: { xs: 1, sm: 2 }, mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Favourites
            </Typography>

            {favourites.length === 0 ? (
                <Typography color="text.secondary">
                    You haven't added any stocks to your favourites yet.
                </Typography>
            ) : (
                // Display favourite stocks in responsive grid
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 2 }}>
                    {favourites.map((stock) => (
                        <FavouritesCard key={stock.symbol} stock={stock} />
                    ))}
                </Box>
            )}
        </Box>
    )
}