import { AppBar, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function NavBar() {
    return (
        <AppBar position="sticky">
            <Toolbar>
                <Typography variant="h6" component={RouterLink} to="/" sx={{ textDecoration: "none", color: "inherit", textAlign: "center" }}>
                    Stock & Sentiment
                </Typography>
            </Toolbar>

        </AppBar>
    )
}