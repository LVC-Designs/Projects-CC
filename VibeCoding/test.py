import sounddevice as sd
import numpy as np

# Generate a 440 Hz tone (A4 note) for 1 second
sample_rate = 44100
duration = 1.0
t = np.linspace(0, duration, int(sample_rate * duration), False)
sound = 0.5 * np.sin(2 * np.pi * 440 * t)

# Play the sound
print("Playing a 440 Hz tone for 1 second...")
sd.play(sound, sample_rate)
sd.wait()
print("Done.")

input("What the fuck: ")