import os
import requests
from dotenv import load_dotenv

load_dotenv()

token = os.getenv("GITHUB_TOKEN")

print("Token loaded:", bool(token))
print("Token starts with:", token[:4] if token else "No token")

headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "GitTracker-Prototype"
}

if token:
    headers["Authorization"] = f"token {token}"

response = requests.get("https://api.github.com/rate_limit", headers=headers)

print(response.json())