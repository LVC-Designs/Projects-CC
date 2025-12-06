import tkinter as tk
from tkinter import ttk, messagebox
import threading
import random
import time
import sys

# Try importing pyautogui and keyboard with error handling
try:
    import pyautogui
    PYAUTOGUI_AVAILABLE = True
except ImportError:
    PYAUTOGUI_AVAILABLE = False

try:
    import keyboard
    KEYBOARD_AVAILABLE = True
except ImportError:
    KEYBOARD_AVAILABLE = False

class AutoClickerApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Auto Clicker")
        self.root.geometry("400x600")  # Set fixed window size
        
        # Check for required libraries
        if not PYAUTOGUI_AVAILABLE or not KEYBOARD_AVAILABLE:
            self.show_dependency_error()
            return
            
        # Initialize variables
        self.running = False
        self.click_thread = None
        self.click_count = 0
        self.shortcut_key = "F6"
        
        # Create main frame with padding
        main_frame = ttk.Frame(root, padding=10)
        main_frame.pack(fill="both", expand=True)
        
        # Click Location Section
        location_frame = ttk.LabelFrame(main_frame, text="Click Location", padding=5)
        location_frame.pack(fill="x", padx=5, pady=5)
        
        self.location_var = tk.StringVar(value="current")
        
        ttk.Radiobutton(
            location_frame, 
            text="Current Mouse Position", 
            variable=self.location_var, 
            value="current"
        ).pack(anchor="w")
        
        ttk.Radiobutton(
            location_frame, 
            text="Fixed Position", 
            variable=self.location_var, 
            value="fixed"
        ).pack(anchor="w")
        
        fixed_pos_frame = ttk.Frame(location_frame)
        fixed_pos_frame.pack(fill="x", pady=5)
        
        ttk.Label(fixed_pos_frame, text="X:").grid(row=0, column=0, padx=5)
        self.x_var = tk.StringVar(value="0")
        ttk.Entry(fixed_pos_frame, width=6, textvariable=self.x_var).grid(row=0, column=1, padx=5)
        
        ttk.Label(fixed_pos_frame, text="Y:").grid(row=0, column=2, padx=5)
        self.y_var = tk.StringVar(value="0")
        ttk.Entry(fixed_pos_frame, width=6, textvariable=self.y_var).grid(row=0, column=3, padx=5)
        
        ttk.Button(
            fixed_pos_frame, 
            text="Get Position", 
            command=self.get_current_position
        ).grid(row=0, column=4, padx=5)
        
        # Click Type Section
        click_type_frame = ttk.LabelFrame(main_frame, text="Click Type", padding=5)
        click_type_frame.pack(fill="x", padx=5, pady=5)
        
        self.click_type_var = tk.StringVar(value="left")
        
        ttk.Radiobutton(
            click_type_frame, 
            text="Left Click", 
            variable=self.click_type_var, 
            value="left"
        ).grid(row=0, column=0, sticky="w", padx=5)
        
        ttk.Radiobutton(
            click_type_frame, 
            text="Right Click", 
            variable=self.click_type_var, 
            value="right"
        ).grid(row=0, column=1, sticky="w", padx=5)
        
        ttk.Radiobutton(
            click_type_frame, 
            text="Double Left Click", 
            variable=self.click_type_var, 
            value="double_left"
        ).grid(row=1, column=0, sticky="w", padx=5, pady=3)
        
        # Click Interval Section
        interval_frame = ttk.LabelFrame(main_frame, text="Click Interval", padding=5)
        interval_frame.pack(fill="x", padx=5, pady=5)
        
        self.interval_var = tk.StringVar(value="fixed")
        
        ttk.Radiobutton(
            interval_frame, 
            text="Fixed Interval (ms)", 
            variable=self.interval_var, 
            value="fixed"
        ).pack(anchor="w")
        
        fixed_interval_frame = ttk.Frame(interval_frame)
        fixed_interval_frame.pack(fill="x", pady=5)
        
        self.interval_ms_var = tk.StringVar(value="1000")
        ttk.Entry(
            fixed_interval_frame, 
            width=8, 
            textvariable=self.interval_ms_var
        ).pack(side="left", padx=5)
        
        ttk.Radiobutton(
            interval_frame, 
            text="Random Interval (ms)", 
            variable=self.interval_var, 
            value="random"
        ).pack(anchor="w")
        
        random_interval_frame = ttk.Frame(interval_frame)
        random_interval_frame.pack(fill="x", pady=5)
        
        ttk.Label(random_interval_frame, text="Min:").pack(side="left", padx=3)
        self.min_interval_var = tk.StringVar(value="500")
        ttk.Entry(
            random_interval_frame, 
            width=8, 
            textvariable=self.min_interval_var
        ).pack(side="left", padx=3)
        
        ttk.Label(random_interval_frame, text="Max:").pack(side="left", padx=3)
        self.max_interval_var = tk.StringVar(value="2000")
        ttk.Entry(
            random_interval_frame, 
            width=8, 
            textvariable=self.max_interval_var
        ).pack(side="left", padx=3)
        
        # Click Count Section
        count_frame = ttk.LabelFrame(main_frame, text="Click Count", padding=5)
        count_frame.pack(fill="x", padx=5, pady=5)
        
        self.count_var = tk.StringVar(value="unlimited")
        
        ttk.Radiobutton(
            count_frame, 
            text="Unlimited Clicks", 
            variable=self.count_var, 
            value="unlimited"
        ).pack(anchor="w")
        
        ttk.Radiobutton(
            count_frame, 
            text="Fixed Number of Clicks", 
            variable=self.count_var, 
            value="fixed"
        ).pack(anchor="w")
        
        fixed_count_frame = ttk.Frame(count_frame)
        fixed_count_frame.pack(fill="x", pady=5)
        
        self.click_count_var = tk.StringVar(value="100")
        ttk.Entry(
            fixed_count_frame, 
            width=8, 
            textvariable=self.click_count_var
        ).pack(side="left", padx=5)
        
        # Hotkey Section
        hotkey_frame = ttk.LabelFrame(main_frame, text="Control", padding=5)
        hotkey_frame.pack(fill="x", padx=5, pady=5)
        
        ttk.Label(hotkey_frame, text="Hotkey:").pack(side="left", padx=5)
        self.hotkey_var = tk.StringVar(value=self.shortcut_key)
        ttk.Entry(hotkey_frame, width=8, textvariable=self.hotkey_var).pack(side="left", padx=5)
        
        ttk.Button(
            hotkey_frame, 
            text="Set Hotkey", 
            command=self.set_hotkey
        ).pack(side="left", padx=5)
        
        # Status Section
        status_frame = ttk.LabelFrame(main_frame, text="Status", padding=5)
        status_frame.pack(fill="x", padx=5, pady=5)
        
        self.status_var = tk.StringVar(value="Ready")
        ttk.Label(status_frame, textvariable=self.status_var).pack(anchor="w", padx=5, pady=5)
        
        self.clicks_var = tk.StringVar(value="Clicks: 0")
        ttk.Label(status_frame, textvariable=self.clicks_var).pack(anchor="w", padx=5, pady=2)
        
        # Control Buttons
        button_frame = ttk.Frame(main_frame, padding=5)
        button_frame.pack(fill="x", padx=5, pady=5)
        
        ttk.Button(
            button_frame, 
            text="Start (F6)", 
            command=self.start_clicking
        ).pack(side="left", padx=5, expand=True, fill="x")
        
        ttk.Button(
            button_frame, 
            text="Stop (F6)", 
            command=self.stop_clicking
        ).pack(side="left", padx=5, expand=True, fill="x")
        
        ttk.Button(
            button_frame, 
            text="Exit", 
            command=self.exit_app
        ).pack(side="left", padx=5, expand=True, fill="x")
        
        # Register global hotkey if available
        if KEYBOARD_AVAILABLE:
            try:
                keyboard.add_hotkey(self.shortcut_key, self.toggle_clicking)
            except Exception as e:
                messagebox.showwarning("Hotkey Warning", f"Failed to register hotkey: {str(e)}\nYou can still use the buttons.")
    
    def show_dependency_error(self):
        error_message = "Missing required libraries:\n\n"
        
        if not PYAUTOGUI_AVAILABLE:
            error_message += "- pyautogui\n"
        if not KEYBOARD_AVAILABLE:
            error_message += "- keyboard\n"
        
        error_message += "\nPlease install them using pip:\n"
        error_message += "pip install pyautogui keyboard"
        
        error_label = ttk.Label(self.root, text=error_message, justify="center", padding=20)
        error_label.pack(expand=True)
        
        exit_button = ttk.Button(self.root, text="Exit", command=self.root.destroy)
        exit_button.pack(pady=10)
        
    def get_current_position(self):
        if not PYAUTOGUI_AVAILABLE:
            return
            
        # Give user 3 seconds to position the mouse
        self.status_var.set("Position mouse in 3 seconds...")
        self.root.update()
        time.sleep(3)
        
        x, y = pyautogui.position()
        self.x_var.set(str(x))
        self.y_var.set(str(y))
        self.status_var.set(f"Position captured: {x}, {y}")
    
    def set_hotkey(self):
        if not KEYBOARD_AVAILABLE:
            messagebox.showinfo("Feature Unavailable", "Keyboard module not available.")
            return
            
        new_key = self.hotkey_var.get()
        
        try:
            # Remove the old hotkey
            keyboard.remove_hotkey(self.shortcut_key)
            
            # Set the new hotkey
            self.shortcut_key = new_key
            keyboard.add_hotkey(self.shortcut_key, self.toggle_clicking)
            
            self.status_var.set(f"Hotkey set to: {new_key}")
        except Exception as e:
            messagebox.showerror("Error", f"Failed to set hotkey: {str(e)}")
    
    def toggle_clicking(self):
        if self.running:
            self.stop_clicking()
        else:
            self.start_clicking()
    
    def start_clicking(self):
        if self.running or not PYAUTOGUI_AVAILABLE:
            return
        
        self.running = True
        self.click_count = 0
        self.clicks_var.set("Clicks: 0")
        
        # Create and start the clicking thread
        self.click_thread = threading.Thread(target=self.clicking_loop)
        self.click_thread.daemon = True
        self.click_thread.start()
        
        self.status_var.set("Running...")
    
    def stop_clicking(self):
        self.running = False
        self.status_var.set("Stopped. Clicks: " + str(self.click_count))
    
    def clicking_loop(self):
        try:
            max_clicks = float('inf')
            if self.count_var.get() == "fixed":
                try:
                    max_clicks = int(self.click_count_var.get())
                except ValueError:
                    max_clicks = 100  # Default value
            
            while self.running and self.click_count < max_clicks:
                # Determine click position
                location_type = self.location_var.get()
                
                if location_type == "current":
                    # Use current mouse position
                    x, y = pyautogui.position()
                else:  # fixed
                    try:
                        x = int(self.x_var.get())
                        y = int(self.y_var.get())
                    except ValueError:
                        x, y = pyautogui.position()
                
                # Move the mouse
                pyautogui.moveTo(x, y)
                
                # Perform click based on click type
                click_type = self.click_type_var.get()
                
                if click_type == "left":
                    pyautogui.click(button="left")
                elif click_type == "right":
                    pyautogui.click(button="right")
                elif click_type == "double_left":
                    pyautogui.doubleClick(button="left")
                
                # Increment click counter
                self.click_count += 1
                
                # Update the UI with the current count
                self.clicks_var.set(f"Clicks: {self.click_count}")
                
                # Check if we've reached the maximum click count
                if self.count_var.get() == "fixed" and self.click_count >= max_clicks:
                    self.running = False
                    break
                
                # Determine delay before next click
                interval_type = self.interval_var.get()
                
                if interval_type == "fixed":
                    try:
                        delay_ms = int(self.interval_ms_var.get())
                    except ValueError:
                        delay_ms = 1000  # Default value
                else:  # random
                    try:
                        min_ms = int(self.min_interval_var.get())
                        max_ms = int(self.max_interval_var.get())
                        delay_ms = random.randint(min_ms, max_ms)
                    except ValueError:
                        delay_ms = random.randint(500, 2000)  # Default values
                
                # Wait before the next click
                time.sleep(delay_ms / 1000)  # Convert to seconds
            
            # Update status when loop ends
            if not self.running:
                self.status_var.set("Stopped. Clicks: " + str(self.click_count))
            else:
                self.status_var.set("Completed. Clicks: " + str(self.click_count))
                self.running = False
            
        except Exception as e:
            self.running = False
            self.status_var.set("Error: " + str(e))
    
    def exit_app(self):
        # Clean up resources and exit
        if KEYBOARD_AVAILABLE:
            try:
                keyboard.remove_hotkey(self.shortcut_key)
            except:
                pass
            
        self.running = False
        if self.click_thread and self.click_thread.is_alive():
            self.click_thread.join(1)  # Wait max 1 second for thread to finish
        
        self.root.quit()
        self.root.destroy()

if __name__ == "__main__":
    # Create and run the app
    root = tk.Tk()
    app = AutoClickerApp(root)
    root.mainloop()