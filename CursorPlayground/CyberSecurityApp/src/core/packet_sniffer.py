"""
Packet Sniffer Module
Educational cybersecurity monitoring tool for network packet analysis.
Uses Scapy library for packet capture and analysis.
"""

import threading
import time
from typing import Dict, List, Callable, Optional, Any
from collections import defaultdict, deque
from datetime import datetime, timedelta
import logging

try:
    from scapy.all import sniff, get_if_list, conf
    from scapy.layers.inet import IP, TCP, UDP, ICMP
    from scapy.layers.l2 import ARP, Ether
    SCAPY_AVAILABLE = True
except ImportError:
    SCAPY_AVAILABLE = False
    logging.warning("Scapy not available. Install with: pip install scapy")

from ..utils.config_manager import ConfigManager


class PacketAnalyzer:
    """Analyzes network packets for security monitoring purposes."""

    def __init__(self):
        self.protocol_stats = defaultdict(int)
        self.ip_stats = defaultdict(int)
        self.port_stats = defaultdict(int)
        self.suspicious_patterns = []
        self.recent_packets = deque(maxlen=1000)

    def analyze_packet(self, packet) -> Dict[str, Any]:
        """
        Analyze a single packet for security-relevant information.

        Args:
            packet: Scapy packet object

        Returns:
            Dictionary containing packet analysis results
        """
        analysis = {
            'timestamp': datetime.now(),
            'size': len(packet),
            'protocols': [],
            'src_ip': None,
            'dst_ip': None,
            'src_port': None,
            'dst_port': None,
            'flags': [],
            'suspicious': False,
            'threat_level': 'low'
        }

        if not SCAPY_AVAILABLE:
            return analysis

        # Ethernet layer analysis
        if packet.haslayer(Ether):
            analysis['src_mac'] = packet[Ether].src
            analysis['dst_mac'] = packet[Ether].dst

        # IP layer analysis
        if packet.haslayer(IP):
            analysis['protocols'].append('IP')
            analysis['src_ip'] = packet[IP].src
            analysis['dst_ip'] = packet[IP].dst
            analysis['ttl'] = packet[IP].ttl

            # Update statistics
            self.ip_stats[packet[IP].src] += 1
            self.ip_stats[packet[IP].dst] += 1

            # Check for suspicious IP behavior
            if self.ip_stats[packet[IP].src] > 100:  # High activity threshold
                analysis['suspicious'] = True
                analysis['threat_level'] = 'medium'
                analysis['flags'].append('high_activity_source')

        # TCP layer analysis
        if packet.haslayer(TCP):
            analysis['protocols'].append('TCP')
            analysis['src_port'] = packet[TCP].sport
            analysis['dst_port'] = packet[TCP].dport
            analysis['tcp_flags'] = packet[TCP].flags

            self.port_stats[packet[TCP].dport] += 1

            # Check for port scanning (SYN without ACK)
            if packet[TCP].flags == 2:  # SYN flag
                analysis['flags'].append('tcp_syn')

            # Check for suspicious ports
            suspicious_ports = [22, 23, 135, 139, 445, 1433, 3389]
            if packet[TCP].dport in suspicious_ports:
                analysis['flags'].append(f'suspicious_port_{packet[TCP].dport}')
                analysis['threat_level'] = 'medium'

        # UDP layer analysis
        elif packet.haslayer(UDP):
            analysis['protocols'].append('UDP')
            analysis['src_port'] = packet[UDP].sport
            analysis['dst_port'] = packet[UDP].dport

            self.port_stats[packet[UDP].dport] += 1

        # ICMP layer analysis
        elif packet.haslayer(ICMP):
            analysis['protocols'].append('ICMP')
            analysis['icmp_type'] = packet[ICMP].type
            analysis['icmp_code'] = packet[ICMP].code

            # Check for ICMP flood potential
            if packet[ICMP].type == 8:  # Echo request
                analysis['flags'].append('icmp_ping')

        # ARP layer analysis
        elif packet.haslayer(ARP):
            analysis['protocols'].append('ARP')
            analysis['arp_op'] = packet[ARP].op
            analysis['arp_hwsrc'] = packet[ARP].hwsrc
            analysis['arp_psrc'] = packet[ARP].psrc

            # Check for ARP spoofing potential
            if packet[ARP].op == 2:  # ARP reply
                analysis['flags'].append('arp_reply')

        # Update protocol statistics
        for protocol in analysis['protocols']:
            self.protocol_stats[protocol] += 1

        # Store in recent packets for pattern analysis
        self.recent_packets.append(analysis)

        return analysis

    def detect_port_scan(self, time_window: int = 60) -> List[str]:
        """
        Detect potential port scanning activity.

        Args:
            time_window: Time window in seconds to analyze

        Returns:
            List of suspicious IP addresses
        """
        if not self.recent_packets:
            return []

        current_time = datetime.now()
        suspicious_ips = []
        ip_port_access = defaultdict(set)

        # Analyze recent packets within time window
        for packet_info in self.recent_packets:
            if (current_time - packet_info['timestamp']).seconds <= time_window:
                if packet_info['src_ip'] and packet_info['dst_port']:
                    ip_port_access[packet_info['src_ip']].add(packet_info['dst_port'])

        # Identify IPs accessing many different ports
        for ip, ports in ip_port_access.items():
            if len(ports) > 10:  # Threshold for port scan detection
                suspicious_ips.append(ip)

        return suspicious_ips

    def get_statistics(self) -> Dict[str, Any]:
        """Get current packet analysis statistics."""
        return {
            'protocol_stats': dict(self.protocol_stats),
            'top_ips': dict(sorted(self.ip_stats.items(),
                                 key=lambda x: x[1], reverse=True)[:10]),
            'top_ports': dict(sorted(self.port_stats.items(),
                                   key=lambda x: x[1], reverse=True)[:10]),
            'total_packets': len(self.recent_packets),
            'suspicious_patterns': len(self.suspicious_patterns)
        }


