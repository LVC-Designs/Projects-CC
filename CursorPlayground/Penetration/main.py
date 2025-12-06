#!/usr/bin/env python3
"""
Educational Penetration Testing Framework
FOR AUTHORIZED SECURITY TESTING ONLY

This framework is designed for educational purposes and authorized security testing.
Unauthorized access to computer systems is illegal and unethical.
"""

import sys
import ipaddress
import time
import argparse
import os
import json
from typing import List, Dict, Any
from modules.safety import SafetyManager
from modules.reconnaissance import ReconModule
from modules.scanner import ScannerModule
from modules.web_testing import WebTestingModule
from modules.reporting import ReportingModule

# Framework version
__version__ = "1.0.0"
__author__ = "Educational Security Framework"

def load_config():
    """Load configuration from config file"""
    config_file = "config.json"
    default_config = {
        "default_target": "",
        "default_modules": ["all"],
        "output_directory": "reports",
        "lab_network": "192.168.56.0/24",
        "authorized_networks": [
            "192.168.0.0/16",
            "10.0.0.0/8",
            "172.16.0.0/12",
            "127.0.0.1/32"
        ],
        "timeout_settings": {
            "port_scan": 30,
            "web_scan": 60,
            "dns_lookup": 10
        }
    }

    if os.path.exists(config_file):
        try:
            with open(config_file, 'r') as f:
                config = json.load(f)
                # Merge with defaults
                default_config.update(config)
        except (json.JSONDecodeError, IOError) as e:
            print(f"[!] Warning: Could not load config file: {e}")
            print("Using default configuration...")

    return default_config

def create_default_config():
    """Create a default configuration file"""
    config = load_config()
    with open("config.json", 'w') as f:
        json.dump(config, f, indent=4)
    print("[+] Default configuration file created: config.json")

