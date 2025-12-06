import numpy as np
from PIL import Image
import random
import os
from datetime import datetime

def generate_random_art(width=800, height=800):
    # Create a blank image with random background color
    background_color = (
        random.randint(0, 255),
        random.randint(0, 255),
        random.randint(0, 255)
    )
    
    img = Image.new('RGB', (width, height), background_color)
    pixels = img.load()
    
    # Choose a random generation method
    method = random.choice(['noise', 'gradients', 'shapes', 'swirls'])
    
    if method == 'noise':
        # Generate random noise
        for x in range(width):
            for y in range(height):
                r = int((random.random() * 0.5 + 0.5) * 255)
                g = int((random.random() * 0.5 + 0.5) * 255)
                b = int((random.random() * 0.5 + 0.5) * 255)
                pixels[x, y] = (r, g, b)
    
    elif method == 'gradients':
        # Generate gradient pattern
        for x in range(width):
            for y in range(height):
                r = int(255 * (0.5 + 0.5 * np.sin(x/30)))
                g = int(255 * (0.5 + 0.5 * np.cos(y/30)))
                b = int(255 * (0.5 + 0.5 * np.sin((x+y)/60)))
                pixels[x, y] = (r, g, b)
    
    elif method == 'shapes':
        # Draw random shapes
        for _ in range(50):  # Number of shapes
            shape_type = random.choice(['circle', 'rectangle'])
            color = (
                random.randint(0, 255),
                random.randint(0, 255),
                random.randint(0, 255)
            )
            
            x0 = random.randint(0, width)
            y0 = random.randint(0, height)
            
            if shape_type == 'circle':
                radius = random.randint(20, 100)
                for x in range(max(0, x0-radius), min(width, x0+radius)):
                    for y in range(max(0, y0-radius), min(height, y0+radius)):
                        if (x - x0)**2 + (y - y0)**2 <= radius**2:
                            pixels[x, y] = color
            
            elif shape_type == 'rectangle':
                w = random.randint(20, 150)
                h = random.randint(20, 150)
                for x in range(max(0, x0), min(width, x0+w)):
                    for y in range(max(0, y0), min(height, y0+h)):
                        pixels[x, y] = color
    
    elif method == 'swirls':
        # Generate swirl pattern
        cx, cy = width // 2, height // 2
        for x in range(width):
            for y in range(height):
                dx, dy = x - cx, y - cy
                distance = np.sqrt(dx**2 + dy**2)
                angle = np.arctan2(dy, dx) + distance / 30.0
                
                r = int(255 * (0.5 + 0.5 * np.sin(angle)))
                g = int(255 * (0.5 + 0.5 * np.cos(angle + np.pi/3)))
                b = int(255 * (0.5 + 0.5 * np.sin(angle + 2*np.pi/3)))
                
                pixels[x, y] = (r, g, b)
    
    # Apply some effects
    if random.random() < 0.5:
        from PIL import ImageFilter
        filter_types = [ImageFilter.BLUR, ImageFilter.CONTOUR, ImageFilter.SHARPEN, ImageFilter.SMOOTH]
        img = img.filter(random.choice(filter_types))
    
    return img

def main():
    # Create an output directory if it doesn't exist
    output_dir = "random_art"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    # Generate a unique filename based on timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{output_dir}/abstract_art_{timestamp}.png"
    
    # Generate and save the art
    img = generate_random_art()
    img.save(filename)
    print(f"Random abstract art generated and saved as {filename}")

if __name__ == "__main__":
    main()