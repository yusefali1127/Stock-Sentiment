import { useState, useCallback } from 'react';

const KEY = 'recentlyViewed';
const LIMIT = 8; // Number of items to see

// Read from localStorage
const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
        return [];
    }
};

export function useRecentlyViewed() {
    const [recentlyViewed, setRecentlyViewed] = useState(read);

    // Add stock to the recently viewed list
    const addRecentStock = useCallback((stock) => {
        setRecentlyViewed(prev => {
            const filtered = prev.filter(s => s.symbol !== stock.symbol);
            const next = [stock, ...filtered].slice(0, LIMIT);
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    return { recentlyViewed, addRecentStock };
}

