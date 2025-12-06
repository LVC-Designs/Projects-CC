"""
Deep Packet Inspection Framework
Advanced multi-layer packet analysis with protocol dissection and payload inspection.
Implements entropy analysis, signature detection, and behavioral fingerprinting.
"""

import re
import zlib
import gzip
import hashlib
import struct
import threading
import time
from typing import Dict, List, Any, Optional, Tuple, Union, Set
from collections import defaultdict, deque
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
import logging
import base64
import json

try:
    from scapy.all import *
    SCAPY_BASIC = True
except ImportError:
    SCAPY_BASIC = False
    logging.warning("Scapy not available")

try:
    from scapy.layers.http import HTTPRequest, HTTPResponse
    from scapy.layers.tls import TLS
    from scapy.layers.dns import DNS, DNSQR, DNSRR
    SCAPY_ADVANCED = True
except ImportError:
    SCAPY_ADVANCED = False
    # Only log this as info since it's not critical for basic operation
    logging.info("Advanced Scapy layers not available - some features will be limited")

try:
    import yara
    YARA_AVAILABLE = True
except ImportError:
    YARA_AVAILABLE = False
    logging.warning("YARA not available. Install with: pip install yara-python")

import numpy as np
from ..utils.config_manager import ConfigManager


@dataclass
class ProtocolAnalysis:
    """Analysis results for a specific protocol."""
    protocol: str
    layer: int
    valid: bool
    anomalies: List[str]
    features: Dict[str, Any]
    payload_info: Dict[str, Any]
    fingerprint: str


@dataclass
class PayloadAnalysis:
    """Analysis results for packet payload."""
    size: int
    entropy: float
    compression_ratio: float
    is_encrypted: bool
    is_compressed: bool
    contains_shellcode: bool
    signatures_matched: List[str]
    file_type: Optional[str]
    strings_extracted: List[str]
    hash_md5: str
    hash_sha256: str


@dataclass
class SessionReconstruction:
    """Reconstructed network session."""
    session_id: str
    protocol: str
    src_ip: str
    dst_ip: str
    src_port: int
    dst_port: int
    start_time: datetime
    end_time: Optional[datetime]
    total_packets: int
    total_bytes: int
    client_bytes: int
    server_bytes: int
    payload_data: bytes
    http_requests: List[Dict[str, Any]]
    tls_info: Dict[str, Any]
    anomalies: List[str]


class EntropyAnalyzer:
    """Analyzes data entropy to detect encryption and compression."""

    @staticmethod
    def calculate_entropy(data: bytes) -> float:
        """Calculate Shannon entropy of data."""
        if not data:
            return 0.0

        # Count byte frequencies
        frequencies = defaultdict(int)
        for byte in data:
            frequencies[byte] += 1

        # Calculate probabilities and entropy
        data_len = len(data)
        entropy = 0.0
        for count in frequencies.values():
            probability = count / data_len
            if probability > 0:
                entropy -= probability * np.log2(probability)

        return entropy

    @staticmethod
    def analyze_entropy_blocks(data: bytes, block_size: int = 256) -> List[float]:
        """Analyze entropy in blocks to detect encryption boundaries."""
        entropies = []
        for i in range(0, len(data), block_size):
            block = data[i:i + block_size]
            if len(block) >= 16:  # Minimum block size
                entropies.append(EntropyAnalyzer.calculate_entropy(block))
        return entropies

    @staticmethod
    def detect_encryption(data: bytes, threshold: float = 7.0) -> bool:
        """Detect if data is likely encrypted based on entropy."""
        if len(data) < 64:  # Too small to determine
            return False
        entropy = EntropyAnalyzer.calculate_entropy(data)
        return entropy > threshold

    @staticmethod
    def detect_compression(data: bytes) -> Tuple[bool, float]:
        """Detect if data is compressed by attempting compression."""
        if len(data) < 32:
            return False, 1.0

        try:
            compressed = zlib.compress(data, level=9)
            ratio = len(compressed) / len(data)
            # If compression ratio is > 0.9, likely already compressed
            return ratio > 0.9, ratio
        except:
            return False, 1.0


