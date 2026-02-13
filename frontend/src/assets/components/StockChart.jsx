import React from "react";
import { Line } from "react-chartjs-2";
import { Box, Typography } from "@mui/material";
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale } from "chart.js/auto";
import 'chartjs-adapter-date-fns';


Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale);

export default function StockChart({ priceHistory, stockName, symbol, period}) {
    // If priceHistory is null or empty, display message 
    if (!priceHistory || priceHistory.length === 0) {
        return <Typography variant="body1">No data available for the selected period.</Typography>;
    }

    const mapTimeUnit = () => {
        switch (period) {
            case "1d": return "minute";
            case "1wk": return "hour";
            case "1mo": return "day";
            case "3mo": return "day";
            case "1y": return "week";
            case "max": return "month";
            default: return "day";
        }
    }

    const chartData = {
        labels: priceHistory.map(item => new Date(item.timestamp * 1000)), // Convert UNIX timestamp to JavaScript Date
        datasets: [
            {
                label: "Price",
                data: priceHistory.map(item => item.close),
                fill: false,
                borderColor: "rgb(75, 192, 192)",
                backgroundColor: "rgba(75, 192, 192, 0.2)",
                tension: 0.1,
                pointRadius: period === '1d' ? 1 : 0, // Show points for 1d, hide for longer periods
            }
        ]
    };
    
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false, // Hide legend since we only have one dataset
            },
            title: {
                display: true,
                text: `${stockName} (${symbol}) - (${period}) Price`,
            },
            tooltip: {
                callbacks: {
                    label: (context) => `$${context.parsed.y.toFixed(2)}` // Format tooltip to show price with 2 decimal places
                }
            }
        },
        scales: {
            x: {
                type: 'time',
                time: {
                    unit: mapTimeUnit(),
                    displayFormats: {
                        minute: "HH:mm",
                        hour: "MMM dd HH:mm",
                        day: "MMM dd",
                        week: "MMM dd yyyy",
                        month: "MMM yyyy"
                    }
                }
            },
            y: {
                beginAtZero: false,
                ticks: {
                    callback: (value) => `$${value.toFixed(2)}` // Format y-axis ticks as currency
                }
            }
        }
    };

    return (
        <Box sx={{ height:400, maxWidth: '100%' }}>
            <Line data={chartData} options={options} />
        </Box>
    )
}