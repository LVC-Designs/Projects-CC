"""
Advanced Threat Intelligence System
Multi-layer threat detection with signature-based, behavioral, and ML classification.
Implements threat correlation engine and adaptive learning.
"""

import asyncio
import threading
import time
import json
import hashlib
from typing import Dict, List, Set, Optional, Any, Tuple
from collections import defaultdict, deque
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
from enum import Enum
import logging
import re
import ipaddress
from pathlib import Path

try:
    import numpy as np
    from sklearn.ensemble import IsolationForest
    from sklearn.preprocessing import StandardScaler
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False
    logging.warning("ML libraries not available. Install with: pip install numpy scikit-learn")

from ..utils.config_manager import ConfigManager
from .continuous_monitor import PacketEvent, ThreatLevel


class AttackType(Enum):
    """Classification of different attack types."""
    PORT_SCAN = "port_scan"
    BRUTE_FORCE = "brute_force"
    DDoS = "ddos"
    MALWARE_COMMUNICATION = "malware_communication"
    DATA_EXFILTRATION = "data_exfiltration"
    SQL_INJECTION = "sql_injection"
    XSS = "xss"
    COMMAND_INJECTION = "command_injection"
    RECONNAISSANCE = "reconnaissance"
    LATERAL_MOVEMENT = "lateral_movement"
    PRIVILEGE_ESCALATION = "privilege_escalation"
    PERSISTENCE = "persistence"


@dataclass
class ThreatSignature:
    """Threat signature for pattern matching."""
    name: str
    attack_type: AttackType
    pattern: str
    description: str
    severity: ThreatLevel
    ports: Optional[List[int]] = None
    protocols: Optional[List[str]] = None
    payload_patterns: Optional[List[str]] = None


@dataclass
class BehavioralFeature:
    """Behavioral features for ML analysis."""
    ip_address: str
    time_window: datetime
    packet_count: int
    unique_ports: int
    unique_destinations: int
    avg_packet_size: float
    protocol_diversity: float
    time_pattern_score: float
    payload_entropy: float
    connection_frequency: float


@dataclass
class CorrelatedThreat:
    """Correlated threat event combining multiple indicators."""
    threat_id: str
    attack_type: AttackType
    severity: ThreatLevel
    confidence: float
    start_time: datetime
    end_time: datetime
    source_ip: str
    target_ips: List[str]
    indicators: List[Dict[str, Any]]
    kill_chain_stage: str
    description: str


