import React from 'react';
import { Card, CardContent, CardActionArea, Avatar, Box, Typography, IconButton } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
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
    const currencySymbol = currencySymbols[stock.currency] || stock.currency || "";

    return (
        <Card sx={{ width: 150, height: 150 }}>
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
                        <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main" }}>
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
        </Card>
    )
}