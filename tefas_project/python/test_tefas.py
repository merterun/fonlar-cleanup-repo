from tefas import Crawler
from datetime import datetime

# Create crawler instance
tefas = Crawler()

# Get today's data for a specific fund (let's try PPN)
data = tefas.fetch(
    start="2025-02-21",  # Today's date
    name="PPN",  # Fund code
    columns=[
        "code",
        "date", 
        "price",
        "market_cap",
        "number_of_investors"
    ]
)

# Display the data
print("\nFund Data:")
print(data)