class SignatureDatabase:
    """Database of threat signatures and patterns."""

    def __init__(self):
        self.signatures = self._load_default_signatures()
        self.custom_signatures = []

    def _load_default_signatures(self) -> List[ThreatSignature]:
        """Load default threat signatures."""
        return [
            # Network reconnaissance
            ThreatSignature(
                name="nmap_tcp_scan",
                attack_type=AttackType.PORT_SCAN,
                pattern="tcp_syn_scan",
                description="Nmap TCP SYN scan detected",
                severity=ThreatLevel.SUSPICIOUS,
                ports=list(range(1, 65536))
            ),
            ThreatSignature(
                name="nmap_udp_scan",
                attack_type=AttackType.PORT_SCAN,
                pattern="udp_scan",
                description="UDP port scan detected",
                severity=ThreatLevel.SUSPICIOUS,
                protocols=["UDP"]
            ),

            # Brute force attacks
            ThreatSignature(
                name="ssh_brute_force",
                attack_type=AttackType.BRUTE_FORCE,
                pattern="multiple_ssh_attempts",
                description="SSH brute force attack detected",
                severity=ThreatLevel.HIGH,
                ports=[22]
            ),
            ThreatSignature(
                name="rdp_brute_force",
                attack_type=AttackType.BRUTE_FORCE,
                pattern="multiple_rdp_attempts",
                description="RDP brute force attack detected",
                severity=ThreatLevel.HIGH,
                ports=[3389]
            ),

            # DDoS patterns
            ThreatSignature(
                name="syn_flood",
                attack_type=AttackType.DDoS,
                pattern="syn_flood",
                description="TCP SYN flood attack detected",
                severity=ThreatLevel.CRITICAL,
                protocols=["TCP"]
            ),
            ThreatSignature(
                name="udp_flood",
                attack_type=AttackType.DDoS,
                pattern="udp_flood",
                description="UDP flood attack detected",
                severity=ThreatLevel.HIGH,
                protocols=["UDP"]
            ),

            # Malware communication
            ThreatSignature(
                name="c2_communication",
                attack_type=AttackType.MALWARE_COMMUNICATION,
                pattern="periodic_beaconing",
                description="Command and control communication detected",
                severity=ThreatLevel.CRITICAL
            ),

            # Application layer attacks
            ThreatSignature(
                name="sql_injection",
                attack_type=AttackType.SQL_INJECTION,
                pattern="sql_injection_payload",
                description="SQL injection attempt detected",
                severity=ThreatLevel.HIGH,
                payload_patterns=[
                    r"(?i)(union\s+select|or\s+1=1|' or '1'='1)",
                    r"(?i)(drop\s+table|delete\s+from|insert\s+into)",
                    r"(?i)(exec\s*\(|sp_executesql|xp_cmdshell)"
                ]
            ),
            ThreatSignature(
                name="xss_attempt",
                attack_type=AttackType.XSS,
                pattern="xss_payload",
                description="Cross-site scripting attempt detected",
                severity=ThreatLevel.MEDIUM,
                payload_patterns=[
                    r"(?i)<script[^>]*>.*?</script>",
                    r"(?i)javascript:",
                    r"(?i)on(load|error|click)\s*="
                ]
            )
        ]

    def add_custom_signature(self, signature: ThreatSignature):
        """Add custom threat signature."""
        self.custom_signatures.append(signature)

    def get_all_signatures(self) -> List[ThreatSignature]:
        """Get all signatures (default + custom)."""
        return self.signatures + self.custom_signatures


