import numpy as np
import sounddevice as sd
from scipy.signal import sawtooth
import time

# Audio settings
SAMPLE_RATE = 44100  # Hz
DURATION = 1.0       # Seconds per note

# Function to generate a basic tone
def generate_tone(frequency, wave_type="sine", amplitude=0.5):
    t = np.linspace(0, DURATION, int(SAMPLE_RATE * DURATION), False)
    if wave_type == "sine":
        sound = amplitude * np.sin(2 * np.pi * frequency * t)
    elif wave_type == "square":
        sound = amplitude * np.sign(np.sin(2 * np.pi * frequency * t))
    elif wave_type == "sawtooth":
        sound = amplitude * sawtooth(2 * np.pi * frequency * t)
    else:
        sound = amplitude * np.sin(2 * np.pi * frequency * t)  # Default to sine
    return sound

# Simple reverb effect (convolution with an impulse response)
def add_reverb(sound, decay=0.5):
    impulse = np.zeros(int(SAMPLE_RATE * 0.2))  # 200ms impulse response
    impulse[0] = 1  # Initial spike
    for i in range(1, len(impulse)):
        impulse[i] = decay * impulse[i-1] * np.random.uniform(0.1, 0.3)
    return np.convolve(sound, impulse, mode='full')[:len(sound)]

# Distortion effect
def add_distortion(sound, gain=2.0):
    return np.clip(sound * gain, -1.0, 1.0)

# Play sound
def play_sound(sound):
    sd.play(sound, SAMPLE_RATE)
    sd.wait()  # Wait until sound finishes

# Main music generator
def music_generator():
    print("Welcome to Grok's Music Generator!")
    while True:
        print("\nChoose an instrument: 1) Flute (sine), 2) Organ (square), 3) Strings (sawtooth), 4) Exit")
        choice = input("Enter number: ")
        
        if choice == "4":
            print("Goodbye, maestro!")
            break
        
        if choice not in ["1", "2", "3"]:
            print("Invalid choice, try again!")
            continue
        
        freq = float(input("Enter frequency (e.g., 261.63 for middle C): "))
        effect = input("Add effect? (reverb/distortion/none): ").lower()

        # Select wave type based on instrument
        wave = "sine" if choice == "1" else "square" if choice == "2" else "sawtooth"
        sound = generate_tone(freq, wave_type=wave)

        # Apply effects
        if effect == "reverb":
            sound = add_reverb(sound)
        elif effect == "distortion":
            sound = add_distortion(sound)

        # Normalize to avoid clipping
        sound = sound / np.max(np.abs(sound)) * 0.5
        play_sound(sound)

if __name__ == "__main__":
    music_generator()
