import { useState, useCallback } from 'react';

const KEY = 'blacklist';

const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
        return [];
    }
}

export function useBlacklist() {
    const [blacklist, setBlacklist] = useState(read());

    // Add domain to blacklist
    const addToBlacklist = useCallback((domain) => {
        setBlacklist(prev => {
            // Prevent duplicates
            if (prev.includes(domain)) return prev;
            // Domains persist in localStorage
            const next = [...prev, domain];
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        })
    }, []);

    return { blacklist, addToBlacklist };
}