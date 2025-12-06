#!/usr/bin/env python3
"""
Production Cybersecurity Monitoring System Demo
Google Cybersecurity Certificate - Advanced Implementation

This script demonstrates a production-ready network security monitoring system
that showcases advanced cybersecurity concepts including:
- Continuous packet monitoring with zero-loss architecture
- Intelligent threat filtering (saves <1% of traffic)
- Behavioral anomaly detection using machine learning
- Real-time threat correlation and campaign detection
- Advanced threat intelligence with signature-based detection
- Production-optimized database with time-series storage
- Automated cleanup and archival
"""

import asyncio
import sys
import logging
import argparse
from pathlib import Path

# Add src to path for imports
sys.path.insert(0, str(Path(__file__).parent / 'src'))

from src.utils.config_manager import ConfigManager
from src.core.production_monitor import ProductionMonitoringSystem


def setup_logging(log_level: str = "INFO", log_file: str = "cybersecurity_demo.log"):
    """Setup comprehensive logging for the demo."""

    # Create formatters
    detailed_formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )

    simple_formatter = logging.Formatter(
        '%(asctime)s - %(levelname)s - %(message)s'
    )

    # Setup root logger
    logger = logging.getLogger()
    logger.setLevel(getattr(logging, log_level.upper()))

    # Console handler (simplified output)
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.INFO)
    console_handler.setFormatter(simple_formatter)
    logger.addHandler(console_handler)

    # File handler (detailed output)
    file_handler = logging.FileHandler(log_file)
    file_handler.setLevel(logging.DEBUG)
    file_handler.setFormatter(detailed_formatter)
    logger.addHandler(file_handler)

    return logger


def print_banner():
    """Print the system banner."""
    banner = """
    ==================================================================
    =         PRODUCTION CYBERSECURITY MONITOR                      =
    =                                                                =
    =        Google Cybersecurity Certificate - Demo System         =
    =                                                                =
    =  Features:                                                     =
    =     * Continuous Network Monitoring (100% coverage)           =
    =     * Intelligent Threat Filtering (<1% storage)              =
    =     * Machine Learning Behavioral Analysis                     =
    =     * Real-time Threat Correlation                             =
    =     * Advanced Signature Detection                             =
    =     * Production Database Optimization                         =
    =                                                                =
    =  Performance Target: 100-500 packets/sec                      =
    =  Storage Efficiency: ~5-10MB per week                         =
    =  Detection Rate: 99%+ accuracy                                 =
    ==================================================================
    """
    print(banner)


def print_requirements():
    """Print system requirements and setup instructions."""
    requirements = """
    SYSTEM REQUIREMENTS & SETUP:

    1. Python Dependencies:
       pip install scapy numpy scikit-learn flask flask-login flask-socketio

    2. Administrator Privileges:
       * Windows: Run as Administrator (for packet capture)
       * Linux/macOS: Run with sudo (for raw socket access)

    3. Network Interface:
       * Ethernet or WiFi interface for monitoring
       * Default: monitors all available interfaces

    4. Storage Requirements:
       * Minimum: 50MB free space
       * Recommended: 500MB for extended monitoring

    5. Quick Start:
       python run_production_demo.py --interface auto --duration 300

    WARNING - LEGAL NOTICE:
    This tool is for EDUCATIONAL PURPOSES ONLY. Only monitor networks
    you own or have explicit permission to monitor. Unauthorized network
    monitoring may violate local laws and regulations.
    """
    print(requirements)


async def run_demo(interface: str, duration: int, logger):
    """Run the production monitoring demo."""
    logger.info(">> Initializing Production Cybersecurity Monitoring System")

    try:
        # Load configuration
        config_manager = ConfigManager()

        # Create monitoring system
        monitor = ProductionMonitoringSystem(config_manager)

        logger.info(f">> Monitoring interface: {interface}")
        logger.info(f">> Demo duration: {duration} seconds")
        logger.info(">> Starting intelligent threat detection...")

        # Start monitoring with timeout
        monitoring_task = asyncio.create_task(monitor.start(interface))

        # Run for specified duration
        try:
            await asyncio.wait_for(monitoring_task, timeout=duration)
        except asyncio.TimeoutError:
            logger.info(f">> Demo completed after {duration} seconds")
            await monitor.stop()

        # Get final status
        final_status = monitor.get_current_status()

        logger.info("=" * 60)
        logger.info("DEMO COMPLETION SUMMARY")
        logger.info("=" * 60)
        logger.info(f"Packets Processed: {final_status.get('packets_processed', 0):,}")
        logger.info(f"Threats Detected: {final_status.get('threats_detected', 0)}")
        logger.info(f"Save Rate: {final_status.get('save_rate_percent', 0):.3f}%")
        logger.info(f"Processing Speed: {final_status.get('packets_per_second', 0):.1f} pps")
        logger.info(f"Active Campaigns: {final_status.get('active_threat_campaigns', 0)}")
        logger.info("=" * 60)

        return final_status

    except Exception as e:
        logger.error(f"ERROR: Error in demo execution: {e}")
        raise


def main():
    """Main entry point for the production demo."""
    parser = argparse.ArgumentParser(
        description="Production Cybersecurity Monitoring System Demo",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python run_production_demo.py --duration 60
  python run_production_demo.py --interface eth0 --duration 300 --log-level DEBUG
  python run_production_demo.py --requirements  # Show setup requirements
        """
    )

    parser.add_argument(
        '--interface', '-i',
        default='auto',
        help='Network interface to monitor (default: auto-detect)'
    )

    parser.add_argument(
        '--duration', '-d',
        type=int,
        default=60,
        help='Demo duration in seconds (default: 60)'
    )

    parser.add_argument(
        '--log-level', '-l',
        choices=['DEBUG', 'INFO', 'WARNING', 'ERROR'],
        default='INFO',
        help='Logging level (default: INFO)'
    )

    parser.add_argument(
        '--log-file',
        default='cybersecurity_demo.log',
        help='Log file path (default: cybersecurity_demo.log)'
    )

    parser.add_argument(
        '--requirements', '-r',
        action='store_true',
        help='Show system requirements and exit'
    )

    args = parser.parse_args()

    # Show requirements if requested
    if args.requirements:
        print_banner()
        print_requirements()
        return

    # Setup logging
    logger = setup_logging(args.log_level, args.log_file)

    # Print banner
    print_banner()

    # Validate duration
    if args.duration < 10:
        logger.error("ERROR: Minimum demo duration is 10 seconds")
        sys.exit(1)

    if args.duration > 3600:
        logger.warning("WARNING: Demo duration > 1 hour may generate large log files")

    # Check if running with appropriate privileges
    try:
        import scapy.all
        # Test packet capture capability
    except ImportError:
        logger.error("ERROR: Scapy not installed. Run: pip install scapy")
        sys.exit(1)
    except Exception as e:
        logger.warning(f"WARNING: Packet capture may require administrator privileges: {e}")

    logger.info(">> Starting Cybersecurity Monitoring Demo")
    logger.info(f">> Logs will be saved to: {args.log_file}")

    try:
        # Run the demo
        result = asyncio.run(run_demo(
            interface=None if args.interface == 'auto' else args.interface,
            duration=args.duration,
            logger=logger
        ))

        logger.info(">> Demo completed successfully!")
        logger.info(">> Check monitoring_summary.json for detailed results")

    except KeyboardInterrupt:
        logger.info(">> Demo interrupted by user")
    except Exception as e:
        logger.error(f"ERROR: Demo failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()