def parse_arguments():
    """Parse command line arguments"""
    parser = argparse.ArgumentParser(
        description="Educational Penetration Testing Framework - FOR AUTHORIZED USE ONLY",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
LEGAL NOTICE:
This tool is for authorized security testing and educational purposes only.
Unauthorized access to computer systems is illegal and may result in prosecution.
Only use on systems you own or have explicit written permission to test.

Examples:
  python main.py                    # Interactive mode
  python main.py --target 192.168.1.100 --auto  # Automated scan
  python main.py --examples         # Show usage examples
  python main.py --lab-setup        # Show lab setup instructions
        """
    )

    parser.add_argument("--version", action="version", version=f"Educational PenTest Framework v{__version__}")
    parser.add_argument("--target", "-t", help="Target IP address or hostname")
    parser.add_argument("--auto", "-a", action="store_true", help="Run automated scan (non-interactive)")
    parser.add_argument("--modules", "-m", nargs="+",
                       choices=["recon", "scan", "web", "all"],
                       default=["all"], help="Modules to run (default: all)")
    parser.add_argument("--output", "-o", help="Output directory for reports")
    parser.add_argument("--examples", action="store_true", help="Show usage examples")
    parser.add_argument("--lab-setup", action="store_true", help="Show lab setup instructions")
    parser.add_argument("--quiet", "-q", action="store_true", help="Quiet mode (minimal output)")
    parser.add_argument("--verbose", "-v", action="store_true", help="Verbose output")
    parser.add_argument("--create-config", action="store_true", help="Create default configuration file")

    return parser.parse_args()

def show_examples():
    """Show usage examples"""
    examples = """
=== USAGE EXAMPLES ===

1. Interactive Mode (Recommended for beginners):
   python main.py

2. Automated Full Scan:
   python main.py --target 192.168.1.100 --auto

3. Reconnaissance Only:
   python main.py --target 192.168.1.100 --auto --modules recon

4. Web Testing Only:
   python main.py --target 192.168.1.100 --auto --modules web

5. Custom Output Directory:
   python main.py --target 192.168.1.100 --auto --output /path/to/reports

6. Quiet Mode:
   python main.py --target 192.168.1.100 --auto --quiet

7. Programmatic Usage:
   python example_usage.py

SAFE LAB TARGETS:
- 192.168.56.100 (Metasploitable in VirtualBox)
- 127.0.0.1 (localhost for basic testing)
- Your own isolated VM network

Remember: Only test systems you own or have explicit permission to test!
"""
    print(examples)

def show_lab_setup():
    """Show lab setup instructions"""
    setup = """
=== LAB SETUP INSTRUCTIONS ===

STEP 1: Virtual Machine Setup
- Install VirtualBox or VMware
- Create host-only network adapter
- Configure network: 192.168.56.0/24
- Ensure VMs have NO internet access

STEP 2: Download Vulnerable Targets
- Metasploitable 2: Intentionally vulnerable Linux
- DVWA: Damn Vulnerable Web Application
- VulnHub VMs: Various difficulty levels
- OWASP WebGoat: Web security training

STEP 3: Network Configuration
Host Computer:  192.168.56.1
Metasploitable: 192.168.56.100
DVWA VM:        192.168.56.101
Custom Target:  192.168.56.102

STEP 4: Test Your Setup
python main.py --target 192.168.56.100 --auto

IMPORTANT SAFETY NOTES:
[+] Use isolated networks only
[+] No internet access for lab VMs
[+] Document your network setup
[+] Keep detailed testing logs
[-] Never test production systems
[-] Never test systems you don't own

RECOMMENDED LEARNING PATH:
1. Start with localhost (127.0.0.1)
2. Progress to DVWA (easy mode)
3. Try Metasploitable challenges
4. Advanced: VulnHub machines

For detailed setup guides, visit:
- Metasploitable: https://sourceforge.net/projects/metasploitable/
- DVWA: https://github.com/digininja/DVWA
- VulnHub: https://www.vulnhub.com/
"""
    print(setup)

class PenTestFramework:
    """Main penetration testing framework class"""

    def __init__(self, args=None, config=None):
        self.safety_manager = SafetyManager()
        self.recon = ReconModule()
        self.scanner = ScannerModule()
        self.web_testing = WebTestingModule()
        self.reporting = ReportingModule()
        self.target = None
        self.results = {}
        self.args = args or argparse.Namespace()
        self.config = config or load_config()
        self.quiet = getattr(self.args, 'quiet', False)
        self.verbose = getattr(self.args, 'verbose', False)

    def validate_input(self, prompt, validator_func, error_message):
        """Enhanced input validation with retry logic"""
        max_attempts = 3
        attempts = 0

        while attempts < max_attempts:
            try:
                user_input = input(prompt).strip()
                if validator_func(user_input):
                    return user_input
                else:
                    print(f"[-] {error_message}")
                    attempts += 1
                    if attempts < max_attempts:
                        print(f"Please try again ({max_attempts - attempts} attempts remaining)")
            except (KeyboardInterrupt, EOFError):
                print("\n\n[!] Operation cancelled by user")
                sys.exit(0)

        print(f"[-] Maximum attempts ({max_attempts}) reached. Exiting.")
        sys.exit(1)

    def display_banner(self):
        """Display framework banner and legal notice"""
        banner = """
+==============================================================================+
|                    Educational Penetration Testing Framework                 |
|                              FOR AUTHORIZED USE ONLY                         |
+==============================================================================+

[!] LEGAL NOTICE:
* This tool is for authorized security testing and educational purposes only
* Unauthorized access to computer systems is illegal and may result in prosecution
* Only use on systems you own or have explicit written permission to test
* User assumes all legal responsibility for tool usage

[+] Recommended Lab Environments:
* Metasploitable, DVWA, HackTheBox VMs
* TryHackMe practice rooms
* Your own isolated virtual machines
* OWASP WebGoat
"""
        print(banner)

    def get_user_consent(self) -> bool:
        """Get explicit user consent for testing with enhanced validation"""
        print("\n" + "="*80)
        print("AUTHORIZATION VERIFICATION")
        print("="*80)

        # Enhanced consent validation
        def validate_consent(response):
            return response.lower() in ['yes', 'y']

        consent = self.validate_input(
            "\nDo you have explicit authorization to test the target system? (yes/no): ",
            validate_consent,
            "You must have explicit authorization. Enter 'yes' to continue."
        )

        if consent.lower() not in ['yes', 'y']:
            print("[-] Testing cancelled. Only test authorized systems.")
            return False

        # Enhanced target validation
        def validate_target(target):
            if not target:
                return False
            try:
                # Check if it's a valid IP or hostname
                if target.replace('.', '').isdigit():
                    ipaddress.ip_address(target)
                return len(target) > 0
            except ValueError:
                # Could be a hostname, basic validation
                return '.' in target and len(target) > 3

        target_input = self.validate_input(
            "Enter target IP address or hostname: ",
            validate_target,
            "Please enter a valid IP address or hostname."
        )

        if not self.safety_manager.validate_target(target_input):
            print("[-] Target validation failed. Ensure you're testing an authorized system.")
            print("[!] Tip: Use lab environments like 192.168.56.x or 127.0.0.1")
            return False

        self.target = target_input
        print(f"[+] Target validated: {self.target}")
        return True

    def run_reconnaissance(self):
        """Run reconnaissance phase"""
        print(f"\n{'='*80}")
        print("PHASE 1: RECONNAISSANCE")
        print("="*80)

        print(f"[*] Starting reconnaissance on {self.target}...")

        # DNS enumeration
        dns_results = self.recon.dns_enumeration(self.target)
        self.results['dns'] = dns_results

        # Subdomain discovery
        subdomain_results = self.recon.subdomain_discovery(self.target)
        self.results['subdomains'] = subdomain_results

        # WHOIS lookup
        whois_results = self.recon.whois_lookup(self.target)
        self.results['whois'] = whois_results

    def run_scanning(self):
        """Run scanning phase"""
        print(f"\n{'='*80}")
        print("PHASE 2: SCANNING")
        print("="*80)

        print(f"[*] Starting port scan on {self.target}...")

        # Port scanning
        port_results = self.scanner.port_scan(self.target)
        self.results['ports'] = port_results

        # Service detection
        service_results = self.scanner.service_detection(self.target, port_results)
        self.results['services'] = service_results

    def run_web_testing(self):
        """Run web application testing"""
        if not any(port in [80, 443, 8080, 8443] for port in self.results.get('ports', {}).get('open_ports', [])):
            print("[i] No web services detected, skipping web testing.")
            return

        print(f"\n{'='*80}")
        print("PHASE 3: WEB APPLICATION TESTING")
        print("="*80)

        print(f"[*] Starting web application tests on {self.target}...")

        # Web vulnerability scanning
        web_results = self.web_testing.scan_web_vulns(self.target)
        self.results['web_vulns'] = web_results

    def generate_report(self):
        """Generate final report"""
        print(f"\n{'='*80}")
        print("GENERATING REPORT")
        print("="*80)

        report_file = self.reporting.generate_report(self.target, self.results)
        print(f"[+] Report generated: {report_file}")

    def run_interactive_mode(self):
        """Run interactive mode"""
        while True:
            print(f"\n{'='*50}")
            print("INTERACTIVE MODE")
            print("="*50)
            print("1. Full automated scan")
            print("2. Reconnaissance only")
            print("3. Port scanning only")
            print("4. Web testing only")
            print("5. Generate report")
            print("6. Exit")

            choice = input("\nSelect option (1-6): ").strip()

            if choice == '1':
                self.run_reconnaissance()
                self.run_scanning()
                self.run_web_testing()
                self.generate_report()
            elif choice == '2':
                self.run_reconnaissance()
            elif choice == '3':
                self.run_scanning()
            elif choice == '4':
                self.run_web_testing()
            elif choice == '5':
                self.generate_report()
            elif choice == '6':
                print("[*] Goodbye!")
                break
            else:
                print("[-] Invalid option. Please try again.")

    def run_modules(self, modules):
        """Run specific modules based on selection"""
        modules_to_run = modules if modules != ["all"] else ["recon", "scan", "web"]

        for module in modules_to_run:
            if module == "recon":
                self.run_reconnaissance()
            elif module == "scan":
                self.run_scanning()
            elif module == "web":
                self.run_web_testing()

        self.generate_report()

    def run(self):
        """Main execution method"""
        # Handle command-line arguments for target
        if hasattr(self.args, 'target') and self.args.target:
            self.target = self.args.target
            if not self.safety_manager.validate_target(self.target):
                print("[-] Target validation failed. Ensure you're testing an authorized system.")
                sys.exit(1)

        # Skip banner in quiet mode
        if not self.quiet:
            self.display_banner()

        # If no target specified and not in auto mode, get user consent
        if not self.target and not getattr(self.args, 'auto', False):
            if not self.get_user_consent():
                sys.exit(1)
        elif not self.target:
            print("[-] Target required for automated mode. Use --target option.")
            sys.exit(1)

        if not self.quiet:
            print(f"\n[*] Starting penetration test on {self.target}")
            print("[*] Test started at:", time.strftime("%Y-%m-%d %H:%M:%S"))

        try:
            # Auto mode or interactive mode
            if getattr(self.args, 'auto', False):
                modules = getattr(self.args, 'modules', ['all'])
                self.run_modules(modules)
                if not self.quiet:
                    print("\n[+] Penetration test completed successfully!")
            else:
                # Interactive mode selection
                mode = input("\nSelect mode:\n1. Automated scan\n2. Interactive mode\nChoice (1-2): ").strip()

                if mode == '1':
                    self.run_modules(['all'])
                    print("\n[+] Penetration test completed successfully!")
                elif mode == '2':
                    self.run_interactive_mode()
                else:
                    print("[-] Invalid mode selected.")
                    sys.exit(1)

        except KeyboardInterrupt:
            print("\n\n[!] Test interrupted by user")
            sys.exit(0)
        except Exception as e:
            print(f"\n[-] Error during testing: {e}")
            if self.verbose:
                import traceback
                traceback.print_exc()
            sys.exit(1)

if __name__ == "__main__":
    # Parse command line arguments
    args = parse_arguments()

    # Handle special flags
    if args.create_config:
        create_default_config()
        sys.exit(0)

    if args.examples:
        show_examples()
        sys.exit(0)

    if args.lab_setup:
        show_lab_setup()
        sys.exit(0)

    # Load configuration
    config = load_config()

    # Initialize and run framework
    framework = PenTestFramework(args, config)
    framework.run()