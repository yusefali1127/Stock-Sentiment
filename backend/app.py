from urllib import response

import requests, os
from dotenv import load_dotenv
from flask import Flask, request,  jsonify
from flask_cors import CORS
import yfinance as yf # For stock data
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer # Sentiment analysis model
from bs4 import BeautifulSoup # For web scraping 
from urllib.parse import urlparse # For parsing URLs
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
        # Find matching stocks in yfinance
        results = yf.Search(query, max_results=3).quotes
        if not results:
            # Search returns no results
            return jsonify({"results": []}), 200
        return jsonify({
            "results": [
                {
                    "symbol": stock.get("symbol"),
                    "shortName": stock.get("shortname") or stock.get("longname") or stock.get("symbol"),
                    "exchange": stock.get("exchDisp") or stock.get("exch"),
                }
                for stock in results
            ]}), 200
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
            "pypi.org", "github.com", "sdomi.pl", "slickdeals.net", "dealnews.com", "prtimes.jp", "livedoor.jp", "livedoor.biz", "blog.jp",
            "fc2.com", "rlsbb.to", "jpcert.or.jp", "vippers.jp"
        ]

        params = {
            "q": stock_name,
            "language": "en",
            "searchIn": "title,description",
            "sortBy": "publishedAt",
            "pageSize": 100,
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

        website = info.get("website", "")
        # Extract domain for logo fetching
        domain = website.replace("https://", "").replace("http://", "").replace("www.", "").split("/")[0]
        logo = f"https://img.logo.dev/{domain}?token={os.getenv('LOGOAPI_KEY')}" if domain else None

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
                'logo': logo,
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

@app.route("/api/sentiment/url", methods=["POST"])
def sentiment_url():
    data = request.get_json(force=True) or {}

    # Get URL or array of URLs
    urls_input = data.get("urls") or ([data.get("url")] if data.get("url") else [])
    urls = [u.strip() for u in urls_input if u and u.strip()] # Clean and validate URLs

    # Return error if no valid URLs provided
    if not urls:
        return jsonify({"error": "No valid URL provided."}), 400
    
    compounds = []
    results = []

    for url in urls:
        # Validate URL and prevent SSRF
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            results.append({"url": url, "error": "Invalid URL."})
            continue
        try:
            response = requests.get(url, timeout=5, headers={"User-Agent": "Mozilla/5.0"}) # Fetch page content
            response.raise_for_status() # Raise error for bad status codes
        except requests.RequestException as e:
            results.append({"url": url, "error": f"Failed to fetch URL: {str(e)}"})
            continue
        
        soup = BeautifulSoup(response.text, "html.parser") # Parse the HTML
        title_tag = soup.find("title")
        title = title_tag.get_text(strip=True) if title_tag else "" # Extract title from HTML title tag

        # Try to find description in meta tags if available
        description_tag = (
            soup.find("meta", attrs={"property": "og:description"}) or
            soup.find("meta", attrs={"name": "description"}) or
            soup.find("meta", attrs={"name": "twitter:description"})
        )
        # # Extract description from meta tags
        description = description_tag["content"].strip() if description_tag and description_tag.get("content") else "" 
            
        # If no description found, fall back to title only
        text = f"{title}. {description}".strip()

        if not text:
            results.append({"url": url, "error": "Could not extract text from URL."})
            continue
        
        # Run sentiment analysis on extracted text
        score = analyser.polarity_scores(text)
        compound = float(score.get("compound", 0))
        compounds.append(compound) # Add compound score to list
        direction = "positive" if compound >= 0.05 else "negative" if compound <= -0.05 else "neutral"

        # Add results
        results.append({
            "title": title,
            "description": description,
            "url": url,
            "score": score,
            "compound": compound,
            "direction": direction
        })
    
    overall = sum(compounds) / len(compounds) if compounds else 0
    overall_direction = "positive" if overall >= 0.05 else "negative" if overall <= -0.05 else "neutral"
    return jsonify({
        "results": results,
        "overallSentiment": overall,
        "direction": overall_direction
    }), 200
 
    


if __name__ == '__main__':
    app.run(debug=True)