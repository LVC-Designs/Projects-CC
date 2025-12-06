import numpy as np
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation
from mpl_toolkits.mplot3d import Axes3D
import matplotlib.patches as mpatches
from itertools import product, combinations

class AtomVisualizer:
    def __init__(self, element="Hydrogen"):
        """
        Initialize the 3D atomic model visualizer
        
        Parameters:
        element (str): Chemical element to visualize
        """
        self.element = element
        self.elements = {
            "Hydrogen": {"protons": 1, "neutrons": 0, "electrons": 1},
            "Helium": {"protons": 2, "neutrons": 2, "electrons": 2},
            "Lithium": {"protons": 3, "neutrons": 4, "electrons": 3},
            "Carbon": {"protons": 6, "neutrons": 6, "electrons": 6},
            "Oxygen": {"protons": 8, "neutrons": 8, "electrons": 8}
        }
        
        # Set up 3D plot
        self.fig = plt.figure(figsize=(10, 10))
        self.ax = self.fig.add_subplot(111, projection='3d')
        self.ax.set_xlim(-10, 10)
        self.ax.set_ylim(-10, 10)
        self.ax.set_zlim(-10, 10)
        
        # Set colors and sizes
        self.colors = {
            "proton": "red",
            "neutron": "blue",
            "electron": "green",
            "spin_up": "yellow",
            "spin_down": "purple"
        }
        
        self.sizes = {
            "proton": 100,
            "neutron": 100,
            "electron": 30,
            "spin": 10
        }
        
        # Electron shells radii
        self.shell_radii = [2, 4, 6, 8]
        
        # Set element properties
        self._setup_element()
        
    def _setup_element(self):
        """Set up the properties of the selected element"""
        if self.element not in self.elements:
            raise ValueError(f"Element {self.element} not supported")
            
        self.protons = self.elements[self.element]["protons"]
        self.neutrons = self.elements[self.element]["neutrons"]
        self.electrons = self.elements[self.element]["electrons"]
        
        # Calculate electron configuration
        self.electron_config = self._calculate_electron_config()
        
        # Set up title
        self.ax.set_title(f"3D Model of {self.element} Atom with Spin Visualization", fontsize=16)
        self.ax.set_xlabel("X")
        self.ax.set_ylabel("Y")
        self.ax.set_zlabel("Z")
        
    def _calculate_electron_config(self):
        """Calculate electron shell configuration based on element"""
        shells = []
        remaining = self.electrons
        
        # Simplified shell filling (2, 8, 8, ...)
        max_per_shell = [2, 8, 8, 8, 8]
        
        for i, max_count in enumerate(max_per_shell):
            if remaining > 0:
                count = min(remaining, max_count)
                shells.append(count)
                remaining -= count
            else:
                break
                
        return shells
    
    def _create_nucleus(self):
        """Create the nucleus with protons and neutrons"""
        # Total nucleus particles
        total_nucleons = self.protons + self.neutrons
        
        # Simple spherical distribution for nucleus
        if total_nucleons <= 1:
            positions = [[0, 0, 0]]
        else:
            # Create approximately spherical distribution
            phi = np.linspace(0, 2*np.pi, total_nucleons)
            theta = np.linspace(0, np.pi, total_nucleons)
            
            positions = []
            for i in range(total_nucleons):
                r = 0.5  # nucleus radius
                x = r * np.sin(theta[i]) * np.cos(phi[i])
                y = r * np.sin(theta[i]) * np.sin(phi[i])
                z = r * np.cos(theta[i])
                positions.append([x, y, z])
        
        # Plot protons
        for i in range(self.protons):
            self.ax.scatter(*positions[i], color=self.colors["proton"], 
                          s=self.sizes["proton"], label="Proton" if i == 0 else "")
            
            # Add spin visualization for protons
            spin = "up" if i % 2 == 0 else "down"
            self._add_spin(positions[i], spin)
            
        # Plot neutrons
        for i in range(self.neutrons):
            idx = i + self.protons
            if idx < len(positions):
                self.ax.scatter(*positions[idx], color=self.colors["neutron"], 
                              s=self.sizes["neutron"], label="Neutron" if i == 0 else "")
                
                # Add spin visualization for neutrons
                spin = "up" if i % 2 == 0 else "down"
                self._add_spin(positions[idx], spin)
    
    def _add_spin(self, position, spin_type="up"):
        """Add spin visualization to a particle"""
        x, y, z = position
        
        # Offset for spin indicator
        offset = 0.3
        
        if spin_type == "up":
            arrow_x = [x, x]
            arrow_y = [y, y]
            arrow_z = [z, z + offset]
            color = self.colors["spin_up"]
            label = "Spin Up" if not hasattr(self, "_spin_up_label") else ""
            if label:
                self._spin_up_label = True
        else:
            arrow_x = [x, x]
            arrow_y = [y, y]
            arrow_z = [z, z - offset]
            color = self.colors["spin_down"]
            label = "Spin Down" if not hasattr(self, "_spin_down_label") else ""
            if label:
                self._spin_down_label = True
        
        self.ax.plot(arrow_x, arrow_y, arrow_z, color=color, linewidth=2, label=label)
        
    def _create_electrons(self):
        """Create electrons in their shells with spin visualization"""
        electron_count = 0
        
        for shell_idx, count in enumerate(self.electron_config):
            radius = self.shell_radii[shell_idx]
            
            # Distribute electrons evenly around the shell
            phi = np.linspace(0, 2*np.pi, count+1)[:-1]
            
            for i in range(count):
                # Position on the shell (simple circular orbit)
                x = radius * np.cos(phi[i])
                y = radius * np.sin(phi[i])
                z = 0
                
                # Add some randomness to z to make it more 3D
                if count > 2:
                    z = radius * 0.3 * np.sin(phi[i] * 2)
                
                # Plot electron
                self.ax.scatter(x, y, z, color=self.colors["electron"], 
                              s=self.sizes["electron"], 
                              label="Electron" if electron_count == 0 else "")
                
                # Add spin visualization
                spin = "up" if electron_count % 2 == 0 else "down"
                self._add_spin([x, y, z], spin)
                
                electron_count += 1
                
    def _create_electron_shells(self):
        """Create visual representation of electron shells"""
        for shell_idx, count in enumerate(self.electron_config):
            if count > 0:
                r = self.shell_radii[shell_idx]
                
                # Create a wireframe sphere for each shell
                u = np.linspace(0, 2 * np.pi, 20)
                v = np.linspace(0, np.pi, 10)
                
                x = r * np.outer(np.cos(u), np.sin(v))
                y = r * np.outer(np.sin(u), np.sin(v))
                z = r * np.outer(np.ones(np.size(u)), np.cos(v))
                
                # Plot as a very light wireframe
                self.ax.plot_wireframe(x, y, z, color='gray', alpha=0.1)
    
    def visualize(self):
        """Create and display the 3D atomic model"""
        # Create components
        self._create_nucleus()
        self._create_electron_shells()
        self._create_electrons()
        
        # Add legend
        handles, labels = self.ax.get_legend_handles_labels()
        by_label = dict(zip(labels, handles))
        self.ax.legend(by_label.values(), by_label.keys(), loc='upper right')
        
        plt.tight_layout()
        plt.show()
        
    def create_animation(self, frames=100):
        """Create an animation of the atom with rotating electrons"""
        self._create_nucleus()
        self._create_electron_shells()
        
        # Prepare electron positions for animation
        electron_positions = []
        electron_count = 0
        
        for shell_idx, count in enumerate(self.electron_config):
            radius = self.shell_radii[shell_idx]
            
            for i in range(count):
                electron_positions.append({
                    "shell": shell_idx,
                    "radius": radius,
                    "phase": 2*np.pi * i / count,
                    "spin": "up" if electron_count % 2 == 0 else "down"
                })
                electron_count += 1
        
        electron_points = []
        electron_spins = []
        
        # Setup initial plot
        for pos in electron_positions:
            point = self.ax.scatter(0, 0, 0, color=self.colors["electron"], s=self.sizes["electron"])
            electron_points.append(point)
            
            # Initialize spin lines
            line = self.ax.plot([0, 0], [0, 0], [0, 0], color=self.colors["spin_up" if pos["spin"] == "up" else "spin_down"], linewidth=2)[0]
            electron_spins.append({"line": line, "type": pos["spin"]})
        
        def update(frame):
            for i, pos in enumerate(electron_positions):
                # Calculate new position with some 3D variation
                angle = pos["phase"] + frame * 0.1
                x = pos["radius"] * np.cos(angle)
                y = pos["radius"] * np.sin(angle)
                z = pos["radius"] * 0.2 * np.sin(angle * 3)
                
                # Update electron position
                electron_points[i]._offsets3d = ([x], [y], [z])
                
                # Update spin line
                offset = 0.3
                if electron_spins[i]["type"] == "up":
                    electron_spins[i]["line"].set_data_3d([x, x], [y, y], [z, z + offset])
                else:
                    electron_spins[i]["line"].set_data_3d([x, x], [y, y], [z, z - offset])
            
            return electron_points + [spin["line"] for spin in electron_spins]
        
        # Create animation
        ani = FuncAnimation(self.fig, update, frames=frames, interval=50, blit=True)
        plt.tight_layout()
        
        return ani

# Example usage
if __name__ == "__main__":
    # Create a visualizer for an atom of your choice
    atom = AtomVisualizer("Carbon")
    
    # Static visualization
    # atom.visualize()
    
    # Create animation and save it as a gif
    animation = atom.create_animation(frames=100)
    
    # Uncomment to save animation (requires imagemagick)
    # animation.save('carbon_atom.gif', writer='imagemagick', fps=20)
    
    plt.show()