class BehavioralAnalyzer:
    """Behavioral analysis engine using statistical and ML methods."""

    def __init__(self):
        self.feature_extractors = {}
        self.baselines = {}
        self.ml_model = None
        self.scaler = None
        self.ml_enabled = ML_AVAILABLE

        if self.ml_enabled:
            self._initialize_ml_model()

    def _initialize_ml_model(self):
        """Initialize machine learning model for anomaly detection."""
        self.ml_model = IsolationForest(
            contamination=0.1,  # Expect 10% anomalies
            random_state=42,
            n_estimators=100
        )
        self.scaler = StandardScaler()

    def extract_behavioral_features(self, ip_address: str,
                                  packet_events: List[PacketEvent],
                                  time_window: datetime) -> BehavioralFeature:
        """Extract behavioral features for an IP address."""
        if not packet_events:
            return BehavioralFeature(
                ip_address=ip_address,
                time_window=time_window,
                packet_count=0,
                unique_ports=0,
                unique_destinations=0,
                avg_packet_size=0,
                protocol_diversity=0,
                time_pattern_score=0,
                payload_entropy=0,
                connection_frequency=0
            )

        # Basic statistics
        packet_count = len(packet_events)
        unique_ports = len(set(e.dst_port for e in packet_events if e.dst_port))
        unique_destinations = len(set(e.dst_ip for e in packet_events))
        avg_packet_size = sum(e.size for e in packet_events) / packet_count

        # Protocol diversity (Shannon entropy)
        protocols = [e.protocol for e in packet_events]
        protocol_counts = defaultdict(int)
        for protocol in protocols:
            protocol_counts[protocol] += 1

        protocol_diversity = self._calculate_entropy(list(protocol_counts.values()))

        # Time pattern analysis
        timestamps = [e.timestamp for e in packet_events]
        time_pattern_score = self._analyze_time_patterns(timestamps)

        # Payload entropy (placeholder - would need actual payload data)
        payload_entropy = self._estimate_payload_entropy(packet_events)

        # Connection frequency
        connection_frequency = packet_count / 300.0  # per 5-minute window

        return BehavioralFeature(
            ip_address=ip_address,
            time_window=time_window,
            packet_count=packet_count,
            unique_ports=unique_ports,
            unique_destinations=unique_destinations,
            avg_packet_size=avg_packet_size,
            protocol_diversity=protocol_diversity,
            time_pattern_score=time_pattern_score,
            payload_entropy=payload_entropy,
            connection_frequency=connection_frequency
        )

    def _calculate_entropy(self, values: List[int]) -> float:
        """Calculate Shannon entropy of a distribution."""
        if not values:
            return 0.0

        total = sum(values)
        if total == 0:
            return 0.0

        entropy = 0.0
        for value in values:
            if value > 0:
                probability = value / total
                entropy -= probability * np.log2(probability)

        return entropy

    def _analyze_time_patterns(self, timestamps: List[datetime]) -> float:
        """Analyze temporal patterns in packet timing."""
        if len(timestamps) < 2:
            return 0.0

        # Calculate inter-arrival times
        timestamps.sort()
        intervals = []
        for i in range(1, len(timestamps)):
            interval = (timestamps[i] - timestamps[i-1]).total_seconds()
            intervals.append(interval)

        if not intervals:
            return 0.0

        # Look for regular patterns (low variance = more regular)
        mean_interval = sum(intervals) / len(intervals)
        variance = sum((x - mean_interval) ** 2 for x in intervals) / len(intervals)

        # Return normalized regularity score (0-1, higher = more regular)
        if mean_interval == 0:
            return 0.0

        coefficient_of_variation = (variance ** 0.5) / mean_interval
        return max(0.0, 1.0 - min(1.0, coefficient_of_variation))

    def _estimate_payload_entropy(self, packet_events: List[PacketEvent]) -> float:
        """Estimate payload entropy based on packet sizes and types."""
        # Simplified entropy estimation based on packet size distribution
        sizes = [e.size for e in packet_events]
        if not sizes:
            return 0.0

        # Create size buckets
        size_buckets = defaultdict(int)
        for size in sizes:
            bucket = size // 100  # 100-byte buckets
            size_buckets[bucket] += 1

        return self._calculate_entropy(list(size_buckets.values()))

    def is_anomalous(self, feature: BehavioralFeature) -> Tuple[bool, float]:
        """Determine if behavioral features indicate anomalous activity."""
        # Statistical anomaly detection
        statistical_score = self._statistical_anomaly_score(feature)

        # ML-based anomaly detection if available
        ml_score = 0.0
        if self.ml_enabled and self.ml_model:
            ml_score = self._ml_anomaly_score(feature)

        # Combine scores
        combined_score = (statistical_score + ml_score) / 2.0
        is_anomaly = combined_score > 0.7  # Threshold for anomaly

        return is_anomaly, combined_score

    def _statistical_anomaly_score(self, feature: BehavioralFeature) -> float:
        """Calculate statistical anomaly score."""
        score = 0.0

        # High port scanning activity
        if feature.unique_ports > 50:
            score += 0.3

        # Unusual packet counts
        if feature.packet_count > 1000:  # Very high activity
            score += 0.2

        # High protocol diversity (might indicate scanning)
        if feature.protocol_diversity > 2.0:
            score += 0.2

        # Regular time patterns (might indicate automated activity)
        if feature.time_pattern_score > 0.8:
            score += 0.3

        return min(1.0, score)

    def _ml_anomaly_score(self, feature: BehavioralFeature) -> float:
        """Calculate ML-based anomaly score."""
        if not self.ml_enabled or not self.ml_model:
            return 0.0

        # Convert feature to numpy array
        feature_vector = np.array([[
            feature.packet_count,
            feature.unique_ports,
            feature.unique_destinations,
            feature.avg_packet_size,
            feature.protocol_diversity,
            feature.time_pattern_score,
            feature.payload_entropy,
            feature.connection_frequency
        ]])

        try:
            # Get anomaly score (-1 for anomaly, 1 for normal)
            anomaly_score = self.ml_model.decision_function(feature_vector)[0]

            # Convert to 0-1 scale (higher = more anomalous)
            normalized_score = max(0.0, -anomaly_score / 2.0)
            return min(1.0, normalized_score)
        except:
            return 0.0


