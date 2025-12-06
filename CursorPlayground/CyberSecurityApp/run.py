#!/usr/bin/env python3
"""
CyberSecurity Monitor - Main Entry Point

A comprehensive cybersecurity monitoring platform with advanced threat detection,
behavioral analytics, and real-time monitoring capabilities.

Usage:
    python run.py                  # Run full system
    python run.py --web-only       # Web interface only
    python run.py --config CONFIG  # Custom config file
    python run.py --help          # Show help

Requirements:
    - Python 3.8+
    - Administrator/root privileges for packet capture
    - Required dependencies (see requirements.txt)

Educational Purpose:
    This tool is designed for educational and defensive security purposes.
    Always ensure you have proper authorization before monitoring networks.
"""

import sys
import os
import argparse
import asyncio
import logging
from pathlib import Path

# Add src directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

try:
    from src.core.main import CyberSecurityMonitor
    from src.utils.config_manager import ConfigManager
    from src.web.app import create_app
except ImportError as e:
    print(f"Error importing modules: {e}")
    print("Please ensure all dependencies are installed: pip install -r requirements.txt")
    sys.exit(1)


def check_privileges():
    """Check if running with appropriate privileges for packet capture."""
    if os.name == 'nt':  # Windows
        import ctypes
        return ctypes.windll.shell32.IsUserAnAdmin()
    else:  # Unix/Linux
        return os.geteuid() == 0


def setup_directories():
    """Create necessary directories if they don't exist."""
    directories = [
        'logs',
        'data',
        'data/profiles',
        'config'
    ]

    for directory in directories:
        Path(directory).mkdir(parents=True, exist_ok=True)


def validate_config(config_path):
    """Validate configuration file."""
    if not os.path.exists(config_path):
        print(f"Error: Configuration file not found: {config_path}")
        print("Please ensure config/config.ini exists or specify a valid config file.")
        return False

    try:
        config = ConfigManager(config_path)
        errors = config.validate_config()

        if errors:
            print("Configuration validation errors:")
            for section, section_errors in errors.items():
                print(f"  [{section}]:")
                for error in section_errors:
                    print(f"    - {error}")
            print("\nPlease fix these errors before running the application.")
            return False

        return True
    except Exception as e:
        print(f"Error validating configuration: {e}")
        return False


async def run_full_system(config_path):
    """Run the complete cybersecurity monitoring system."""
    print(">> Starting CyberSecurity Monitor...")
    print("=" * 60)

    # Check privileges
    if not check_privileges():
        print("WARNING: Running without administrator/root privileges")
        print("   Packet capture functionality may be limited")
        print("   For full functionality, run as administrator/root")
        print()

    # Initialize and start the monitor
    monitor = CyberSecurityMonitor(config_path)

    try:
        await monitor.start()

        # Print startup information
        print(">> CyberSecurity Monitor started successfully!")
        print()
        print("Web Interface: http://127.0.0.1:5000")
        print("Default Login: admin / admin123")
        print()
        print("Features Available:")
        print("   * Real-time packet capture and analysis")
        print("   * Intrusion detection and threat alerts")
        print("   * Behavioral analytics with ML")
        print("   * Deep packet inspection")
        print("   * Threat intelligence integration")
        print("   * Interactive web dashboard")
        print()
        print("Press Ctrl+C to stop the system")
        print("=" * 60)

        # Run web interface
        monitor.run_web_interface()

    except KeyboardInterrupt:
        print("\n>> Shutdown requested by user")
    except Exception as e:
        print(f"ERROR: Error running system: {e}")
        logging.exception("System error")
    finally:
        print(">> Stopping CyberSecurity Monitor...")
        await monitor.stop()
        print(">> System stopped successfully")


def run_web_only(config_path):
    """Run only the web interface for testing/demonstration."""
    print(">> Starting Web Interface Only...")
    print("=" * 40)

    try:
        config = ConfigManager(config_path)
        app = create_app(config)

        host = config.get('WEB', 'host', '127.0.0.1')
        port = config.getint('WEB', 'port', 5000)
        debug = config.getboolean('WEB', 'debug', False)

        print(f">> Web interface starting on {host}:{port}")
        print(f">> Access: http://{host}:{port}")
        print("Default Login: admin / admin123")
        print()
        print("NOTE: Core monitoring features disabled in web-only mode")
        print("   For full functionality, run without --web-only flag")
        print()
        print("Press Ctrl+C to stop")
        print("=" * 40)

        app.run(host=host, port=port, debug=debug)

    except KeyboardInterrupt:
        print("\n>> Web interface stopped")
    except Exception as e:
        print(f"ERROR: Error running web interface: {e}")
        logging.exception("Web interface error")


def main():
    """Main entry point with command line argument parsing."""
    parser = argparse.ArgumentParser(
        description="CyberSecurity Monitor - Advanced Threat Detection Platform",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python run.py                     # Run full system
  python run.py --web-only          # Web interface only
  python run.py --config custom.ini # Custom config file

Educational Tool:
  This software is designed for educational and defensive security purposes.
  Always ensure proper authorization before monitoring networks.

Requirements:
  - Python 3.8+
  - Administrator/root privileges for packet capture
  - Dependencies: pip install -r requirements.txt
        """
    )

    parser.add_argument(
        '--config', '-c',
        default='config/config.ini',
        help='Configuration file path (default: config/config.ini)'
    )

    parser.add_argument(
        '--web-only', '-w',
        action='store_true',
        help='Run web interface only (no packet capture or monitoring)'
    )

    parser.add_argument(
        '--version', '-v',
        action='version',
        version='CyberSecurity Monitor v1.0.0'
    )

    args = parser.parse_args()

    # Setup
    setup_directories()

    # Validate configuration
    if not validate_config(args.config):
        sys.exit(1)

    # Display banner
    print()
    print("CyberSecurity Monitor v1.0.0")
    print("Educational Threat Detection Platform")
    print()

    try:
        if args.web_only:
            run_web_only(args.config)
        else:
            asyncio.run(run_full_system(args.config))
    except Exception as e:
        print(f"FATAL ERROR: {e}")
        logging.exception("Fatal error")
        sys.exit(1)


if __name__ == "__main__":
    main()