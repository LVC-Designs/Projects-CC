"""
Intrusion Detection System (IDS)
Educational cybersecurity monitoring tool for detecting network intrusions and attacks.
Monitors for port scans, unusual traffic patterns, and potential threats.
"""

import time
import threading
import subprocess
import platform
from typing import Dict, List, Set, Any, Optional
from collections import defaultdict, deque
from datetime import datetime, timedelta
from dataclasses import dataclass
import logging
import ipaddress

try:
    import nmap
    NMAP_AVAILABLE = True
except ImportError:
    NMAP_AVAILABLE = False
    logging.warning("python-nmap not available. Install with: pip install python-nmap")

from ..utils.config_manager import ConfigManager


@dataclass
class ThreatAlert:
    """Data class for threat alerts."""
    timestamp: datetime
    threat_type: str
    severity: str  # low, medium, high, critical
    source_ip: str
    target_ip: Optional[str]
    description: str
    evidence: Dict[str, Any]
    blocked: bool = False


@dataclass
class SecurityRule:
    """Data class for security rules."""
    name: str
    rule_type: str  # rate_limit, blacklist, pattern, signature
    condition: Dict[str, Any]
    action: str  # alert, block, log
    enabled: bool = True


class ThreatDetector:
    """Detects various types of network threats."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.logger = logging.getLogger(__name__)

        # Threat detection thresholds from config
        self.port_scan_threshold = self.config.getint('IDS', 'port_scan_threshold')
        self.port_scan_window = self.config.getint('IDS', 'port_scan_window')
        self.suspicious_ip_threshold = self.config.getint('IDS', 'suspicious_ip_threshold')
        self.alert_threshold = self.config.getint('IDS', 'alert_threshold')

        # Tracking data structures
        self.connection_tracker = defaultdict(lambda: defaultdict(set))  # IP -> time_window -> ports
        self.ip_activity = defaultdict(int)
        self.recent_connections = deque(maxlen=10000)
        self.blocked_ips = set()
        self.whitelist_ips = set()
        self.threat_alerts = deque(maxlen=1000)

        # Known attack signatures
        self.attack_signatures = self._load_attack_signatures()

        # Initialize default security rules
        self.security_rules = self._load_default_rules()

    def _load_attack_signatures(self) -> Dict[str, Dict[str, Any]]:
        """Load known attack signatures for pattern matching."""
        return {
            'nmap_scan': {
                'pattern': 'rapid_port_access',
                'ports': [22, 23, 25, 53, 80, 110, 143, 443, 993, 995],
                'time_window': 30,
                'severity': 'medium'
            },
            'brute_force_ssh': {
                'pattern': 'repeated_connection_attempts',
                'port': 22,
                'attempts_threshold': 5,
                'time_window': 60,
                'severity': 'high'
            },
            'rdp_brute_force': {
                'pattern': 'repeated_connection_attempts',
                'port': 3389,
                'attempts_threshold': 3,
                'time_window': 60,
                'severity': 'high'
            },
            'dns_amplification': {
                'pattern': 'high_volume_udp',
                'port': 53,
                'packet_threshold': 100,
                'time_window': 10,
                'severity': 'high'
            },
            'syn_flood': {
                'pattern': 'high_syn_rate',
                'flag_pattern': 'SYN',
                'threshold': 50,
                'time_window': 10,
                'severity': 'critical'
            }
        }

    def _load_default_rules(self) -> List[SecurityRule]:
        """Load default security rules."""
        return [
            SecurityRule(
                name="Port Scan Detection",
                rule_type="rate_limit",
                condition={
                    'unique_ports_threshold': self.port_scan_threshold,
                    'time_window': self.port_scan_window
                },
                action="alert"
            ),
            SecurityRule(
                name="Suspicious IP Activity",
                rule_type="rate_limit",
                condition={
                    'connection_threshold': self.suspicious_ip_threshold,
                    'time_window': 300
                },
                action="alert"
            ),
            SecurityRule(
                name="Brute Force Protection",
                rule_type="pattern",
                condition={
                    'failed_attempts_threshold': 5,
                    'time_window': 60,
                    'ports': [22, 23, 21, 3389]
                },
                action="block"
            ),
            SecurityRule(
                name="Known Malicious IPs",
                rule_type="blacklist",
                condition={
                    'ip_ranges': ['10.0.0.0/8', '192.168.0.0/16']  # Example ranges
                },
                action="block",
                enabled=False  # Disabled by default for local networks
            )
        ]

    def analyze_packet(self, packet_info: Dict[str, Any]) -> List[ThreatAlert]:
        """
        Analyze packet information for threats.

        Args:
            packet_info: Analyzed packet information from PacketAnalyzer

        Returns:
            List of threat alerts detected
        """
        alerts = []
        current_time = datetime.now()

        src_ip = packet_info.get('src_ip')
        dst_ip = packet_info.get('dst_ip')
        dst_port = packet_info.get('dst_port')

        if not src_ip:
            return alerts

        # Skip analysis for whitelisted IPs
        if src_ip in self.whitelist_ips:
            return alerts

        # Track connection
        self.recent_connections.append({
            'timestamp': current_time,
            'src_ip': src_ip,
            'dst_ip': dst_ip,
            'dst_port': dst_port,
            'protocols': packet_info.get('protocols', []),
            'flags': packet_info.get('flags', [])
        })

        # Update IP activity counter
        self.ip_activity[src_ip] += 1

        # Port scan detection
        if dst_port:
            time_window = current_time.replace(second=0, microsecond=0)
            self.connection_tracker[src_ip][time_window].add(dst_port)

            # Check for port scanning
            unique_ports = len(self.connection_tracker[src_ip][time_window])
            if unique_ports >= self.port_scan_threshold:
                alert = ThreatAlert(
                    timestamp=current_time,
                    threat_type="port_scan",
                    severity="medium",
                    source_ip=src_ip,
                    target_ip=dst_ip,
                    description=f"Port scan detected: {unique_ports} unique ports accessed",
                    evidence={
                        'unique_ports': unique_ports,
                        'ports_accessed': list(self.connection_tracker[src_ip][time_window]),
                        'time_window': self.port_scan_window
                    }
                )
                alerts.append(alert)

        # High activity detection
        if self.ip_activity[src_ip] > self.suspicious_ip_threshold:
            alert = ThreatAlert(
                timestamp=current_time,
                threat_type="suspicious_activity",
                severity="medium",
                source_ip=src_ip,
                target_ip=dst_ip,
                description=f"Suspicious high activity: {self.ip_activity[src_ip]} connections",
                evidence={
                    'connection_count': self.ip_activity[src_ip],
                    'threshold': self.suspicious_ip_threshold
                }
            )
            alerts.append(alert)

        # Signature-based detection
        signature_alerts = self._check_attack_signatures(packet_info, current_time)
        alerts.extend(signature_alerts)

        # Apply security rules
        rule_alerts = self._apply_security_rules(packet_info, current_time)
        alerts.extend(rule_alerts)

        # Store alerts
        for alert in alerts:
            self.threat_alerts.append(alert)
            self.logger.warning(f"Threat detected: {alert.threat_type} from {alert.source_ip}")

        return alerts

    def _check_attack_signatures(self, packet_info: Dict[str, Any], current_time: datetime) -> List[ThreatAlert]:
        """Check packet against known attack signatures."""
        alerts = []
        src_ip = packet_info.get('src_ip')

        for signature_name, signature in self.attack_signatures.items():
            if self._matches_signature(packet_info, signature, current_time):
                alert = ThreatAlert(
                    timestamp=current_time,
                    threat_type=signature_name,
                    severity=signature['severity'],
                    source_ip=src_ip,
                    target_ip=packet_info.get('dst_ip'),
                    description=f"Attack signature detected: {signature_name}",
                    evidence={'signature': signature_name, 'pattern': signature['pattern']}
                )
                alerts.append(alert)

        return alerts

    def _matches_signature(self, packet_info: Dict[str, Any], signature: Dict[str, Any], current_time: datetime) -> bool:
        """Check if packet matches a specific attack signature."""
        pattern = signature['pattern']

        if pattern == 'rapid_port_access':
            # Check for rapid access to multiple known ports
            target_ports = signature.get('ports', [])
            dst_port = packet_info.get('dst_port')
            return dst_port in target_ports

        elif pattern == 'repeated_connection_attempts':
            # Check for repeated connection attempts to same port
            target_port = signature.get('port')
            dst_port = packet_info.get('dst_port')
            return dst_port == target_port

        elif pattern == 'high_volume_udp':
            # Check for high volume UDP traffic
            protocols = packet_info.get('protocols', [])
            dst_port = packet_info.get('dst_port')
            target_port = signature.get('port')
            return 'UDP' in protocols and dst_port == target_port

        elif pattern == 'high_syn_rate':
            # Check for SYN flood patterns
            flags = packet_info.get('flags', [])
            return 'tcp_syn' in flags

        return False

    def _apply_security_rules(self, packet_info: Dict[str, Any], current_time: datetime) -> List[ThreatAlert]:
        """Apply configured security rules to packet."""
        alerts = []

        for rule in self.security_rules:
            if not rule.enabled:
                continue

            if self._rule_matches(packet_info, rule, current_time):
                alert = ThreatAlert(
                    timestamp=current_time,
                    threat_type=f"rule_violation_{rule.name.lower().replace(' ', '_')}",
                    severity="medium",
                    source_ip=packet_info.get('src_ip'),
                    target_ip=packet_info.get('dst_ip'),
                    description=f"Security rule violated: {rule.name}",
                    evidence={'rule': rule.name, 'action': rule.action}
                )
                alerts.append(alert)

                # Execute rule action
                if rule.action == "block":
                    self._block_ip(packet_info.get('src_ip'))

        return alerts

    def _rule_matches(self, packet_info: Dict[str, Any], rule: SecurityRule, current_time: datetime) -> bool:
        """Check if packet matches a security rule."""
        if rule.rule_type == "rate_limit":
            return self._check_rate_limit_rule(packet_info, rule, current_time)
        elif rule.rule_type == "blacklist":
            return self._check_blacklist_rule(packet_info, rule)
        elif rule.rule_type == "pattern":
            return self._check_pattern_rule(packet_info, rule, current_time)
        return False

    def _check_rate_limit_rule(self, packet_info: Dict[str, Any], rule: SecurityRule, current_time: datetime) -> bool:
        """Check rate limiting rules."""
        # Implementation depends on specific rule conditions
        return False

    def _check_blacklist_rule(self, packet_info: Dict[str, Any], rule: SecurityRule) -> bool:
        """Check blacklist rules."""
        src_ip = packet_info.get('src_ip')
        if not src_ip:
            return False

        ip_ranges = rule.condition.get('ip_ranges', [])
        try:
            src_addr = ipaddress.ip_address(src_ip)
            for ip_range in ip_ranges:
                if src_addr in ipaddress.ip_network(ip_range, strict=False):
                    return True
        except (ipaddress.AddressValueError, ValueError):
            pass

        return False

    def _check_pattern_rule(self, packet_info: Dict[str, Any], rule: SecurityRule, current_time: datetime) -> bool:
        """Check pattern-based rules."""
        # Implementation depends on specific pattern conditions
        return False

    def _block_ip(self, ip_address: str):
        """Block an IP address using system firewall."""
        if not ip_address or ip_address in self.blocked_ips:
            return

        self.blocked_ips.add(ip_address)
        self.logger.info(f"Blocking IP address: {ip_address}")

        # Note: This is educational. In production, you'd need proper firewall integration
        # Example commands (requires root/admin privileges):
        # Linux: iptables -A INPUT -s {ip_address} -j DROP
        # Windows: netsh advfirewall firewall add rule name="Block {ip_address}" dir=in interface=any action=block remoteip={ip_address}

    def get_threat_summary(self) -> Dict[str, Any]:
        """Get summary of detected threats."""
        threat_counts = defaultdict(int)
        severity_counts = defaultdict(int)

        for alert in self.threat_alerts:
            threat_counts[alert.threat_type] += 1
            severity_counts[alert.severity] += 1

        return {
            'total_alerts': len(self.threat_alerts),
            'threat_types': dict(threat_counts),
            'severity_distribution': dict(severity_counts),
            'blocked_ips': list(self.blocked_ips),
            'recent_alerts': [
                {
                    'timestamp': alert.timestamp.isoformat(),
                    'type': alert.threat_type,
                    'severity': alert.severity,
                    'source': alert.source_ip,
                    'description': alert.description
                }
                for alert in list(self.threat_alerts)[-10:]
            ]
        }


class FirewallManager:
    """Manages firewall rules for blocking suspicious IPs."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.system = platform.system().lower()
        self.blocked_rules = set()

    def block_ip(self, ip_address: str, rule_name: Optional[str] = None) -> bool:
        """
        Block an IP address using system firewall.

        Args:
            ip_address: IP address to block
            rule_name: Optional name for the firewall rule

        Returns:
            True if successful, False otherwise
        """
        if not self._is_valid_ip(ip_address):
            self.logger.error(f"Invalid IP address: {ip_address}")
            return False

        if rule_name is None:
            rule_name = f"IDS_Block_{ip_address.replace('.', '_')}"

        try:
            if self.system == "linux":
                return self._block_ip_linux(ip_address, rule_name)
            elif self.system == "windows":
                return self._block_ip_windows(ip_address, rule_name)
            else:
                self.logger.warning(f"Firewall management not implemented for {self.system}")
                return False
        except Exception as e:
            self.logger.error(f"Error blocking IP {ip_address}: {e}")
            return False

    def unblock_ip(self, ip_address: str, rule_name: Optional[str] = None) -> bool:
        """Unblock an IP address."""
        if rule_name is None:
            rule_name = f"IDS_Block_{ip_address.replace('.', '_')}"

        try:
            if self.system == "linux":
                return self._unblock_ip_linux(ip_address)
            elif self.system == "windows":
                return self._unblock_ip_windows(rule_name)
            else:
                return False
        except Exception as e:
            self.logger.error(f"Error unblocking IP {ip_address}: {e}")
            return False

    def _is_valid_ip(self, ip_address: str) -> bool:
        """Validate IP address format."""
        try:
            ipaddress.ip_address(ip_address)
            return True
        except ValueError:
            return False

    def _block_ip_linux(self, ip_address: str, rule_name: str) -> bool:
        """Block IP on Linux using iptables."""
        # Note: This requires root privileges
        cmd = f"iptables -A INPUT -s {ip_address} -j DROP"
        result = subprocess.run(cmd.split(), capture_output=True, text=True)

        if result.returncode == 0:
            self.blocked_rules.add(ip_address)
            self.logger.info(f"Successfully blocked IP {ip_address} on Linux")
            return True
        else:
            self.logger.error(f"Failed to block IP {ip_address}: {result.stderr}")
            return False

    def _block_ip_windows(self, ip_address: str, rule_name: str) -> bool:
        """Block IP on Windows using netsh."""
        # Note: This requires administrator privileges
        cmd = [
            "netsh", "advfirewall", "firewall", "add", "rule",
            f"name={rule_name}",
            "dir=in",
            "interface=any",
            "action=block",
            f"remoteip={ip_address}"
        ]

        result = subprocess.run(cmd, capture_output=True, text=True)

        if result.returncode == 0:
            self.blocked_rules.add(rule_name)
            self.logger.info(f"Successfully blocked IP {ip_address} on Windows")
            return True
        else:
            self.logger.error(f"Failed to block IP {ip_address}: {result.stderr}")
            return False

    def _unblock_ip_linux(self, ip_address: str) -> bool:
        """Unblock IP on Linux."""
        cmd = f"iptables -D INPUT -s {ip_address} -j DROP"
        result = subprocess.run(cmd.split(), capture_output=True, text=True)

        if result.returncode == 0:
            self.blocked_rules.discard(ip_address)
            self.logger.info(f"Successfully unblocked IP {ip_address} on Linux")
            return True
        else:
            self.logger.error(f"Failed to unblock IP {ip_address}: {result.stderr}")
            return False

    def _unblock_ip_windows(self, rule_name: str) -> bool:
        """Unblock IP on Windows."""
        cmd = ["netsh", "advfirewall", "firewall", "delete", "rule", f"name={rule_name}"]
        result = subprocess.run(cmd, capture_output=True, text=True)

        if result.returncode == 0:
            self.blocked_rules.discard(rule_name)
            self.logger.info(f"Successfully removed firewall rule {rule_name} on Windows")
            return True
        else:
            self.logger.error(f"Failed to remove rule {rule_name}: {result.stderr}")
            return False

    def list_blocked_ips(self) -> List[str]:
        """List currently blocked IP addresses."""
        return list(self.blocked_rules)


