from urllib import response

import requests, os
from dotenv import load_dotenv
from flask import Flask, request,  jsonify
from flask_cors import CORS
import yfinance as yf # For stock data
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer # Sentiment analysis model
load_dotenv() # Load environment variables from .env file

news_key = os.getenv("NEWSAPI_KEY")
analyser = SentimentIntensityAnalyzer() # Initialize sentiment analyzer

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

@app.route('/api/search')
def search_stock():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Query parameter is required'}), 400
    
    try:
        stock = yf.Ticker(query)
        info = stock.info

        # If yfinance returns no meaningful data, the ticker doesn't exist
        if not info.get('symbol') or not info.get('shortName'):
            return jsonify({'results': []}), 200
        
        # Return stock info
        return jsonify({
            'results': [{
                'symbol': info.get('symbol'),
                'name': info.get('longName'),
                'shortName': info.get('shortName'),
                'price': info.get('regularMarketPrice'),
                'exchange': info.get('exchange'),
                'change': info.get('regularMarketChangePercent'),
                'logo': info.get('logo_url')
            }]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@app.route('/api/stock/<symbol>')
def get_stock_data(symbol):
    period = request.args.get('period', '1d') # Default to 1 day
    
    # Map period to appropriate interval for historical data
    interval_map = {
        "1d": "5m",     # 1 day = 5 minute intervals
        "1wk": "5m",   # 1 week = 5 minute intervals
        "1mo": "1d",    # 1 month = 1 day intervals
        "3mo": "1d",    # 3 months = 1 day intervals
        "1y": "1wk",    # 1 year = 1 week intervals
        "max": "1mo"    # max = 1 month intervals
    }
    interval = interval_map.get(period, "1d") 

    # yfinance 1d period only returns data from current trading day (starts 14:30)

    try:
        stock = yf.Ticker(symbol)
        info = stock.info
        price_history = []
        hist = stock.history(period=period, interval=interval)
        #news = stock.news

        stock_name = get_stock_name(symbol, info)

        blacklisted_domains = [
            "pypi.org", "github.com", "Sdomi.pl", "Slickdeals.net", "Dealnews.com"
        ]

        params = {
            "q": stock_name,
            "language": "en",
            "searchIn": "title,description",
            "sortBy": "publishedAt",
            "pageSize": 20,
            "excludeDomains": ",".join(blacklisted_domains),
            "apiKey": news_key,
        }
    
        response = requests.get("https://newsapi.org/v2/everything", params=params)
        news_data = response.json()

        for timestamp, row in hist.iterrows(): # Iterate over historical data rows
            price_history.append({
                'timestamp': int(timestamp.timestamp()),
                'open': row['Open'],
                'high': row['High'],
                'low': row['Low'],
                'close': row['Close'],
                'volume': row['Volume']
            })

        return jsonify({
            'results': [{
                'symbol': info.get('symbol'),
                'period': period,
                'name': info.get('longName'),
                'shortName': info.get('shortName'),
                'currentPrice': info.get('regularMarketPrice'),
                'exchange': info.get('exchange'),
                'currency': info.get('currency'),
                'change': info.get('regularMarketChangePercent'),
                'logo': info.get('logo_url'),
                'priceHistory': price_history,
                'news': news_data
            }]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
'''Get stock name to query NewsAPI for articles'''
def get_stock_name(symbol, info):
    
    suffixes = [
        "Limited", "Ltd", "Ltd.", "Corporation", "Inc", "Inc.", "Corporation", "Corp", "Corp.", "Incorporated", "Co", "Co.",
        "Holdings", "Group", "International", "Global", "PLC", "plc", "LLC", "llc", "Tech.", "Tech", "Technologies", "S.A.",
        "S.A", "A.G.", "AG", "A.G", "GmbH", "L.L.C."
    ]
    long_name = info.get("longName", "")
    short_name = info.get("shortName", "")
    clean_name = long_name.strip()

    clean_name = long_name
    # Check for suffix with comma or space before it
    for suffix in suffixes:
        if clean_name.endswith(f", {suffix}"):
            clean_name = clean_name[:-(len(f", {suffix}"))].strip()
        elif clean_name.endswith(f" {suffix}"):
            clean_name = clean_name[:-(len(f" {suffix}"))].strip()
        elif clean_name.endswith(suffix):
            clean_name = clean_name[:-len(suffix)].strip()
    
    return clean_name if clean_name else short_name

# Endpoint to get current stock price
@app.route('/api/price/<symbol>')
def get_current_price(symbol):
    try:
        stock = yf.Ticker(symbol)
        info = stock.info
        price = info.get('currentPrice')
        if price is None:
            return jsonify({"error": "Price data not available"}), 404
        return jsonify({"symbol": symbol, "price": price}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Sentiment analysis endpoint (takes list of articles and returns sentiment scores)
@app.route('/api/sentiment', methods=["POST"])
def sentiment():
    data = request.get_json(force=True) or {}
    symbol = data.get("symbol")
    articles = data.get("articles", [])
    scored = []
    compounds = []

    for a in articles:
        title = (a.get("title") or "").strip()
        description = (a.get("description") or "").strip()
        text = (title + ". " + description).strip()

        if not text:
            continue

        score = analyser.polarity_scores(text)
        compound = float(score.get("compound", 0))
        compounds.append(compound)

        scored.append({
            "title": title,
            "description": description,
            "url": a.get("url"),
            "score": score,
            "compound": compound # Neg, neu, pos
        })

    overall =  sum(compounds) / len(compounds) if compounds else 0

    if overall >= 0.05:
        direction = "positive"
    elif overall <= -0.05:
        direction = "negative"
    else:
        direction = "neutral"

    return jsonify({
        "overallSentiment": overall,
        "direction": direction,
        "articles": scored
        }
    )
        
if __name__ == '__main__':
    app.run(debug=True)