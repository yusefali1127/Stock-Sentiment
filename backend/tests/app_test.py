from app import app
import unittest
from unittest.mock import patch

class TestApp(unittest.TestCase):
    # Sets up the test client
    def setUp(self):
        self.client = app.test_client()
        app.testing = True

    def test_search_missing_query(self):
        response = self.client.get('/api/search')
        self.assertEqual(response.status_code, 400)
    
    # /api/sentiment
    @patch("app.yf.Search")
    def test_search_returns_results(self, mock_search):
        # Mock search results
        mock_search.return_value.quotes = [
            {"symbol": "AAPL", "shortname": "Apple Inc.", "exchDisp": "NASDAQ"},
        ]
        response = self.client.get('/api/search?query=apple')
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(data["results"][0]["symbol"], "AAPL")

    # /api/sentiment
    def test_sentiment_positive(self):
        payload = {
            "symbol": "AAPL",
            "articles": [{"title": "Apple hits five year record high", "description": "Apple have displayed great results with their new product line."}]
        }
        response = self.client.post("/api/sentiment", json=payload)
        data = response.get_json()
        self.assertIn("overallSentiment", data)
        self.assertIn("direction", data)
    
    # /api/sentiment/url
    def test_sentiment_url_invalid(self):
        response = self.client.post("/api/sentiment/url", json={"urls": ["fake-url"]})
        data = response.get_json()
        self.assertEqual(data["results"][0]["error"], "Invalid URL.")

    # /api/price/<symbol>
    @patch("app.yf.Ticker")
    def test_get_price(self, mock_ticker):
        mock_ticker.return_value.info = {"currentPrice": 130.0, "currency": "USD"}
        response = self.client.get("/api/price/AAPL")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["price"], 130.0)

    # /api/price/<symbol>
    @patch("app.yf.Ticker")
    def test_get_price_unavailable(self, mock_ticker):
        mock_ticker.return_value.info = {}
        response = self.client.get("/api/price/AAPL")
        self.assertEqual(response.status_code, 404)

if __name__ == '__main__':    
    unittest.main()