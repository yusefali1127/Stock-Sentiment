import React from "react";
import { Line } from "react-chartjs-2";
import { Box, Typography } from "@mui/material";
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale } from "chart.js/auto";
import 'chartjs-adapter-date-fns';

// Register chart.js components
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale);

// Plugin to draw sentiment arrows on the chart
const sentimentPlugin = {
    id: "sentimentArrows",
    afterEvent(chart, args, pluginOptions) {
        const event = args.event;
        const markers = pluginOptions?.markers || [];
        // Check if event is a tooltip hover
        if (event.type !== "mousemove" && event.type !== "mouseout") return;
        if (event.type === "mouseout") {
            if (chart._hoveredSentimentMarker) {
                chart._hoveredSentimentMarker = null;
                args.changed = true; // Trigger redraw to remove highlight
            }
            return;
        }

        const { chartArea, scales } = chart;
        const xScale = scales?.x;
        if (!xScale) return;

        const y = chartArea.top + 12; // Same y position as arrows
        const hitRadius = 10; // Hover detection radius
        let found = null;

        for (const marker of markers) {
            if (!marker?.date || typeof marker.compound !== "number") continue;
            const dir = marker.compound >= 0.05 ? "up" : marker.compound <= -0.05 ? "down" : "neutral"; 
            if (dir === "neutral") continue; // Skip neutral sentiment

            const x = xScale.getPixelForValue(marker.date.getTime());
            if (x < chartArea.left || x > chartArea.right) continue;

            if (Math.abs(event.x - x) <= hitRadius && Math.abs(event.y - y) <= hitRadius) {
                found = { ...marker, px: x, py: y};
                break;
            }
        }

        // Update state if hovered marker has changed
        const prev = chart._hoveredSentimentMarker;
        const hasChanged = (!prev && found) || (prev && !found) || (prev && found && prev.px !== found.px);
        if (hasChanged) {
            chart._hoveredSentimentMarker = found;
            args.changed = true; // Trigger redraw to show/hide highlight
        }
    },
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
            
            // Arrow colours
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

        // Draw hover tooltip
        const hovered = chart._hoveredSentimentMarker;
        if (!hovered) return;

        const { px, py, compound } = hovered;
        // Tooltip sentiment direction
        const label = `${compound >= 0 ? "+" : ""}${compound.toFixed(2)}`;
        const padding = 6;
        const boxHeight = 22;
        ctx.save();
        ctx.font = "bold 12px sans-serif";
        // Calculate tooltip dimensions
        const textWidth = ctx.measureText(label).width;
        const boxWidth = textWidth + padding * 2;
        

        // Position tooltip above arrow, move below if near top edge
        let tx = px - boxWidth / 2;
        let ty = py - size - boxHeight - 4;
        if (ty < chartArea.top) {
            ty = py + size + 4;
        }

        tx = Math.max(chartArea.left, Math.min(tx, chartArea.right - boxWidth)); // Keep within horizontal bounds
        ctx.globalAlpha = 0.92; // Slight transparency for tooltip
        // Green for positive, red for negative
        ctx.fillStyle = compound >= 0.05 ? "rgba(46, 125, 50, 0.95)" : "rgba(211, 47, 47, 0.95)"; 
        ctx.beginPath();
        ctx.roundRect(tx, ty, boxWidth, boxHeight, 4);
        ctx.fill();
        ctx.globalAlpha = 1 // Text opacity
        ctx.fillStyle = "#fff"; // White text
        ctx.textBaseline = "middle"; // Centre of text box
        ctx.fillText(label, tx + padding, ty + boxHeight / 2); // Draw text with padding
        ctx.restore();

    }
}

export default function StockChart({ priceHistory, stockName, symbol, period, sentimentArrows = [], currency = "$" }) {
    // If priceHistory is null or empty, display message 
    if (!priceHistory || priceHistory.length === 0) {
        return <Typography variant="body1">No data available for the selected period.</Typography>;
    }

    // Map period to interval for x-axis 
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
                    label: (context) => `${currency}${context.parsed.y.toFixed(2)}` // Format tooltip to show price with 2 decimal places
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
                    callback: (value) => `${currency}${value.toFixed(2)}` // Format y-axis ticks as currency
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