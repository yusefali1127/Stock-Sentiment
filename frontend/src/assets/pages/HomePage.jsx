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

    


    return (
        <Box sx={{ width: "100%", maxWidth: "none", mx: 0, mt: 4, px: { xs: 1, sm: 2 } }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Stock Search
            </Typography>

            <SearchBar />
        </Box> 
    );
}

