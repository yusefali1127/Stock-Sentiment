import { AppBar, Toolbar, Typography, Button, IconButton, Switch, Stack } from "@mui/material";
import StarIcon from '@mui/icons-material/Star';
// Dark mode icon
import Brightness3Icon from '@mui/icons-material/Brightness3';
// Light mode icon
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { Link as RouterLink } from "react-router-dom";

export default function NavBar({ mode, toggleMode }) {
    return (
        <AppBar position="sticky">
            <Toolbar>
                <Typography variant="h6" component={RouterLink} to="/" sx={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
                    Stock & Sentiment
                </Typography>
                <Button
                    color="inherit"
                    component={RouterLink}
                    to="/favourites"
                    startIcon={<StarIcon />}
                >
                    Favourites
                </Button>
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mr: 1 }}>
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