// Adds up ASCII values of symbol characters to have a fixed value ensuring they always have the same colour.
// Selection of avatar background colours
const avatarColours = [
    "#1976d2", "#9c27b0", "#d32f2f", "#00796b", "#f57c00",
    "#303f9f", "#c2185b", "#7b1fa2", "#512da8", "#303f9f",
];

export const getAvatarColour = (symbol) => {
    const index = [...symbol].reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return avatarColours[index % avatarColours.length];
}

// Convert code to symbol
export const getCurrencySymbol = (currencyCode) => {
    // Add more symbols if needed
    const symbols = {
        USD: "$",
        EUR: "€",
        GBP: "£",
        JPY: "¥",
        CNY: "¥",
        INR: "₹",
    };
    return symbols[currencyCode] || currencyCode;
}