class PacketSniffer:
    """
    Network packet sniffer for cybersecurity monitoring.
    Captures and analyzes network traffic in real-time.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.analyzer = PacketAnalyzer()
        self.is_running = False
        self.thread = None
        self.callbacks = []
        self.logger = logging.getLogger(__name__)

        # Configuration from config file
        self.interface = self.config.get('NETWORK', 'interface')
        self.packet_count = self.config.getint('NETWORK', 'packet_count')
        self.timeout = self.config.getint('NETWORK', 'timeout')
        self.protocols = self.config.get('NETWORK', 'protocols').split(',')
        self.promiscuous = self.config.getboolean('NETWORK', 'promiscuous_mode')

        # Continuous monitoring state
        self.packets_captured_count = 0
        self.last_packet_time = None
        self.start_time = None
        self.restart_count = 0
        self.max_restarts = 10

        if not SCAPY_AVAILABLE:
            self.logger.error("Scapy library not available. Packet sniffing disabled.")

    def add_callback(self, callback: Callable[[Dict[str, Any]], None]):
        """Add a callback function to be called for each analyzed packet."""
        self.callbacks.append(callback)

    def remove_callback(self, callback: Callable[[Dict[str, Any]], None]):
        """Remove a callback function."""
        if callback in self.callbacks:
            self.callbacks.remove(callback)

    def get_available_interfaces(self) -> List[str]:
        """Get list of available network interfaces."""
        if not SCAPY_AVAILABLE:
            return []
        return get_if_list()

    def _packet_handler(self, packet):
        """Handle captured packets."""
        try:
            # Update capture statistics
            self.packets_captured_count += 1
            self.last_packet_time = datetime.now()

            # Analyze the packet
            analysis = self.analyzer.analyze_packet(packet)

            # Log suspicious activity
            if analysis['suspicious']:
                self.logger.warning(f"Suspicious packet detected: {analysis}")

            # Log periodic status updates
            if self.packets_captured_count % 1000 == 0:
                self.logger.info(f"Packets captured: {self.packets_captured_count:,} | "
                               f"Last packet: {self.last_packet_time.strftime('%H:%M:%S')} | "
                               f"Still monitoring...")

            # Call registered callbacks
            for callback in self.callbacks:
                try:
                    callback(analysis)
                except Exception as e:
                    self.logger.error(f"Error in packet callback: {e}")

        except Exception as e:
            self.logger.error(f"Error handling packet: {e}")

    def _create_filter(self) -> str:
        """Create BPF filter string based on configured protocols."""
        if not self.protocols or 'ALL' in self.protocols:
            return ""

        filters = []
        for protocol in self.protocols:
            protocol = protocol.strip().lower()
            if protocol == 'tcp':
                filters.append('tcp')
            elif protocol == 'udp':
                filters.append('udp')
            elif protocol == 'icmp':
                filters.append('icmp')
            elif protocol == 'arp':
                filters.append('arp')

        return ' or '.join(filters) if filters else ""

    def start_sniffing(self):
        """Start packet sniffing in a separate thread."""
        if not SCAPY_AVAILABLE:
            self.logger.error("Cannot start sniffing: Scapy not available")
            return False

        if self.is_running:
            self.logger.warning("Packet sniffer is already running")
            return False

        self.is_running = True
        self.start_time = datetime.now()
        self.packets_captured_count = 0
        self.restart_count = 0

        self.thread = threading.Thread(target=self._continuous_monitor, daemon=True)
        self.thread.start()
        self.logger.info("Continuous packet monitoring started")
        return True

    def stop_sniffing(self):
        """Stop packet sniffing."""
        if not self.is_running:
            return

        self.is_running = False
        if self.thread and self.thread.is_alive():
            self.thread.join(timeout=5)
        self.logger.info("Packet sniffer stopped")

    def _continuous_monitor(self):
        """Continuous monitoring loop with error recovery."""
        self.logger.info("Starting continuous network monitoring...")

        while self.is_running:
            try:
                self._sniff_packets()

                # If we get here and still running, it means sniff ended unexpectedly
                if self.is_running:
                    self.restart_count += 1
                    if self.restart_count <= self.max_restarts:
                        self.logger.warning(f"Packet capture ended unexpectedly. Restarting... (attempt {self.restart_count}/{self.max_restarts})")
                        time.sleep(2)  # Brief pause before restart
                    else:
                        self.logger.error(f"Max restart attempts ({self.max_restarts}) reached. Stopping continuous monitoring.")
                        self.is_running = False
                        break

            except Exception as e:
                if self.is_running:
                    self.restart_count += 1
                    if self.restart_count <= self.max_restarts:
                        self.logger.error(f"Error in packet capture: {e}. Restarting... (attempt {self.restart_count}/{self.max_restarts})")
                        time.sleep(5)  # Longer pause on error
                    else:
                        self.logger.error(f"Max restart attempts reached after error: {e}")
                        self.is_running = False
                        break
                else:
                    break

        self.logger.info("Continuous monitoring stopped")

    def _sniff_packets(self):
        """Main sniffing loop."""
        try:
            # Determine interface
            iface = None if self.interface == 'auto' else self.interface

            # Create packet filter
            packet_filter = self._create_filter()

            self.logger.info(f"Starting packet capture on interface: {iface or 'auto'}")
            if packet_filter:
                self.logger.info(f"Filter: {packet_filter}")
            else:
                self.logger.info("Filter: none (capturing all traffic)")

            # Start sniffing - continuous mode with no timeout/count limits
            sniff(
                iface=iface,
                prn=self._packet_handler,
                filter=packet_filter if packet_filter else None,
                count=0,  # Infinite capture
                timeout=None,  # No timeout
                stop_filter=lambda p: not self.is_running,
                store=False  # Don't store packets in memory for performance
            )

        except PermissionError:
            self.logger.error("Permission denied. Run as administrator/root for packet capture.")
            raise
        except Exception as e:
            self.logger.error(f"Error during packet sniffing: {e}")
        finally:
            self.is_running = False

    def get_statistics(self) -> Dict[str, Any]:
        """Get packet analysis statistics."""
        stats = self.analyzer.get_statistics()

        # Add continuous monitoring statistics
        uptime = (datetime.now() - self.start_time).total_seconds() if self.start_time else 0
        packets_per_second = self.packets_captured_count / max(1, uptime)

        stats.update({
            'is_running': self.is_running,
            'interface': self.interface,
            'packets_captured_total': self.packets_captured_count,
            'last_packet_time': self.last_packet_time.isoformat() if self.last_packet_time else None,
            'uptime_seconds': uptime,
            'packets_per_second': round(packets_per_second, 2),
            'restart_count': self.restart_count,
            'start_time': self.start_time.isoformat() if self.start_time else None
        })

        return stats

    def get_live_status(self) -> Dict[str, Any]:
        """Get live monitoring status for real-time updates."""
        current_time = datetime.now()

        # Check if capture is still active (last packet within 30 seconds)
        is_active = (self.last_packet_time and
                    (current_time - self.last_packet_time).total_seconds() < 30)

        status = {
            'is_running': self.is_running,
            'is_actively_capturing': is_active,
            'packets_captured': self.packets_captured_count,
            'last_packet_time': self.last_packet_time.strftime('%H:%M:%S') if self.last_packet_time else 'Never',
            'current_time': current_time.strftime('%H:%M:%S'),
            'restart_count': self.restart_count,
            'status_message': self._get_status_message()
        }

        return status

    def _get_status_message(self) -> str:
        """Get human-readable status message."""
        if not self.is_running:
            return "Stopped"
        elif not self.last_packet_time:
            return "Starting..."
        elif (datetime.now() - self.last_packet_time).total_seconds() > 30:
            return "No recent packets (check network activity)"
        else:
            return f"Active - {self.packets_captured_count:,} packets captured"

    def detect_threats(self) -> Dict[str, List[str]]:
        """Detect various network threats."""
        threats = {
            'port_scans': self.analyzer.detect_port_scan(),
            'suspicious_ips': [],
            'high_traffic_ips': []
        }

        # Find IPs with unusually high traffic
        top_ips = self.analyzer.get_statistics()['top_ips']
        for ip, count in top_ips.items():
            if count > 50:  # Threshold for high traffic
                threats['high_traffic_ips'].append(ip)

        return threats