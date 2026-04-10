import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import StarIcon from '@mui/icons-material/Star';
import { Link as RouterLink } from "react-router-dom";

export default function NavBar() {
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
            </Toolbar>

        </AppBar>
    )
}