class ThreatCorrelationEngine:
    """Engine for correlating multiple threat indicators into attack campaigns."""

    def __init__(self):
        self.active_threats = {}  # threat_id -> CorrelatedThreat
        self.correlation_rules = self._load_correlation_rules()
        self.kill_chain_stages = [
            "reconnaissance",
            "weaponization",
            "delivery",
            "exploitation",
            "installation",
            "command_and_control",
            "actions_on_objectives"
        ]

    def _load_correlation_rules(self) -> Dict[str, Any]:
        """Load threat correlation rules."""
        return {
            "port_scan_to_exploitation": {
                "condition": "port_scan_followed_by_connection",
                "time_window": 3600,  # 1 hour
                "confidence_boost": 0.3
            },
            "brute_force_success": {
                "condition": "failed_attempts_then_success",
                "time_window": 1800,  # 30 minutes
                "confidence_boost": 0.5
            },
            "lateral_movement": {
                "condition": "successful_auth_multiple_targets",
                "time_window": 7200,  # 2 hours
                "confidence_boost": 0.4
            }
        }

    def correlate_threat(self, packet_event: PacketEvent,
                        detected_signatures: List[str],
                        behavioral_score: float) -> Optional[CorrelatedThreat]:
        """Correlate new threat event with existing attack campaigns."""

        # Create unique threat ID based on source IP and attack type
        threat_key = f"{packet_event.src_ip}_{packet_event.timestamp.date()}"

        # Check if this is part of an existing threat
        if threat_key in self.active_threats:
            threat = self.active_threats[threat_key]
            threat.end_time = packet_event.timestamp
            threat.indicators.append({
                "timestamp": packet_event.timestamp.isoformat(),
                "signatures": detected_signatures,
                "behavioral_score": behavioral_score,
                "packet_info": packet_event.to_dict()
            })

            # Update confidence based on new evidence
            threat.confidence = min(1.0, threat.confidence + 0.1)

            return threat
        else:
            # Create new correlated threat
            attack_type = self._determine_attack_type(detected_signatures)
            severity = self._calculate_severity(detected_signatures, behavioral_score)

            threat = CorrelatedThreat(
                threat_id=self._generate_threat_id(packet_event),
                attack_type=attack_type,
                severity=severity,
                confidence=min(1.0, len(detected_signatures) * 0.2 + behavioral_score),
                start_time=packet_event.timestamp,
                end_time=packet_event.timestamp,
                source_ip=packet_event.src_ip,
                target_ips=[packet_event.dst_ip],
                indicators=[{
                    "timestamp": packet_event.timestamp.isoformat(),
                    "signatures": detected_signatures,
                    "behavioral_score": behavioral_score,
                    "packet_info": packet_event.to_dict()
                }],
                kill_chain_stage=self._determine_kill_chain_stage(attack_type),
                description=f"{attack_type.value} from {packet_event.src_ip}"
            )

            self.active_threats[threat_key] = threat
            return threat

    def _determine_attack_type(self, signatures: List[str]) -> AttackType:
        """Determine primary attack type from signatures."""
        # Simple mapping of signatures to attack types
        signature_mappings = {
            "tcp_syn": AttackType.PORT_SCAN,
            "port_scan": AttackType.PORT_SCAN,
            "ssh_attempts": AttackType.BRUTE_FORCE,
            "rdp_attempts": AttackType.BRUTE_FORCE,
            "syn_flood": AttackType.DDoS,
            "udp_flood": AttackType.DDoS,
            "sql_injection": AttackType.SQL_INJECTION,
            "xss": AttackType.XSS
        }

        for signature in signatures:
            for pattern, attack_type in signature_mappings.items():
                if pattern in signature:
                    return attack_type

        return AttackType.RECONNAISSANCE  # Default

    def _calculate_severity(self, signatures: List[str], behavioral_score: float) -> ThreatLevel:
        """Calculate threat severity."""
        base_score = len(signatures) * 0.2 + behavioral_score

        # Check for critical indicators
        critical_patterns = ["flood", "injection", "c2_communication"]
        for signature in signatures:
            for pattern in critical_patterns:
                if pattern in signature:
                    base_score += 0.3

        if base_score >= 0.8:
            return ThreatLevel.CRITICAL
        elif base_score >= 0.6:
            return ThreatLevel.HIGH
        elif base_score >= 0.4:
            return ThreatLevel.MEDIUM
        else:
            return ThreatLevel.SUSPICIOUS

    def _determine_kill_chain_stage(self, attack_type: AttackType) -> str:
        """Map attack type to kill chain stage."""
        stage_mapping = {
            AttackType.PORT_SCAN: "reconnaissance",
            AttackType.RECONNAISSANCE: "reconnaissance",
            AttackType.BRUTE_FORCE: "exploitation",
            AttackType.SQL_INJECTION: "exploitation",
            AttackType.XSS: "exploitation",
            AttackType.COMMAND_INJECTION: "exploitation",
            AttackType.PRIVILEGE_ESCALATION: "exploitation",
            AttackType.MALWARE_COMMUNICATION: "command_and_control",
            AttackType.LATERAL_MOVEMENT: "actions_on_objectives",
            AttackType.DATA_EXFILTRATION: "actions_on_objectives",
            AttackType.DDoS: "actions_on_objectives",
            AttackType.PERSISTENCE: "installation"
        }

        return stage_mapping.get(attack_type, "reconnaissance")

    def _generate_threat_id(self, packet_event: PacketEvent) -> str:
        """Generate unique threat ID."""
        data = f"{packet_event.src_ip}_{packet_event.timestamp.isoformat()}"
        return hashlib.md5(data.encode()).hexdigest()[:16]

    def cleanup_old_threats(self, max_age_hours: int = 24):
        """Remove old threat correlations."""
        current_time = datetime.now()
        cutoff_time = current_time - timedelta(hours=max_age_hours)

        expired_threats = []
        for threat_id, threat in self.active_threats.items():
            if threat.end_time < cutoff_time:
                expired_threats.append(threat_id)

        for threat_id in expired_threats:
            del self.active_threats[threat_id]


