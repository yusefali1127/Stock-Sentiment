import { useEffect, useState, useCallback, useRef } from "react";

const KEY = "priceAlerts";
const POLL_INTERVAL = 60_000; // 1 minute

const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
        return [];
    }
}

export function useAlerts() {
    const [alerts, setAlerts] = useState(read());
    const sentRef = useRef(new Set()); // Track active timers to prevent duplicates

    const addAlert = useCallback((symbol, threshold, type, currency = "") => {
        // Create a unique ID for the alert
        const alert = { id: Date.now(), symbol, threshold, type, currency, fired: false};
        // Add alert to state and localStorage
        setAlerts(prev => {
            const next = [...prev, alert];
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        })
    }, []);

    // Remove alert by ID
    const removeAlert = useCallback((id) => {
        setAlerts(prev => {
            const next = prev.filter(alert => alert.id !== id);
            localStorage.setItem(KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    useEffect(() => {

        const checkAlerts = async () => {
            const currentAlerts = read(); // Read latest alerts from localStorage
            console.log("Polling running...");
            if (currentAlerts.length === 0) {
                return; // No alerts to check
            }
            for (const alert of currentAlerts) {
                if (sentRef.current.has(alert.id) || alert.fired) {
                    continue; // Skip if alert is already active/already sent
                }
                try {
                    const response = await fetch(`http://localhost:5000/api/price/${encodeURIComponent(alert.symbol)}`);
                    const { price } = await response.json();
                    
                    // Ensure price and threshold are numbers for comparison
                    const priceNum = Number(price);
                    const thresholdNum = Number(alert.threshold);

                    const triggered = alert.type === "above"
                        ? priceNum >= thresholdNum
                        : priceNum <= thresholdNum;

                    if (triggered && Notification.permission === "granted") {
                        // Show notification
                        sentRef.current.add(alert.id); // Mark alert as active
                        // Persist fired state to localStorage preventing duplicates
                        const updated = read().map(a => a.id === alert.id ? { ...a, fired: true } : a);
                        localStorage.setItem(KEY, JSON.stringify(updated)); // Update alert as fired
                        setAlerts(updated); // Update state upon firing
                        // Show notification alert
                        try {
                            new Notification(`${alert.symbol} Price Alert`, {
                                body: `${alert.symbol} is now ${alert.currency}${priceNum.toFixed(2)} (${alert.type} alert set at ${alert.currency}${thresholdNum.toFixed(2)})`,
                                icon: "/Logo.png"
                            });
                        } catch (error) {console.error("Notification failed", error);
                        }

                    }
                } catch (error) {console.error("Alert check failed", error)} //Skip failed catches
            }
        }
    
    checkAlerts(); // Run immediately instead of waiting 1 minute
    const id = setInterval(checkAlerts, POLL_INTERVAL); // Check alerts every minute
    return () => clearInterval(id); // Cleanup on unmount
}, []); // Empty array to run once on mount, then reads fresh localStorage each poll

    return { alerts, addAlert, removeAlert };
}