class ProtocolDissector:
    """Advanced protocol dissection and validation."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)

    def analyze_tcp_flags(self, packet) -> Dict[str, Any]:
        """Analyze TCP flags for suspicious patterns."""
        if not packet.haslayer(TCP):
            return {}

        tcp_layer = packet[TCP]
        flags = {
            'FIN': bool(tcp_layer.flags & 0x01),
            'SYN': bool(tcp_layer.flags & 0x02),
            'RST': bool(tcp_layer.flags & 0x04),
            'PSH': bool(tcp_layer.flags & 0x08),
            'ACK': bool(tcp_layer.flags & 0x10),
            'URG': bool(tcp_layer.flags & 0x20),
            'ECE': bool(tcp_layer.flags & 0x40),
            'CWR': bool(tcp_layer.flags & 0x80)
        }

        anomalies = []

        # Check for suspicious flag combinations
        if flags['FIN'] and flags['SYN']:
            anomalies.append("FIN+SYN combination (possible scan)")

        if flags['FIN'] and flags['RST']:
            anomalies.append("FIN+RST combination (invalid)")

        if not any(flags.values()):
            anomalies.append("NULL scan (no flags set)")

        if all(flags.values()):
            anomalies.append("XMAS scan (all flags set)")

        # Check window size anomalies
        window_size = tcp_layer.window
        if window_size == 0 and not flags['RST']:
            anomalies.append("Zero window size without RST")

        return {
            'flags': flags,
            'window_size': window_size,
            'sequence': tcp_layer.seq,
            'acknowledgment': tcp_layer.ack,
            'anomalies': anomalies
        }

    def analyze_http(self, packet) -> Dict[str, Any]:
        """Analyze HTTP traffic for security issues."""
        if not SCAPY_ADVANCED:
            return self._analyze_http_basic(packet)

        http_info = {
            'method': None,
            'uri': None,
            'user_agent': None,
            'host': None,
            'status_code': None,
            'content_type': None,
            'content_length': None,
            'anomalies': []
        }

        try:
            if packet.haslayer(HTTPRequest):
                http_req = packet[HTTPRequest]
                http_info['method'] = http_req.Method.decode('utf-8', errors='ignore')
                http_info['uri'] = http_req.Path.decode('utf-8', errors='ignore')

                # Parse headers
                headers = {}
                if hasattr(http_req, 'headers'):
                    for header in http_req.headers:
                        if ':' in header:
                            key, value = header.split(':', 1)
                            headers[key.strip().lower()] = value.strip()

                http_info['user_agent'] = headers.get('user-agent')
                http_info['host'] = headers.get('host')

                # Check for suspicious patterns
                if http_info['uri']:
                    self._check_http_anomalies(http_info)

            elif packet.haslayer(HTTPResponse):
                http_resp = packet[HTTPResponse]
                if hasattr(http_resp, 'Status_Code'):
                    http_info['status_code'] = int(http_resp.Status_Code)

        except Exception as e:
            self.logger.error(f"Error analyzing HTTP: {e}")

        return http_info

    def _analyze_http_basic(self, packet) -> Dict[str, Any]:
        """Basic HTTP analysis without advanced Scapy layers."""
        http_info = {'anomalies': []}

        if packet.haslayer(TCP) and packet[TCP].dport in [80, 8080]:
            try:
                payload = bytes(packet[TCP].payload)
                payload_str = payload.decode('utf-8', errors='ignore')

                # Look for HTTP patterns
                if payload_str.startswith(('GET ', 'POST ', 'PUT ', 'DELETE ')):
                    lines = payload_str.split('\r\n')
                    request_line = lines[0]
                    parts = request_line.split(' ')

                    if len(parts) >= 3:
                        http_info['method'] = parts[0]
                        http_info['uri'] = parts[1]

                    # Parse headers
                    for line in lines[1:]:
                        if ':' in line:
                            key, value = line.split(':', 1)
                            key = key.strip().lower()
                            value = value.strip()

                            if key == 'user-agent':
                                http_info['user_agent'] = value
                            elif key == 'host':
                                http_info['host'] = value

                    self._check_http_anomalies(http_info)

            except Exception as e:
                self.logger.error(f"Error in basic HTTP analysis: {e}")

        return http_info

    def _check_http_anomalies(self, http_info: Dict[str, Any]):
        """Check for HTTP anomalies and suspicious patterns."""
        uri = http_info.get('uri', '')
        user_agent = http_info.get('user_agent', '')

        # SQL injection patterns
        sql_patterns = [
            r"union\s+select", r"insert\s+into", r"delete\s+from",
            r"drop\s+table", r"or\s+1\s*=\s*1", r"'\s*or\s*'.*'",
            r"--", r"/\*.*\*/"
        ]

        for pattern in sql_patterns:
            if re.search(pattern, uri, re.IGNORECASE):
                http_info['anomalies'].append(f"Possible SQL injection: {pattern}")

        # XSS patterns
        xss_patterns = [
            r"<script", r"javascript:", r"on\w+\s*=",
            r"expression\s*\(", r"vbscript:"
        ]

        for pattern in xss_patterns:
            if re.search(pattern, uri, re.IGNORECASE):
                http_info['anomalies'].append(f"Possible XSS: {pattern}")

        # Directory traversal
        if re.search(r"\.\./", uri):
            http_info['anomalies'].append("Directory traversal attempt")

        # Suspicious user agents
        suspicious_agents = [
            'sqlmap', 'nmap', 'nikto', 'dirb', 'gobuster',
            'masscan', 'zap', 'burp', 'w3af'
        ]

        if user_agent:
            for agent in suspicious_agents:
                if agent.lower() in user_agent.lower():
                    http_info['anomalies'].append(f"Suspicious user agent: {agent}")

    def analyze_dns(self, packet) -> Dict[str, Any]:
        """Analyze DNS traffic for suspicious activity."""
        dns_info = {
            'query_type': None,
            'query_name': None,
            'response_code': None,
            'answers': [],
            'anomalies': []
        }

        if not packet.haslayer(DNS):
            return dns_info

        try:
            dns_layer = packet[DNS]

            # Query information
            if dns_layer.qr == 0:  # Query
                if packet.haslayer(DNSQR):
                    dns_qr = packet[DNSQR]
                    dns_info['query_name'] = dns_qr.qname.decode('utf-8', errors='ignore')
                    dns_info['query_type'] = dns_qr.qtype

                    # Check for suspicious queries
                    self._check_dns_anomalies(dns_info)

            else:  # Response
                dns_info['response_code'] = dns_layer.rcode

                # Parse answers
                if packet.haslayer(DNSRR):
                    for i in range(dns_layer.ancount):
                        try:
                            answer = packet[DNSRR][i]
                            dns_info['answers'].append({
                                'name': answer.rrname.decode('utf-8', errors='ignore'),
                                'type': answer.type,
                                'data': str(answer.rdata)
                            })
                        except:
                            pass

        except Exception as e:
            self.logger.error(f"Error analyzing DNS: {e}")

        return dns_info

    def _check_dns_anomalies(self, dns_info: Dict[str, Any]):
        """Check for DNS anomalies."""
        query_name = dns_info.get('query_name', '')

        # Check for domain generation algorithms (DGA)
        if query_name:
            # Long random-looking domains
            if len(query_name) > 50:
                dns_info['anomalies'].append("Unusually long domain name")

            # High entropy in domain name
            entropy = EntropyAnalyzer.calculate_entropy(query_name.encode())
            if entropy > 4.5:
                dns_info['anomalies'].append("High entropy domain (possible DGA)")

            # Suspicious TLDs
            suspicious_tlds = ['.tk', '.ml', '.ga', '.cf', '.bit']
            for tld in suspicious_tlds:
                if query_name.endswith(tld):
                    dns_info['anomalies'].append(f"Suspicious TLD: {tld}")

            # DNS tunneling indicators
            if len(query_name) > 100 or query_name.count('.') > 10:
                dns_info['anomalies'].append("Possible DNS tunneling")

    def analyze_tls(self, packet) -> Dict[str, Any]:
        """Analyze TLS/SSL traffic."""
        tls_info = {
            'version': None,
            'cipher_suite': None,
            'ja3_fingerprint': None,
            'certificate_info': {},
            'anomalies': []
        }

        if not SCAPY_ADVANCED or not packet.haslayer(TLS):
            return tls_info

        try:
            tls_layer = packet[TLS]

            # Extract TLS version
            if hasattr(tls_layer, 'version'):
                tls_info['version'] = tls_layer.version

            # JA3 fingerprinting (simplified)
            if hasattr(tls_layer, 'msg') and tls_layer.msg:
                tls_info['ja3_fingerprint'] = self._calculate_ja3(packet)

            # Check for weak ciphers
            if hasattr(tls_layer, 'cipher'):
                cipher = tls_layer.cipher
                weak_ciphers = [0x0004, 0x0005, 0x000A]  # Examples of weak ciphers
                if cipher in weak_ciphers:
                    tls_info['anomalies'].append("Weak cipher suite detected")

        except Exception as e:
            self.logger.error(f"Error analyzing TLS: {e}")

        return tls_info

    def _calculate_ja3(self, packet) -> str:
        """Calculate JA3 fingerprint (simplified version)."""
        try:
            # This is a simplified JA3 calculation
            # Real JA3 requires parsing ClientHello message fields
            tls_layer = packet[TLS]

            # Extract relevant fields for fingerprinting
            fingerprint_data = f"{getattr(tls_layer, 'version', 0)}"

            # Hash the fingerprint data
            return hashlib.md5(fingerprint_data.encode()).hexdigest()

        except Exception as e:
            self.logger.error(f"Error calculating JA3: {e}")
            return ""


class PayloadInspector:
    """Deep payload inspection and analysis."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.yara_rules = None
        self._load_yara_rules()

        # Common file signatures
        self.file_signatures = {
            b'\x4D\x5A': 'PE',  # PE executable
            b'\x7F\x45\x4C\x46': 'ELF',  # ELF executable
            b'\xFF\xD8\xFF': 'JPEG',
            b'\x89\x50\x4E\x47': 'PNG',
            b'\x50\x4B\x03\x04': 'ZIP',
            b'\x1F\x8B\x08': 'GZIP',
            b'\x42\x5A\x68': 'BZIP2'
        }

        # Shellcode patterns
        self.shellcode_patterns = [
            b'\x90' * 8,  # NOP sled
            b'\xEB\x1F\x5E\x89\x76\x08',  # Common shellcode start
            b'\x31\xC0\x50\x68',  # Common x86 shellcode
            b'\x48\x31\xC0\x48\x31\xDB',  # Common x64 shellcode
        ]

    def _load_yara_rules(self):
        """Load YARA rules for malware detection."""
        if not YARA_AVAILABLE:
            return

        try:
            # Example YARA rules (in production, load from files)
            rules_source = r'''
            rule Suspicious_Executable {
                strings:
                    $mz = { 4D 5A }
                    $pe = "PE"
                    $exec = "CreateProcess"
                condition:
                    $mz at 0 and $pe and $exec
            }

            rule Base64_Encoded {
                strings:
                    $b64_1 = /[A-Za-z0-9+\/]{20,}/
                condition:
                    $b64_1
            }

            rule Obfuscated_Script {
                strings:
                    $eval = "eval"
                    $unescape = "unescape"
                    $fromcharcode = "fromCharCode"
                condition:
                    2 of them
            }
            '''

            self.yara_rules = yara.compile(source=rules_source)
            self.logger.info("YARA rules loaded successfully")

        except Exception as e:
            self.logger.error(f"Error loading YARA rules: {e}")

    def inspect_payload(self, payload: bytes) -> PayloadAnalysis:
        """Perform deep inspection of packet payload."""
        if not payload:
            return PayloadAnalysis(
                size=0, entropy=0.0, compression_ratio=1.0,
                is_encrypted=False, is_compressed=False,
                contains_shellcode=False, signatures_matched=[],
                file_type=None, strings_extracted=[],
                hash_md5="", hash_sha256=""
            )

        # Calculate hashes
        md5_hash = hashlib.md5(payload).hexdigest()
        sha256_hash = hashlib.sha256(payload).hexdigest()

        # Entropy analysis
        entropy = EntropyAnalyzer.calculate_entropy(payload)
        is_encrypted = EntropyAnalyzer.detect_encryption(payload)
        is_compressed, compression_ratio = EntropyAnalyzer.detect_compression(payload)

        # File type detection
        file_type = self._detect_file_type(payload)

        # Shellcode detection
        contains_shellcode = self._detect_shellcode(payload)

        # YARA scanning
        signatures_matched = self._scan_with_yara(payload)

        # String extraction
        strings_extracted = self._extract_strings(payload)

        return PayloadAnalysis(
            size=len(payload),
            entropy=entropy,
            compression_ratio=compression_ratio,
            is_encrypted=is_encrypted,
            is_compressed=is_compressed,
            contains_shellcode=contains_shellcode,
            signatures_matched=signatures_matched,
            file_type=file_type,
            strings_extracted=strings_extracted,
            hash_md5=md5_hash,
            hash_sha256=sha256_hash
        )

    def _detect_file_type(self, payload: bytes) -> Optional[str]:
        """Detect file type from payload using magic bytes."""
        for signature, file_type in self.file_signatures.items():
            if payload.startswith(signature):
                return file_type
        return None

    def _detect_shellcode(self, payload: bytes) -> bool:
        """Detect potential shellcode in payload."""
        # Check for common shellcode patterns
        for pattern in self.shellcode_patterns:
            if pattern in payload:
                return True

        # Check for high frequency of NOP instructions
        nop_count = payload.count(b'\x90')
        if nop_count > len(payload) * 0.1:  # More than 10% NOPs
            return True

        # Check for suspicious instruction sequences
        if len(payload) > 16:
            # Look for common x86 instruction patterns
            suspicious_bytes = [0x31, 0x50, 0x68, 0x8B, 0xFF]  # XOR, PUSH, PUSH, MOV, CALL
            score = sum(1 for byte in payload if byte in suspicious_bytes)
            if score > len(payload) * 0.3:  # High density of suspicious bytes
                return True

        return False

    def _scan_with_yara(self, payload: bytes) -> List[str]:
        """Scan payload with YARA rules."""
        if not self.yara_rules:
            return []

        try:
            matches = self.yara_rules.match(data=payload)
            return [match.rule for match in matches]
        except Exception as e:
            self.logger.error(f"Error in YARA scanning: {e}")
            return []

    def _extract_strings(self, payload: bytes, min_length: int = 4) -> List[str]:
        """Extract printable strings from payload."""
        strings = []
        current_string = ""

        for byte in payload:
            if 32 <= byte <= 126:  # Printable ASCII
                current_string += chr(byte)
            else:
                if len(current_string) >= min_length:
                    strings.append(current_string)
                current_string = ""

        # Add final string if it meets length requirement
        if len(current_string) >= min_length:
            strings.append(current_string)

        # Limit to avoid memory issues
        return strings[:50]


