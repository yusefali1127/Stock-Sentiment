import { AppBar, Toolbar, Typography, Button, IconButton, Switch, Stack, Menu, MenuItem, Box } from "@mui/material";
import MenuIcon from '@mui/icons-material/Menu';
import StarIcon from '@mui/icons-material/Star';
// Dark mode icon
import Brightness3Icon from '@mui/icons-material/Brightness3';
// Light mode icon
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { Link as RouterLink } from "react-router-dom";
import { set } from "date-fns";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const navLinks = [
    { label: "Favourites", to: "/favourites" },
    { label: "Comparison", to: "/comparison" },
    { label: "Custom URL", to: "/custom-url" },
]


export default function NavBar({ mode, toggleMode }) {
    const [mobileOpen, setMobileOpen] = useState(null);
    const navigate = useNavigate();

    // Handlers for mobile hamburger menu open and close
    const handleMenuopen = (event) => {setMobileOpen(event.currentTarget)};
    const handleMenuClose = () => {setMobileOpen(null)};
    return (
        <AppBar position="sticky">
            <Toolbar sx={{ gap: 3 }}>
                <Typography variant="h6" component={RouterLink} to="/" sx={{ textDecoration: "none", color: "inherit", textAlign: "center", display: "flex", alignItems: "center", gap: 1, "&:hover": { backgroundColor: mode === "light" ? "rgba(0, 0, 0, 0.35)" : "rgba(255, 255, 255, 0.08)" } }}>
                    <img src="/Logo.png" alt="S&S Logo" style={{ height: 36 }} />
                    Stock & Sentiment
                </Typography>

                {/* Desktop button links */}
                <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
                    {navLinks.map(link => (
                        <Button
                            key={link.to}
                            color="inherit"
                            component={RouterLink}
                            to={link.to}
                            sx={{ textTransform: "none", fontSize: "1.1rem", "&:hover": { backgroundColor: mode === "light" ? "rgba(0, 0, 0, 0.35)" : "rgba(255, 255, 255, 0.08)" } }}
                        >
                            {link.label}
                        </Button>
                    ))}
                </Box>

                {/* Mobile hamburger menu */}
                <IconButton
                    sx={{ display: { xs: "flex", md: "none" } }}
                    aria-label="open navigation menu"
                    color="inherit"
                    onClick={handleMenuopen}
                >
                    <MenuIcon />
                </IconButton>
                <Menu
                    anchorEl={mobileOpen}
                    open={Boolean(mobileOpen)}
                    onClose={handleMenuClose}
                >
                    {navLinks.map(link => (
                        <MenuItem
                            key={link.to}
                            onClick={() => { navigate(link.to); handleMenuClose(); }} // Navigate and close menu on click
                        >
                            {link.label}
                        </MenuItem>
                    ))}
                </Menu>
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ ml: "auto", mr: 1 }}>
                    <Brightness7Icon fontSize="small" />
                    <Switch
                        checked={mode === "dark"}
                        color="default"
                        onChange={toggleMode}
                        inputProps={{ "aria-label": "toggle theme mode" }}
                    />
                    <Brightness3Icon fontSize="small" />
                </Stack>
            </Toolbar>

        </AppBar>
    )
}