class IntrusionDetectionSystem:
    """
    Main IDS class that coordinates threat detection and response.
    Integrates packet analysis, threat detection, and firewall management.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.threat_detector = ThreatDetector(config_manager)
        self.firewall_manager = FirewallManager()
        self.logger = logging.getLogger(__name__)

        self.is_running = False
        self.alert_callbacks = []
        self.auto_block = self.config.getboolean('IDS', 'block_suspicious_ips')

    def start(self):
        """Start the IDS system."""
        self.is_running = True
        self.logger.info("Intrusion Detection System started")

    def stop(self):
        """Stop the IDS system."""
        self.is_running = False
        self.logger.info("Intrusion Detection System stopped")

    def add_alert_callback(self, callback):
        """Add callback for threat alerts."""
        self.alert_callbacks.append(callback)

    def process_packet(self, packet_info: Dict[str, Any]):
        """Process a packet through the IDS."""
        if not self.is_running:
            return

        alerts = self.threat_detector.analyze_packet(packet_info)

        for alert in alerts:
            # Call alert callbacks
            for callback in self.alert_callbacks:
                try:
                    callback(alert)
                except Exception as e:
                    self.logger.error(f"Error in alert callback: {e}")

            # Auto-block if configured and severity is high
            if (self.auto_block and
                alert.severity in ['high', 'critical'] and
                alert.source_ip):
                self.firewall_manager.block_ip(alert.source_ip)

    def get_status(self) -> Dict[str, Any]:
        """Get IDS status and statistics."""
        return {
            'is_running': self.is_running,
            'auto_block_enabled': self.auto_block,
            'threat_summary': self.threat_detector.get_threat_summary(),
            'blocked_ips': self.firewall_manager.list_blocked_ips(),
            'security_rules_count': len(self.threat_detector.security_rules),
            'attack_signatures_count': len(self.threat_detector.attack_signatures)
        }

    def add_security_rule(self, rule: SecurityRule):
        """Add a new security rule."""
        self.threat_detector.security_rules.append(rule)
        self.logger.info(f"Added security rule: {rule.name}")

    def remove_security_rule(self, rule_name: str):
        """Remove a security rule by name."""
        self.threat_detector.security_rules = [
            rule for rule in self.threat_detector.security_rules
            if rule.name != rule_name
        ]
        self.logger.info(f"Removed security rule: {rule_name}")

    def whitelist_ip(self, ip_address: str):
        """Add IP to whitelist."""
        self.threat_detector.whitelist_ips.add(ip_address)
        self.logger.info(f"Whitelisted IP: {ip_address}")

    def blacklist_ip(self, ip_address: str):
        """Block an IP address immediately."""
        success = self.firewall_manager.block_ip(ip_address)
        if success:
            self.logger.info(f"Blacklisted IP: {ip_address}")
        return success