class SessionReassembler:
    """Reassembles network sessions from packet fragments."""

    def __init__(self):
        self.sessions = {}  # session_id -> SessionReconstruction
        self.tcp_streams = defaultdict(lambda: defaultdict(bytes))  # (src,dst,sport,dport) -> seq -> data
        self.session_timeout = 3600  # 1 hour
        self.logger = logging.getLogger(__name__)

    def process_packet(self, packet) -> Optional[SessionReconstruction]:
        """Process packet and update session reconstruction."""
        if not packet.haslayer(IP) or not packet.haslayer(TCP):
            return None

        try:
            # Generate session ID
            ip_layer = packet[IP]
            tcp_layer = packet[TCP]

            session_id = self._generate_session_id(
                ip_layer.src, ip_layer.dst,
                tcp_layer.sport, tcp_layer.dport
            )

            # Get or create session
            if session_id not in self.sessions:
                self.sessions[session_id] = SessionReconstruction(
                    session_id=session_id,
                    protocol='TCP',
                    src_ip=ip_layer.src,
                    dst_ip=ip_layer.dst,
                    src_port=tcp_layer.sport,
                    dst_port=tcp_layer.dport,
                    start_time=datetime.now(),
                    end_time=None,
                    total_packets=0,
                    total_bytes=0,
                    client_bytes=0,
                    server_bytes=0,
                    payload_data=b'',
                    http_requests=[],
                    tls_info={},
                    anomalies=[]
                )

            session = self.sessions[session_id]

            # Update session statistics
            session.total_packets += 1
            session.total_bytes += len(packet)

            # Extract payload
            if tcp_layer.payload:
                payload = bytes(tcp_layer.payload)
                session.payload_data += payload

                # Determine direction and update byte counts
                if (ip_layer.src == session.src_ip and
                    tcp_layer.sport == session.src_port):
                    session.client_bytes += len(payload)
                else:
                    session.server_bytes += len(payload)

            # Check for session end
            if tcp_layer.flags & 0x01:  # FIN flag
                session.end_time = datetime.now()

            # Protocol-specific processing
            self._process_application_layer(packet, session)

            return session

        except Exception as e:
            self.logger.error(f"Error processing packet for session reconstruction: {e}")
            return None

    def _generate_session_id(self, src_ip: str, dst_ip: str,
                           src_port: int, dst_port: int) -> str:
        """Generate unique session ID."""
        # Normalize direction (always put smaller IP:port first)
        if (src_ip, src_port) > (dst_ip, dst_port):
            src_ip, dst_ip = dst_ip, src_ip
            src_port, dst_port = dst_port, src_port

        return f"{src_ip}:{src_port}-{dst_ip}:{dst_port}"

    def _process_application_layer(self, packet, session: SessionReconstruction):
        """Process application layer protocols."""
        # HTTP processing
        if packet.haslayer(TCP) and packet[TCP].dport in [80, 8080, 443]:
            try:
                payload = bytes(packet[TCP].payload)
                payload_str = payload.decode('utf-8', errors='ignore')

                if payload_str.startswith(('GET ', 'POST ', 'PUT ', 'DELETE ')):
                    # Parse HTTP request
                    lines = payload_str.split('\r\n')
                    if lines:
                        request_line = lines[0]
                        headers = {}

                        for line in lines[1:]:
                            if ':' in line:
                                key, value = line.split(':', 1)
                                headers[key.strip().lower()] = value.strip()

                        session.http_requests.append({
                            'timestamp': datetime.now().isoformat(),
                            'request_line': request_line,
                            'headers': headers
                        })

            except Exception as e:
                self.logger.error(f"Error processing HTTP layer: {e}")

        # TLS processing
        if SCAPY_ADVANCED and packet.haslayer(TLS):
            try:
                tls_layer = packet[TLS]
                if hasattr(tls_layer, 'version'):
                    session.tls_info['version'] = tls_layer.version

            except Exception as e:
                self.logger.error(f"Error processing TLS layer: {e}")

    def get_session(self, session_id: str) -> Optional[SessionReconstruction]:
        """Get session by ID."""
        return self.sessions.get(session_id)

    def get_active_sessions(self) -> List[SessionReconstruction]:
        """Get all active sessions."""
        now = datetime.now()
        active_sessions = []

        for session in self.sessions.values():
            if session.end_time is None:  # Session not closed
                # Check if session is still active (recent activity)
                time_since_start = (now - session.start_time).total_seconds()
                if time_since_start < self.session_timeout:
                    active_sessions.append(session)

        return active_sessions

    def cleanup_old_sessions(self):
        """Remove old and completed sessions."""
        now = datetime.now()
        to_remove = []

        for session_id, session in self.sessions.items():
            # Remove if session ended or is too old
            if (session.end_time and
                (now - session.end_time).total_seconds() > 300):  # 5 minutes after end
                to_remove.append(session_id)
            elif (session.end_time is None and
                  (now - session.start_time).total_seconds() > self.session_timeout):
                to_remove.append(session_id)

        for session_id in to_remove:
            del self.sessions[session_id]

        if to_remove:
            self.logger.info(f"Cleaned up {len(to_remove)} old sessions")