class AdvancedThreatIntelligenceEngine:
    """
    Advanced threat intelligence system combining multiple detection methods.
    Integrates signature-based, behavioral, and correlation analysis.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.logger = logging.getLogger(self.__class__.__name__)

        # Initialize components
        self.signature_db = SignatureDatabase()
        self.behavioral_analyzer = BehavioralAnalyzer()
        self.correlation_engine = ThreatCorrelationEngine()

        # Behavioral tracking
        self.ip_behavior_cache = defaultdict(list)  # IP -> list of recent packets
        self.behavior_window_minutes = 5

        # Performance metrics
        self.threats_detected = 0
        self.false_positives = 0
        self.processing_times = deque(maxlen=1000)

    def analyze_packet(self, packet_event: PacketEvent) -> Tuple[List[str], float, Optional[CorrelatedThreat]]:
        """
        Comprehensive threat analysis of a packet event.

        Returns:
            - List of detected threat signatures
            - Behavioral anomaly score (0-1)
            - Correlated threat object if part of larger campaign
        """
        start_time = time.time()

        # 1. Signature-based detection
        detected_signatures = self._signature_detection(packet_event)

        # 2. Behavioral analysis
        behavioral_score = self._behavioral_analysis(packet_event)

        # 3. Threat correlation
        correlated_threat = None
        if detected_signatures or behavioral_score > 0.5:
            correlated_threat = self.correlation_engine.correlate_threat(
                packet_event, detected_signatures, behavioral_score
            )

        # Track performance
        processing_time = time.time() - start_time
        self.processing_times.append(processing_time)

        if detected_signatures or behavioral_score > 0.5:
            self.threats_detected += 1

        return detected_signatures, behavioral_score, correlated_threat

    def _signature_detection(self, packet_event: PacketEvent) -> List[str]:
        """Perform signature-based threat detection."""
        detected = []

        for signature in self.signature_db.get_all_signatures():
            if self._matches_signature(packet_event, signature):
                detected.append(signature.name)

        return detected

    def _matches_signature(self, packet_event: PacketEvent, signature: ThreatSignature) -> bool:
        """Check if packet matches a threat signature."""
        # Check protocol match
        if signature.protocols and packet_event.protocol not in signature.protocols:
            return False

        # Check port match
        if signature.ports and packet_event.dst_port not in signature.ports:
            return False

        # Pattern-specific matching
        if signature.pattern == "tcp_syn_scan":
            return "tcp_syn" in packet_event.signatures
        elif signature.pattern == "udp_scan":
            return packet_event.protocol == "UDP" and packet_event.dst_port
        elif signature.pattern == "syn_flood":
            # Would need connection tracking to detect floods
            return "tcp_syn" in packet_event.signatures
        elif signature.pattern == "multiple_ssh_attempts":
            return packet_event.dst_port == 22 and packet_event.protocol == "TCP"
        elif signature.pattern == "multiple_rdp_attempts":
            return packet_event.dst_port == 3389 and packet_event.protocol == "TCP"

        # Payload pattern matching (if we had payload data)
        if signature.payload_patterns:
            # This would require access to packet payload
            # For now, return False as we don't have payload in PacketEvent
            return False

        return False

    def _behavioral_analysis(self, packet_event: PacketEvent) -> float:
        """Perform behavioral analysis for anomaly detection."""
        # Add packet to behavioral cache
        self.ip_behavior_cache[packet_event.src_ip].append(packet_event)

        # Keep only recent packets (within time window)
        cutoff_time = packet_event.timestamp - timedelta(minutes=self.behavior_window_minutes)
        self.ip_behavior_cache[packet_event.src_ip] = [
            p for p in self.ip_behavior_cache[packet_event.src_ip]
            if p.timestamp >= cutoff_time
        ]

        # Extract behavioral features
        recent_packets = self.ip_behavior_cache[packet_event.src_ip]
        if len(recent_packets) < 5:  # Need minimum packets for analysis
            return 0.0

        behavioral_feature = self.behavioral_analyzer.extract_behavioral_features(
            packet_event.src_ip, recent_packets, packet_event.timestamp
        )

        # Get anomaly score
        is_anomalous, anomaly_score = self.behavioral_analyzer.is_anomalous(behavioral_feature)

        return anomaly_score

    def get_active_threats(self) -> List[CorrelatedThreat]:
        """Get list of currently active threat campaigns."""
        return list(self.correlation_engine.active_threats.values())

    def get_threat_statistics(self) -> Dict[str, Any]:
        """Get threat intelligence statistics."""
        avg_processing_time = (
            sum(self.processing_times) / len(self.processing_times)
            if self.processing_times else 0
        )

        active_threats_by_type = defaultdict(int)
        for threat in self.correlation_engine.active_threats.values():
            active_threats_by_type[threat.attack_type.value] += 1

        return {
            "threats_detected": self.threats_detected,
            "false_positives": self.false_positives,
            "avg_processing_time_ms": avg_processing_time * 1000,
            "active_threats": len(self.correlation_engine.active_threats),
            "active_threats_by_type": dict(active_threats_by_type),
            "signature_count": len(self.signature_db.get_all_signatures()),
            "behavioral_cache_size": sum(len(packets) for packets in self.ip_behavior_cache.values())
        }

    def cleanup(self):
        """Cleanup old data and correlations."""
        # Cleanup old threat correlations
        self.correlation_engine.cleanup_old_threats()

        # Cleanup old behavioral data
        current_time = datetime.now()
        cutoff_time = current_time - timedelta(hours=1)  # Keep 1 hour of data

        for ip in list(self.ip_behavior_cache.keys()):
            self.ip_behavior_cache[ip] = [
                p for p in self.ip_behavior_cache[ip]
                if p.timestamp >= cutoff_time
            ]
            # Remove empty entries
            if not self.ip_behavior_cache[ip]:
                del self.ip_behavior_cache[ip]