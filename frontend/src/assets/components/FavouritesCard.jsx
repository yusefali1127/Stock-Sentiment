import React from 'react';
import { Card, CardContent, CardActionArea, Avatar, Box, Typography, IconButton, Tooltip } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { useFavourites } from "../hooks/useFavourites";
import { useNavigate } from 'react-router-dom';

// Mapping of currency codes to symbols
const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CNY: '¥',
}

export default function FavouritesCard({ stock }) {
    const navigate = useNavigate();
    const { toggle, isFavourite } = useFavourites();
    const currencySymbol = currencySymbols[stock.currency] || stock.currency || "";

    // Selection of avatar background colours
    const avatarColours = [
        "#1976d2", "#9c27b0", "#d32f2f", "#00796b", "#f57c00",
        "#303f9f", "#c2185b", "#7b1fa2", "#512da8", "#303f9f",
    ];

    // Adds up ASCII values of symbol characters to have a fixed value ensuring they always have the same colour
    const getAvatarColour = (symbol) => {
        const index = [...symbol].reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return avatarColours[index % avatarColours.length];
    }

    return (
        <Card sx={{ width: 150, height: 150, position: "relative" }}>
            <CardActionArea
                sx={{ height: "100%" }}
                onClick={() => navigate(`/stock/${stock.symbol}`)}
            >
                <CardContent sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    gap: 0.75,
                    p: 1.5,
                }}>
                    {stock.logo ? (
                        <Box
                            component="img"
                            src={stock.logo}
                            alt={stock.symbol}
                            sx={{ width: 36, height: 36, objectFit: "contain" }}
                            onError={(e) => { e.target.style.display = "none"; }}
                        />
                    ) : (
                        // First letter of symbol if logo is missing
                        <Avatar sx={{ width: 36, height: 36, bgcolor: getAvatarColour(stock.symbol) }}>
                            {stock.symbol.slice(0, 1).toUpperCase()} 
                        </Avatar>
                    )}
                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                        {stock.symbol}
                    </Typography>
                    <Typography
                        variant="body2"
                        align="center"
                        sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}
                    >
                        {stock.name || stock.symbol}
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                        {typeof stock.price === "number"
                            ? `${currencySymbol}${stock.price.toFixed(2)}`
                            : "N/A"}
                    </Typography>
                </CardContent>
            </CardActionArea>
            <Tooltip title={isFavourite(stock.symbol) ? "Remove from favourites" : "Add to favourites"}>
                <IconButton
                    size="small"
                    onClick={() => toggle(stock)}
                    color={isFavourite(stock.symbol) ? "warning" : "default"}
                    sx={{ position: "absolute", top: 2, right: 2 }}
                >
                    {isFavourite(stock.symbol) ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
                </IconButton>
            </Tooltip>
        </Card>
    )
}