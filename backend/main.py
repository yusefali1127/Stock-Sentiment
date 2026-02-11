import os
import pip._vendor.requests as requests
from dotenv import load_dotenv

import yfinance as yf
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
analyser = SentimentIntensityAnalyzer()
load_dotenv()
news_key = os.getenv("NEWSAPI_KEY")

url = f"https://newsapi.org/v2/everything?q=MSFT OR Microsoft&language=en&sortBy=publishedAt&pageSize=5&apiKey={news_key}"
response = requests.get(url)
data = response.json()
for article in data["articles"]:
    print(f"Title: {article['title']}")
    print(f"Description: {article['description']}")
    print(f"URL: {article['url']}\n")
    print(analyser.polarity_scores(article['title'] + " " + article['description']))

data = yf.download("MSFT", start="2025-09-01", end="2025-12-31")
#print(data.head())

headline = "As Microsoft Forces Users to Ditch Windows 10, It Announces That It’s Also Turning Windows 11 into an AI-Controlled Monstrosity"
sentiment = analyser.polarity_scores(headline)
print(sentiment)