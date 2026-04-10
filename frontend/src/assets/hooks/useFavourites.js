import { useState, useCallback } from 'react';

const KEY = 'favourites';

// Helper function read favourites from localStorage
const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
        console.error('Failed to read favourites from localStorage:', e);
        return [];
    }
};

export function useFavourites() {
    const [favourites, setFavourites] = useState(read); // Check localStorage on initial load
    const toggle = useCallback((stock) => {
        setFavourites(prev => {
            const exists = prev.some(f => f.symbol === stock.symbol);
            const next = exists
            ? prev.filter(f => f.symbol !== stock.symbol)
            : [...prev, stock];
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const isFavourite = useCallback((symbol) => favourites.some(f => f.symbol === symbol), [favourites]);
    return { favourites, toggle, isFavourite };
}