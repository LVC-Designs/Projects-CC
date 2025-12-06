#!/usr/bin/env python3
"""
Example Usage of Educational Penetration Testing Framework
Demonstrates how to use the framework programmatically
"""

from main import PenTestFramework
from modules.safety import SafetyManager
from modules.reconnaissance import ReconModule
from modules.scanner import ScannerModule
from modules.web_testing import WebTestingModule
from modules.reporting import ReportingModule

def example_basic_usage():
    """Basic usage example"""
    print("=== Educational Penetration Testing Framework - Example Usage ===\n")

    # Initialize the framework
    framework = PenTestFramework()

    # Run the interactive framework
    # framework.run()

def example_programmatic_usage():
    """Programmatic usage example for lab environment"""
    print("=== Programmatic Usage Example ===")

    # Initialize individual modules
    safety = SafetyManager()
    recon = ReconModule()
    scanner = ScannerModule()
    web_testing = WebTestingModule()
    reporting = ReportingModule()

    # Example target (use your lab environment)
    target = "192.168.1.100"  # Replace with your lab IP

    # Validate target first
    if not safety.validate_target(target):
        print("❌ Target validation failed")
        return

    print(f"✅ Target {target} validated for testing")

    # Perform reconnaissance
    print("\n🔍 Starting reconnaissance...")
    dns_results = recon.dns_enumeration(target)
    subdomain_results = recon.subdomain_discovery(target)

    # Perform port scanning
    print("\n🔍 Starting port scan...")
    port_results = scanner.port_scan(target, [21, 22, 23, 25, 53, 80, 135, 139, 443, 445])

    # Service detection on open ports
    open_ports = port_results.get('open_ports', [])
    if open_ports:
        print(f"\n🔍 Detecting services on {len(open_ports)} open ports...")
        service_results = scanner.service_detection(target, open_ports)
    else:
        service_results = {'services': {}}

    # Web vulnerability testing (if web ports are open)
    web_ports = [port for port in open_ports if port in [80, 443, 8080, 8443]]
    if web_ports:
        print(f"\n🌐 Testing web vulnerabilities on ports {web_ports}...")
        web_results = web_testing.scan_web_vulns(target, web_ports)
    else:
        print("\n📝 No web ports found, skipping web testing")
        web_results = {'vulnerabilities': []}

    # Compile results
    all_results = {
        'dns': dns_results,
        'subdomains': subdomain_results,
        'ports': port_results,
        'services': service_results,
        'web_vulns': web_results
    }

    # Generate report
    print("\n📊 Generating reports...")
    report_file = reporting.generate_report(target, all_results)

    print(f"\n✅ Assessment completed! Report saved to: {report_file}")

def example_lab_setup_instructions():
    """Instructions for setting up a safe lab environment"""
    instructions = """
=== LAB SETUP INSTRUCTIONS ===

To safely use this penetration testing framework, set up an isolated lab environment:

1. VIRTUAL MACHINE SETUP:
   - Install VirtualBox or VMware
   - Create isolated virtual network (host-only adapter)
   - Do NOT bridge to your real network

2. VULNERABLE TARGETS FOR TESTING:
   - Metasploitable 2: Classic intentionally vulnerable Linux
   - DVWA (Damn Vulnerable Web Application)
   - VulnHub VMs: Various vulnerable systems
   - OWASP WebGoat: Web application security training
   - TryHackMe: Online practice environments

3. SAFE TESTING ENVIRONMENT:
   - Use IP ranges: 192.168.56.x, 10.0.0.x, 172.16.x.x
   - Ensure no internet access from lab VMs
   - Document your lab network configuration

4. LEGAL COMPLIANCE:
   - Only test systems you own or have explicit permission
   - Keep detailed logs of all testing activities
   - Use for educational purposes only

5. RECOMMENDED LEARNING PATH:
   a) Start with DVWA (easy difficulty)
   b) Progress to Metasploitable
   c) Try VulnHub challenges
   d) Practice on TryHackMe

Example Lab Network:
Host: 192.168.56.1 (Your computer)
Target 1: 192.168.56.100 (Metasploitable)
Target 2: 192.168.56.101 (DVWA)
Target 3: 192.168.56.102 (Custom vulnerable app)

Remember: This framework is for EDUCATIONAL PURPOSES ONLY!
"""
    print(instructions)

def example_individual_module_usage():
    """Example of using individual modules"""
    print("=== Individual Module Usage Examples ===\n")

    target = "127.0.0.1"  # Localhost for safe testing

    # Safety validation
    print("1. Safety Validation:")
    safety = SafetyManager()
    is_valid = safety.validate_target(target)
    print(f"   Target {target} valid: {is_valid}\n")

    # DNS enumeration
    print("2. DNS Enumeration:")
    recon = ReconModule()
    dns_info = recon.dns_enumeration("localhost")
    print(f"   A Records: {dns_info.get('a_records', [])}\n")

    # Port scanning
    print("3. Port Scanning:")
    scanner = ScannerModule()
    scan_results = scanner.port_scan(target, [22, 80, 443, 3389])
    print(f"   Open ports: {scan_results.get('open_ports', [])}\n")

    # Banner grabbing
    open_ports = scan_results.get('open_ports', [])
    if open_ports:
        print("4. Banner Grabbing:")
        banner_results = recon.banner_grabbing(target, open_ports[:3])
        for port, banner in banner_results.get('banners', {}).items():
            print(f"   Port {port}: {banner[:50]}...")
        print()

    print("✅ Individual module examples completed!")

if __name__ == "__main__":
    # Display available examples
    print("Educational Penetration Testing Framework - Examples")
    print("=" * 60)
    print("Choose an example to run:")
    print("1. Basic framework usage")
    print("2. Programmatic usage (requires lab target)")
    print("3. Lab setup instructions")
    print("4. Individual module examples")
    print("5. Exit")

    choice = input("\nEnter your choice (1-5): ").strip()

    if choice == "1":
        example_basic_usage()
    elif choice == "2":
        example_programmatic_usage()
    elif choice == "3":
        example_lab_setup_instructions()
    elif choice == "4":
        example_individual_module_usage()
    elif choice == "5":
        print("👋 Goodbye!")
    else:
        print("❌ Invalid choice. Please run the script again.")