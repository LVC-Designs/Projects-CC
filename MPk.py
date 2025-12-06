import os
import tkinter as tk
from tkinter import filedialog, messagebox, ttk
import threading
import subprocess
import time

class MKVtoMP4Converter:
    def __init__(self, root):
        self.root = root
        self.root.title("MKV to MP4 Converter")
        self.root.geometry("650x450")
        self.root.resizable(False, False)
        
        # Variables
        self.input_files = []
        self.output_directory = ""
        
        # Create the UI
        self.create_ui()
        
    def create_ui(self):
        # Frame for file selection
        file_frame = tk.Frame(self.root, padx=10, pady=10)
        file_frame.pack(fill=tk.X)
        
        tk.Label(file_frame, text="Input MKV File(s):").grid(row=0, column=0, sticky=tk.W)
        
        self.file_listbox = tk.Listbox(file_frame, width=60, height=8)
        self.file_listbox.grid(row=1, column=0, rowspan=3, padx=(0, 10))
        
        scrollbar = tk.Scrollbar(file_frame, orient="vertical")
        scrollbar.config(command=self.file_listbox.yview)
        scrollbar.grid(row=1, column=1, rowspan=3, sticky=tk.NS)
        self.file_listbox.config(yscrollcommand=scrollbar.set)
        
        add_button = tk.Button(file_frame, text="Add Files", width=15, command=self.add_files)
        add_button.grid(row=1, column=2, padx=(0, 10), pady=5)
        
        remove_button = tk.Button(file_frame, text="Remove Selected", width=15, command=self.remove_file)
        remove_button.grid(row=2, column=2, padx=(0, 10), pady=5)
        
        clear_button = tk.Button(file_frame, text="Clear All", width=15, command=self.clear_files)
        clear_button.grid(row=3, column=2, padx=(0, 10), pady=5)

        # Frame for output directory selection
        output_frame = tk.Frame(self.root, padx=10, pady=10)
        output_frame.pack(fill=tk.X)
        
        tk.Label(output_frame, text="Output Directory:").grid(row=0, column=0, sticky=tk.W)
        
        self.output_entry = tk.Entry(output_frame, width=60)
        self.output_entry.grid(row=1, column=0, padx=(0, 10))
        
        browse_button = tk.Button(output_frame, text="Browse", width=15, command=self.select_output_dir)
        browse_button.grid(row=1, column=1)

        # Conversion options frame
        options_frame = tk.Frame(self.root, padx=10, pady=10)
        options_frame.pack(fill=tk.X)
        
        tk.Label(options_frame, text="Conversion Options:").grid(row=0, column=0, sticky=tk.W, columnspan=2)
        
        tk.Label(options_frame, text="Video Codec:").grid(row=1, column=0, sticky=tk.W, pady=5)
        self.video_codec = ttk.Combobox(options_frame, values=["copy", "h264", "h265"], width=15)
        self.video_codec.current(0)  # Default to "copy"
        self.video_codec.grid(row=1, column=1, sticky=tk.W, pady=5)
        
        tk.Label(options_frame, text="Audio Codec:").grid(row=2, column=0, sticky=tk.W, pady=5)
        self.audio_codec = ttk.Combobox(options_frame, values=["copy", "aac"], width=15)
        self.audio_codec.current(0)  # Default to "copy"
        self.audio_codec.grid(row=2, column=1, sticky=tk.W, pady=5)
        
        # Progress bar and status
        progress_frame = tk.Frame(self.root, padx=10, pady=10)
        progress_frame.pack(fill=tk.X)
        
        self.progress_var = tk.DoubleVar()
        self.progress_bar = ttk.Progressbar(progress_frame, variable=self.progress_var, maximum=100)
        self.progress_bar.pack(fill=tk.X, pady=10)
        
        self.status_label = tk.Label(progress_frame, text="Ready", anchor=tk.W)
        self.status_label.pack(fill=tk.X)
        
        # Convert button
        convert_button = tk.Button(self.root, text="Convert", width=20, command=self.start_conversion)
        convert_button.pack(pady=10)

    def add_files(self):
        files = filedialog.askopenfilenames(
            title="Select MKV files",
            filetypes=[("MKV files", "*.mkv")]
        )
        
        for file in files:
            if file not in self.input_files:
                self.input_files.append(file)
                self.file_listbox.insert(tk.END, os.path.basename(file))
    
    def remove_file(self):
        try:
            selected_index = self.file_listbox.curselection()[0]
            self.file_listbox.delete(selected_index)
            self.input_files.pop(selected_index)
        except IndexError:
            messagebox.showinfo("Info", "Please select a file to remove")
    
    def clear_files(self):
        self.file_listbox.delete(0, tk.END)
        self.input_files = []
    
    def select_output_dir(self):
        directory = filedialog.askdirectory(title="Select Output Directory")
        if directory:
            self.output_directory = directory
            self.output_entry.delete(0, tk.END)
            self.output_entry.insert(0, directory)
    
    def start_conversion(self):
        if not self.input_files:
            messagebox.showwarning("Warning", "Please add at least one MKV file")
            return
            
        if not self.output_directory:
            messagebox.showwarning("Warning", "Please select an output directory")
            return
            
        # Start conversion in a separate thread to avoid freezing the UI
        threading.Thread(target=self.convert_files, daemon=True).start()
    
    def convert_files(self):
        total_files = len(self.input_files)
        
        for i, input_file in enumerate(self.input_files):
            file_name = os.path.basename(input_file)
            output_file = os.path.join(
                self.output_directory, 
                os.path.splitext(file_name)[0] + ".mp4"
            )
            
            self.status_label.config(text=f"Converting: {file_name} ({i+1}/{total_files})")
            
            try:
                # Prepare the FFmpeg command
                cmd = [
                    "ffmpeg", "-i", input_file,
                    "-c:v", self.video_codec.get(),
                    "-c:a", self.audio_codec.get(),
                    "-y",  # Overwrite output files without asking
                    output_file
                ]
                
                # Run the conversion
                process = subprocess.Popen(
                    cmd, 
                    stdout=subprocess.PIPE, 
                    stderr=subprocess.PIPE,
                    universal_newlines=True
                )
                
                # Wait for the process to complete
                process.communicate()
                
                # Update progress
                self.progress_var.set((i + 1) / total_files * 100)
                
            except Exception as e:
                self.status_label.config(text=f"Error converting {file_name}: {str(e)}")
                messagebox.showerror("Error", f"Failed to convert {file_name}: {str(e)}")
        
        self.status_label.config(text="Conversion completed")
        messagebox.showinfo("Success", "All files have been converted")

def check_ffmpeg():
    """Check if FFmpeg is installed and accessible"""
    try:
        subprocess.run(["ffmpeg", "-version"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        return True
    except FileNotFoundError:
        return False

if __name__ == "__main__":
    # Check if FFmpeg is installed
    if not check_ffmpeg():
        print("Error: FFmpeg is not installed or not in PATH")
        messagebox.showerror(
            "FFmpeg Not Found", 
            "FFmpeg is required but not found. Please install FFmpeg and make sure it's in your PATH."
        )
        exit(1)
    
    # Start the application
    root = tk.Tk()
    app = MKVtoMP4Converter(root)
    root.mainloop()