import React, { useState, useEffect } from 'react';

export default function StockPage({ symbol }) {
    const [period, setPeriod] = useState('1d');
    const [cache, setCache] = useState({}); // Cache for stock data

    const periods = ['1d', '1wk', '1mo', '3mo', '1y', 'max'];
    
}