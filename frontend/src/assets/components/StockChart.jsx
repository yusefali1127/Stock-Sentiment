import React from "react";
import { Line } from "react-chartjs-2";
import { Box, Typography } from "@mui/material";
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale } from "chart.js/auto";
import 'chartjs-adapter-date-fns';


Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale);

// Plugin to draw sentiment arrows on the chart
const sentimentPlugin = {
    id: "sentimentArrows",
    afterDatasetsDraw(chart, _args, pluginOptions) {
        const markers = pluginOptions?.markers || [];
        if (!markers.length) return; // No markers to draw

        const { ctx, chartArea, scales } = chart;
        const xScale = scales?.x;
        if (!xScale) return; // xScale is required to position markers

        const y = chartArea.top + 12; // Position arrows near the top of the chart
        const size = 7; // Arrow size

        ctx.save();
        ctx.globalAlpha = 0.85; // Slightly transparent arrows

        for (const m of markers) {
            if (!m?.date || typeof m.compound !== "number") continue; // Validate marker data

            const x = xScale.getPixelForValue(m.date.getTime()); // Convert date to pixel position
            if (x < chartArea.left || x > chartArea.right) continue; // Skip markers outside chart area

            const dir = 
                m.compound >= 0.05 ? "up" :
                m.compound <= -0.05 ? "down" :
                "neutral";
            
            if (dir === "neutral") continue; // Skip neutral sentiment

            ctx.fillStyle = dir === "up" ? "rgba(46, 125, 50, 0.95)" : "rgba(211, 47, 47, 0.95)"; 

            ctx.beginPath();
            if (dir === "up") {
                ctx.moveTo(x, y -size); // Top point
                ctx.lineTo(x - size, y +size); // Bottom left
                ctx.lineTo(x + size, y + size); // Bottom right
            } else {
                ctx.moveTo(x, y + size); // Bottom point
                ctx.lineTo(x - size, y - size); // Top left
                ctx.lineTo(x + size, y - size); // Top right
            }
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
}

export default function StockChart({ priceHistory, stockName, symbol, period, sentimentArrows = [] }) {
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
            },
            // Pass sentiment markers to the plugin
            sentimentArrows: { markers: sentimentArrows }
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
            <Line data={chartData} options={options} plugins={[sentimentPlugin]} />
        </Box>
    )
}