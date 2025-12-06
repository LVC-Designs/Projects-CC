import requests
from bs4 import BeautifulSoup

def decode_message(google_doc_url):
    # Fetch data from the Google Doc URL
    print(f"Fetching data from: {google_doc_url}")
    response = requests.get(google_doc_url)
    response.raise_for_status()  # Raise an exception for HTTP errors
    
    # Parse the HTML content
    soup = BeautifulSoup(response.text, 'html.parser')
    
    # Find the table in the document
    table = soup.find('table')
    if not table:
        print("No table found in the document. Printing first 200 chars of response:")
        print(response.text[:200])
        return
    
    # Extract coordinates and characters
    grid_data = []
    max_x = 0
    max_y = 0
    
    # Skip the header row
    rows = table.find_all('tr')[1:]  # Skip first row (header)
    
    for row in rows:
        cells = row.find_all('td')
        if len(cells) >= 3:  # Ensure we have x, character, and y
            try:
                x = int(cells[0].text.strip())
                char = cells[1].text.strip()
                y = int(cells[2].text.strip())
                
                grid_data.append((x, y, char))
                max_x = max(max_x, x)
                max_y = max(max_y, y)
            except ValueError as e:
                print(f"Skipping row due to conversion error: {e}")
    
    if not grid_data:
        print("No valid data was extracted from the table")
        return
    
    print(f"Grid dimensions: {max_x+1}x{max_y+1}")
    print(f"Total characters: {len(grid_data)}")
    
    # Create the grid (adding 1 to account for 0-indexing)
    grid = [[' ' for _ in range(max_x + 1)] for _ in range(max_y + 1)]
    
    # Fill in the grid with characters
    for x, y, char in grid_data:
        grid[y][x] = char
    
    # Create a single string with the message and save to a file
    message = ""
    for row in grid:
        line = ''.join(row)
        message += line + "\n"
        # Use safe printing to handle Unicode characters
        try:
            print(line)
        except UnicodeEncodeError:
            print("Line contains characters that can't be displayed in your console")
    
    # Save to a file to ensure we can see the content
    with open('secret_message.txt', 'w', encoding='utf-8') as f:
        f.write(message)
    
    print("\nMessage saved to 'secret_message.txt'")
    return message

# Example usage
if __name__ == "__main__":
    # Replace with the actual Google Doc URL when using
    example_url = "https://docs.google.com/document/d/e/2PACX-1vQGUck9HIFCyezsrBSnmENk5ieJuYwpt7YHYEzeNJkIb9OSDdx-ov2nRNReKQyey-cwJOoEKUhLmN9z/pub?fbclid=IwY2xjawIt9BVleHRuA2FlbQIxMAABHQqqkfCV9InqqYhr_TMP7kFAZSdTqHXx975OLW9f-XNf1UYleZhKo-0iWg_aem_p6WPm5_-HS5Kp25TEhfbCw"
    decode_message(example_url)