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
        const normalisedDomain = domain.toLowerCase();
        setBlacklist(prev => {
            // Prevent duplicates
            if (prev.includes(normalisedDomain)) return prev;
            // Domains persist in localStorage
            const next = [...prev, normalisedDomain];
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        })
    }, []);

    return { blacklist, addToBlacklist };
}