import { useState } from 'react'
import { createTheme, ThemeProvider, CssBaseline, Dialog, Button, Typography } from '@mui/material'
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './assets/pages/HomePage';
import StockPage from './assets/pages/StockPage';
import NavBar from './assets/components/NavBar';
import FavouritesPage from './assets/pages/FavouritesPage';
import ComparisonPage from './assets/pages/ComparisonPage'
import { useAlerts } from './assets/hooks/useAlerts';
import CustomUrlPage from './assets/pages/CustomUrlPage'

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
  },
});

function App() {
  const [count, setCount] = useState(0)
  // Theme state
  const [mode, setMode] = useState(() => localStorage.getItem("themeMode") || "dark");
  // Toggle theme mode
  const theme = createTheme({ palette: { mode } });
  const toggleMode = () => {
    setMode(prev => {
      // Toggle between light and dark mode
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("themeMode", next);
      return next;
    })
  }
  const { alerts, addAlert, removeAlert } = useAlerts(); // Initialise alerts system
  const [showDisclaimer, setShowDisclaimer] = useState(
    () => !localStorage.getItem("disclaimerAccepted") // Show disclaimer if not accepted before
  );

  return (
    <>
      <Dialog open={showDisclaimer}>
        <DialogTitle>Disclaimer</DialogTitle>
        <DialogContent>
          <Typography>Please be aware that Stock & Sentiment is for informational purposes only and the sentiment analysis provided should not be considered financial advice.</Typography>
        </DialogContent>
      <DialogActions>
        <Button onClick={() => { localStorage.setItem("disclaimerAccepted", "true"); setShowDisclaimer(false); }}>
          I Understand
        </Button>
      </DialogActions>
    </Dialog>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <NavBar mode={mode} toggleMode={toggleMode} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/stock/:symbol" element={<StockPage alerts={alerts} addAlert={addAlert} removeAlert={removeAlert} />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/comparison" element={<ComparisonPage />} />
          <Route path="/custom-url" element={<CustomUrlPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
    </>
  )
}

export default App
