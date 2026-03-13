
import { Box, Paper, Card, CardContent, Typography, Link } from '@mui/material';


export default function StockNews({ news }) {
    if (!news || news.length === 0) {
        return <Typography variant="body1">No news available.</Typography>;
    }

    return (
        <Box sx={{ maxHeight: "600px", overflowX: "hidden", overflowY: "auto" }}>
            {news.map((article, index) => (
                <Box key={index}>
                    <Card variant="outlined" sx={{ mb: 2, width: "100%" }}>
                        <CardContent>
                            <Link
                                href={article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                underline="hover"
                                color="inherit"
                            >
                                <Typography variant="h6" gutterBottom>
                                    {article.title}
                                </Typography>
                            </Link>

                            <Typography variant="body2" sx={{ mb: 1.5, wordBreak: "break-word", overflowWrap: "break-word" }}>
                                {article.description}
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                                {article.source?.name} - {new Date(article.publishedAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric"
                                })}
                            </Typography>
                        </CardContent>
                    </Card>
                </Box>
            ))}
        </Box>
    )
}