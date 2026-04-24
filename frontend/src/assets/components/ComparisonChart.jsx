import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale } from "chart.js/auto";
import { Box, Typography } from "@mui/material";
import "chartjs-adapter-date-fns";
import { max } from "date-fns";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, TimeScale);

const COLOURS = [
    { border: 'rgba(75, 192, 192, 1)', background: 'rgba(75, 192, 192, 0.2)' },
    { border: 'rgba(255, 99, 132, 1)', background: 'rgba(255, 99, 132, 0.2)' },
    { border: 'rgba(255, 205, 86, 1)', background: 'rgba(255, 206, 86, 0.2)' }, 
    { border: 'rgba(54, 162, 235, 1)', background: 'rgba(54, 162, 235, 0.2)' },
    { border: 'rgba(153, 102, 255, 1)', background: 'rgba(153, 102, 255, 0.2)' },
];

export default function ComparisonChart({ seriesData, period }) {
    // If no data is available
    if (!seriesData || seriesData.length === 0) {
        return <Typography variant="h6" align="center">No data available.</Typography>;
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
    };

    const datasets = seriesData.map((series, index) => {
        const first = series.priceHistory[0]?.close;
        if (!first) return null; // Skip if no data
        const colour = COLOURS[index % COLOURS.length]; // Each series gets a colour
        return {
            label: series.symbol,
            data: series.priceHistory.map(item => ({
                x: new Date(item.timestamp * 1000), // Convert UNIX timestamp to JavaScript Date
                y: ((item.close - first) / first) * 100 // Calculate percentage change from the first price
            })),
            fill: false,
            borderColor: colour.border,
            backgroundColor: colour.background,
            tension: 0.1,
            pointRadius: period === "1d" ? 1 : 0, // Show points for 1d, hide for longer periods
        };
    }).filter(Boolean) // Remove null entries
    
    // Chart options
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true },
            title: {
                display: true,
                text: `Stock Comparison (${period}) - Percentage Change from Start`,
            },
            tooltip: {
                callbacks: {
                    // Format tooltip to show percentage change
                    label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y >= 0 ? "+" : ""}${ctx.parsed.y.toFixed(2)}%`,
                }
            }
        },
        scales: {
            x: {
                type: "time",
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
                title: { display: true, text: "Percentage Change (%)" },
                ticks: {
                    callback: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}%` // Format y-axis ticks as percentage
                }
            }
        }
    };
    // Render chart
    return (
        <Box sx={{ height: 450, maxWidth: "100%" }}>
            <Line data={{ datasets }} options={options} />
        </Box>
    );
}