class DeepPacketInspectionEngine:
    """
    Main deep packet inspection engine that coordinates all analysis components.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.protocol_dissector = ProtocolDissector()
        self.payload_inspector = PayloadInspector()
        self.session_reassembler = SessionReassembler()

        self.logger = logging.getLogger(__name__)
        self.analysis_results = deque(maxlen=10000)
        self.callbacks = []

        # Performance metrics
        self.packets_processed = 0
        self.start_time = datetime.now()

    def process_packet(self, packet) -> Dict[str, Any]:
        """Perform deep inspection on a network packet."""
        start_time = time.time()

        try:
            analysis = {
                'timestamp': datetime.now(),
                'packet_size': len(packet),
                'protocols': [],
                'protocol_analysis': {},
                'payload_analysis': None,
                'session_info': None,
                'anomalies': [],
                'threat_score': 0.0,
                'processing_time': 0.0
            }

            # Basic packet information
            if packet.haslayer(IP):
                analysis['src_ip'] = packet[IP].src
                analysis['dst_ip'] = packet[IP].dst
                analysis['protocols'].append('IP')

            # Protocol-specific analysis
            if packet.haslayer(TCP):
                analysis['protocols'].append('TCP')
                analysis['src_port'] = packet[TCP].sport
                analysis['dst_port'] = packet[TCP].dport
                analysis['protocol_analysis']['tcp'] = self.protocol_dissector.analyze_tcp_flags(packet)

            if packet.haslayer(UDP):
                analysis['protocols'].append('UDP')
                analysis['src_port'] = packet[UDP].sport
                analysis['dst_port'] = packet[UDP].dport

            # Application layer analysis
            if packet.haslayer(TCP) and packet[TCP].dport in [80, 8080, 443]:
                analysis['protocol_analysis']['http'] = self.protocol_dissector.analyze_http(packet)

            if packet.haslayer(DNS):
                analysis['protocols'].append('DNS')
                analysis['protocol_analysis']['dns'] = self.protocol_dissector.analyze_dns(packet)

            if SCAPY_ADVANCED and packet.haslayer(TLS):
                analysis['protocols'].append('TLS')
                analysis['protocol_analysis']['tls'] = self.protocol_dissector.analyze_tls(packet)

            # Payload inspection
            if packet.haslayer(TCP) and packet[TCP].payload:
                payload = bytes(packet[TCP].payload)
                analysis['payload_analysis'] = asdict(self.payload_inspector.inspect_payload(payload))

            # Session reconstruction
            if packet.haslayer(TCP):
                session = self.session_reassembler.process_packet(packet)
                if session:
                    analysis['session_info'] = {
                        'session_id': session.session_id,
                        'total_packets': session.total_packets,
                        'total_bytes': session.total_bytes,
                        'duration': (datetime.now() - session.start_time).total_seconds()
                    }

            # Collect anomalies from all analyses
            for proto_analysis in analysis['protocol_analysis'].values():
                if isinstance(proto_analysis, dict) and 'anomalies' in proto_analysis:
                    analysis['anomalies'].extend(proto_analysis['anomalies'])

            # Calculate threat score
            analysis['threat_score'] = self._calculate_threat_score(analysis)

            # Record processing time
            analysis['processing_time'] = time.time() - start_time

            # Store analysis result
            self.analysis_results.append(analysis)
            self.packets_processed += 1

            # Notify callbacks
            for callback in self.callbacks:
                try:
                    callback(analysis)
                except Exception as e:
                    self.logger.error(f"Error in DPI callback: {e}")

            return analysis

        except Exception as e:
            self.logger.error(f"Error in deep packet inspection: {e}")
            return {'error': str(e), 'timestamp': datetime.now()}

    def _calculate_threat_score(self, analysis: Dict[str, Any]) -> float:
        """Calculate overall threat score for the packet."""
        score = 0.0

        # Anomaly count contributes to score
        anomaly_count = len(analysis.get('anomalies', []))
        score += anomaly_count * 0.2

        # Payload analysis contributes
        payload_analysis = analysis.get('payload_analysis')
        if payload_analysis:
            if payload_analysis.get('contains_shellcode'):
                score += 0.8
            if payload_analysis.get('signatures_matched'):
                score += 0.6
            if payload_analysis.get('is_encrypted') and not analysis.get('protocols', []):
                score += 0.3

        # Protocol-specific threats
        tcp_analysis = analysis.get('protocol_analysis', {}).get('tcp', {})
        if tcp_analysis.get('anomalies'):
            score += len(tcp_analysis['anomalies']) * 0.1

        http_analysis = analysis.get('protocol_analysis', {}).get('http', {})
        if http_analysis.get('anomalies'):
            score += len(http_analysis['anomalies']) * 0.3

        dns_analysis = analysis.get('protocol_analysis', {}).get('dns', {})
        if dns_analysis.get('anomalies'):
            score += len(dns_analysis['anomalies']) * 0.2

        return min(score, 1.0)  # Cap at 1.0

    def add_callback(self, callback):
        """Add callback for analysis results."""
        self.callbacks.append(callback)

    def get_statistics(self) -> Dict[str, Any]:
        """Get DPI engine statistics."""
        runtime = (datetime.now() - self.start_time).total_seconds()
        packets_per_second = self.packets_processed / max(runtime, 1)

        return {
            'packets_processed': self.packets_processed,
            'runtime_seconds': runtime,
            'packets_per_second': packets_per_second,
            'active_sessions': len(self.session_reassembler.get_active_sessions()),
            'total_sessions': len(self.session_reassembler.sessions),
            'analysis_queue_size': len(self.analysis_results),
            'yara_available': YARA_AVAILABLE,
            'scapy_advanced_available': SCAPY_ADVANCED
        }

    def get_recent_analyses(self, limit: int = 100) -> List[Dict[str, Any]]:
        """Get recent analysis results."""
        return list(self.analysis_results)[-limit:]

    def cleanup(self):
        """Cleanup resources and old data."""
        self.session_reassembler.cleanup_old_sessions()