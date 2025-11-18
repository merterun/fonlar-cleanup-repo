from tefas import Crawler
import json
from datetime import datetime, timedelta
import pandas as pd

def fetch_and_save():
    try:
        tefas = Crawler()
        end_date = datetime.now()
        start_date = end_date - timedelta(days=365)  # Get 1 year of data
        
        print(f"Fetching data from {start_date.strftime('%Y-%m-%d')} to {end_date.strftime('%Y-%m-%d')}")
        
        # Fetch the data with all columns
        data = tefas.fetch(
            start=start_date.strftime("%Y-%m-%d"),
            end=end_date.strftime("%Y-%m-%d"),
            name="PPN"
        )
        
        print("Data received:")
        print(data.head())
        print("\nColumns available:", data.columns.tolist())
        print("\nNumber of rows:", len(data))

        if len(data) == 0:
            raise ValueError("No data received from TEFAS")

        # Convert price to numeric, removing any currency symbols or commas
        data['price'] = data['price'].replace('[\$,]', '', regex=True).astype(float)
        
        # Get the dates we need for calculations
        latest_date = data.index.max()
        month_ago = latest_date - pd.Timedelta(days=30)
        three_months_ago = latest_date - pd.Timedelta(days=90)
        six_months_ago = latest_date - pd.Timedelta(days=180)
        year_ago = latest_date - pd.Timedelta(days=365)
        
        # Get the closest dates to our target dates
        latest_price = data.loc[latest_date, 'price']
        month_ago_price = data.loc[data.index >= month_ago, 'price'].iloc[0]
        three_months_ago_price = data.loc[data.index >= three_months_ago, 'price'].iloc[0]
        six_months_ago_price = data.loc[data.index >= six_months_ago, 'price'].iloc[0]
        year_ago_price = data.loc[data.index >= year_ago, 'price'].iloc[0]
        
        # Calculate returns
        monthly_return = ((latest_price - month_ago_price) / month_ago_price) * 100
        quarterly_return = ((latest_price - three_months_ago_price) / three_months_ago_price) * 100
        half_yearly_return = ((latest_price - six_months_ago_price) / six_months_ago_price) * 100
        yearly_return = ((latest_price - year_ago_price) / year_ago_price) * 100
        
        # Prepare the data for JSON
        fund_data = {
            'title': 'NUROL PORTFÖY PARA PİYASASI FONU',
            'price': float(latest_price),
            'market_cap': float(data['market_cap'].iloc[-1]) if 'market_cap' in data.columns else None,
            'number_of_investors': int(data['number_of_investors'].iloc[-1]) if 'number_of_investors' in data.columns else None,
            'dates': [d.strftime("%Y-%m-%d") for d in data.index],
            'prices': [float(x) for x in data['price'].tolist()],
            'returns': {
                'monthly': float(monthly_return),
                'quarterly': float(quarterly_return),
                'half_yearly': float(half_yearly_return),
                'yearly': float(yearly_return)
            }
        }
        
        # Save to JSON file
        with open('../website/fund_data.json', 'w') as f:
            json.dump(fund_data, f, indent=2)
            print("\nData saved successfully to fund_data.json")
            
    except Exception as e:
        print(f"\nError encountered: {str(e)}")
        print("\nFull error details:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    fetch_and_save()