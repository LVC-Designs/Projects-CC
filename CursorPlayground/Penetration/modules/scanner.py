"""
Network Scanner Module
Performs port scanning and service detection
"""

import socket
import threading
import time
import subprocess
import re
import os
from typing import Dict, List, Any, Tuple
import concurrent.futures
from dataclasses import dataclass

@dataclass
class ScanResult:
    """Data class for scan results"""
    port: int
    state: str
    service: str = ""
    version: str = ""
    banner: str = ""

class ScannerModule:
    """Handles network scanning activities"""

    def __init__(self):
        self.common_ports = [
            21, 22, 23, 25, 53, 80, 110, 111, 135, 139, 143, 443, 993, 995,
            1723, 3306, 3389, 5432, 5900, 6000, 6001, 8080, 8443, 8888, 10000
        ]

        # Service signatures for port identification
        self.service_signatures = {
            21: "ftp",
            22: "ssh",
            23: "telnet",
            25: "smtp",
            53: "dns",
            80: "http",
            110: "pop3",
            111: "rpcbind",
            135: "msrpc",
            139: "netbios-ssn",
            143: "imap",
            443: "https",
            993: "imaps",
            995: "pop3s",
            1723: "pptp",
            3306: "mysql",
            3389: "rdp",
            5432: "postgresql",
            5900: "vnc",
            6000: "x11",
            8080: "http-proxy",
            8443: "https-alt",
            8888: "http-alt",
            10000: "webmin"
        }

    def port_scan(self, target: str, ports: List[int] = None, scan_type: str = "tcp") -> Dict[str, Any]:
        """
        Perform port scan on target

        Args:
            target: Target IP or hostname
            ports: List of ports to scan (defaults to common ports)
            scan_type: Type of scan (tcp, udp, syn)

        Returns:
            Dict containing scan results
        """
        if ports is None:
            ports = self.common_ports

        print(f"🔍 Port Scanning {target} ({len(ports)} ports)")
        print(f"  📋 Scan Type: {scan_type.upper()}")

        results = {
            'target': target,
            'scan_type': scan_type,
            'total_ports': len(ports),
            'open_ports': [],
            'closed_ports': [],
            'filtered_ports': [],
            'scan_duration': 0
        }

        start_time = time.time()

        if scan_type.lower() == 'tcp':
            results.update(self._tcp_scan(target, ports))
        elif scan_type.lower() == 'udp':
            results.update(self._udp_scan(target, ports))
        elif scan_type.lower() == 'syn':
            results.update(self._syn_scan(target, ports))
        else:
            print(f"  ❌ Unsupported scan type: {scan_type}")
            return results

        results['scan_duration'] = round(time.time() - start_time, 2)

        print(f"  📊 Scan completed in {results['scan_duration']}s")
        print(f"  ✅ Open: {len(results['open_ports'])}")
        print(f"  ❌ Closed: {len(results['closed_ports'])}")
        print(f"  🚫 Filtered: {len(results['filtered_ports'])}")

        return results

    def _tcp_scan(self, target: str, ports: List[int]) -> Dict[str, Any]:
        """Perform TCP connect scan"""
        open_ports = []
        closed_ports = []
        filtered_ports = []

        print("  🔄 Starting TCP connect scan...")

        # Use threading for faster scanning
        with concurrent.futures.ThreadPoolExecutor(max_workers=100) as executor:
            futures = {executor.submit(self._tcp_connect, target, port): port for port in ports}

            for future in concurrent.futures.as_completed(futures):
                port = futures[future]
                try:
                    result = future.result(timeout=5)
                    if result == "open":
                        open_ports.append(port)
                        print(f"    ✅ {port}/tcp open ({self.service_signatures.get(port, 'unknown')})")
                    elif result == "closed":
                        closed_ports.append(port)
                    else:
                        filtered_ports.append(port)
                except concurrent.futures.TimeoutError:
                    filtered_ports.append(port)
                except Exception as e:
                    filtered_ports.append(port)

        return {
            'open_ports': sorted(open_ports),
            'closed_ports': sorted(closed_ports),
            'filtered_ports': sorted(filtered_ports)
        }

    def _tcp_connect(self, target: str, port: int) -> str:
        """Perform TCP connect to single port"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(3)
            result = sock.connect_ex((target, port))
            sock.close()

            if result == 0:
                return "open"
            else:
                return "closed"
        except socket.timeout:
            return "filtered"
        except Exception:
            return "filtered"

    def _udp_scan(self, target: str, ports: List[int]) -> Dict[str, Any]:
        """Perform UDP scan"""
        print("  🔄 Starting UDP scan...")
        print("  ⚠️  UDP scanning is slower and less reliable than TCP")

        open_ports = []
        closed_ports = []
        filtered_ports = []

        for port in ports:
            try:
                result = self._udp_probe(target, port)
                if result == "open":
                    open_ports.append(port)
                    print(f"    ✅ {port}/udp open|filtered")
                elif result == "closed":
                    closed_ports.append(port)
                else:
                    filtered_ports.append(port)

                time.sleep(0.1)  # Rate limiting for UDP
            except Exception:
                filtered_ports.append(port)

        return {
            'open_ports': sorted(open_ports),
            'closed_ports': sorted(closed_ports),
            'filtered_ports': sorted(filtered_ports)
        }

    def _udp_probe(self, target: str, port: int) -> str:
        """Probe single UDP port"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.settimeout(2)

            # Send UDP packet
            sock.sendto(b'', (target, port))

            # Try to receive response
            try:
                data, addr = sock.recvfrom(1024)
                sock.close()
                return "open"
            except socket.timeout:
                sock.close()
                return "filtered"
        except Exception:
            return "filtered"

    def _syn_scan(self, target: str, ports: List[int]) -> Dict[str, Any]:
        """
        Perform SYN scan (requires raw socket privileges)
        Note: This is a simplified version for educational purposes
        """
        print("  🔄 SYN scan requested...")
        print("  ⚠️  SYN scan requires administrator privileges")
        print("  ℹ️  Falling back to TCP connect scan")

        # For educational purposes, fall back to TCP connect scan
        # In a real implementation, you would use raw sockets or libraries like scapy
        return self._tcp_scan(target, ports)

    def service_detection(self, target: str, open_ports: List[int]) -> Dict[str, Any]:
        """
        Detect services running on open ports

        Args:
            target: Target IP or hostname
            open_ports: List of open ports to probe

        Returns:
            Dict containing service information
        """
        print(f"🔍 Service Detection on {target}")
        results = {
            'target': target,
            'services': {}
        }

        for port in open_ports:
            print(f"  🔄 Probing port {port}...")
            service_info = self._probe_service(target, port)
            results['services'][port] = service_info

            if service_info['service']:
                print(f"    ✅ {port}/tcp: {service_info['service']}")
                if service_info['version']:
                    print(f"       Version: {service_info['version']}")
            else:
                print(f"    ❓ {port}/tcp: Unknown service")

            time.sleep(0.2)  # Rate limiting

        return results

    def _probe_service(self, target: str, port: int) -> Dict[str, str]:
        """Probe service on specific port"""
        service_info = {
            'port': port,
            'service': self.service_signatures.get(port, ''),
            'version': '',
            'banner': '',
            'fingerprint': ''
        }

        try:
            # Get banner
            banner = self._get_service_banner(target, port)
            if banner:
                service_info['banner'] = banner
                service_info.update(self._analyze_banner(banner, port))

        except Exception as e:
            print(f"    ❌ Service probe error: {e}")

        return service_info

    def _get_service_banner(self, target: str, port: int, timeout: int = 5) -> str:
        """Get service banner from port"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout)

            result = sock.connect_ex((target, port))
            if result == 0:
                # Send appropriate probe based on port
                probe = self._get_service_probe(port)
                if probe:
                    sock.send(probe.encode())

                banner = sock.recv(1024).decode('utf-8', errors='ignore').strip()
                sock.close()
                return banner
            else:
                sock.close()
                return ""

        except Exception:
            return ""

    def _get_service_probe(self, port: int) -> str:
        """Get appropriate probe for service detection"""
        probes = {
            21: "",  # FTP sends banner automatically
            22: "",  # SSH sends banner automatically
            25: "",  # SMTP sends banner automatically
            80: "HEAD / HTTP/1.0\r\n\r\n",
            110: "",  # POP3 sends banner automatically
            143: "",  # IMAP sends banner automatically
            443: "",  # HTTPS may send some data
            993: "",  # IMAPS
            995: "",  # POP3S
            3306: "",  # MySQL sends greeting
            5432: "",  # PostgreSQL
            8080: "HEAD / HTTP/1.0\r\n\r\n",
            8443: "HEAD / HTTP/1.0\r\n\r\n"
        }

        return probes.get(port, "\r\n")

    def _analyze_banner(self, banner: str, port: int) -> Dict[str, str]:
        """Analyze banner to extract service and version information"""
        analysis = {'service': '', 'version': '', 'fingerprint': ''}

        banner_lower = banner.lower()

        # HTTP/HTTPS detection
        if port in [80, 443, 8080, 8443] or 'http' in banner_lower:
            analysis['service'] = 'http'
            # Extract server information
            server_match = re.search(r'server:\s*([^\r\n]+)', banner_lower)
            if server_match:
                analysis['version'] = server_match.group(1).strip()

        # SSH detection
        elif port == 22 or banner.startswith('SSH-'):
            analysis['service'] = 'ssh'
            ssh_match = re.search(r'SSH-([0-9.]+)-(.+)', banner)
            if ssh_match:
                analysis['version'] = f"{ssh_match.group(1)} {ssh_match.group(2)}"

        # FTP detection
        elif port == 21 or '220' in banner:
            analysis['service'] = 'ftp'
            ftp_match = re.search(r'220[- ](.+)', banner)
            if ftp_match:
                analysis['version'] = ftp_match.group(1).strip()

        # SMTP detection
        elif port == 25 or '220' in banner and 'smtp' in banner_lower:
            analysis['service'] = 'smtp'
            smtp_match = re.search(r'220[- ](.+)', banner)
            if smtp_match:
                analysis['version'] = smtp_match.group(1).strip()

        # MySQL detection
        elif port == 3306 or 'mysql' in banner_lower:
            analysis['service'] = 'mysql'
            # MySQL version extraction would be more complex in real implementation

        # PostgreSQL detection
        elif port == 5432 or 'postgresql' in banner_lower:
            analysis['service'] = 'postgresql'

        # Telnet detection
        elif port == 23:
            analysis['service'] = 'telnet'

        # Default to port-based service identification
        if not analysis['service']:
            analysis['service'] = self.service_signatures.get(port, 'unknown')

        analysis['fingerprint'] = banner[:100]  # First 100 chars as fingerprint

        return analysis

    def os_detection(self, target: str) -> Dict[str, Any]:
        """
        Attempt OS detection using various techniques

        Args:
            target: Target IP or hostname

        Returns:
            Dict containing OS detection results
        """
        print(f"🔍 OS Detection for {target}")
        results = {
            'target': target,
            'os_matches': [],
            'techniques_used': []
        }

        # TTL-based OS detection
        ttl_result = self._ttl_os_detection(target)
        if ttl_result:
            results['os_matches'].append(ttl_result)
            results['techniques_used'].append('TTL Analysis')

        # Nmap OS detection (if available)
        nmap_result = self._nmap_os_detection(target)
        if nmap_result:
            results['os_matches'].extend(nmap_result)
            results['techniques_used'].append('Nmap OS Detection')

        if results['os_matches']:
            print(f"  ✅ OS Detection completed")
            for match in results['os_matches']:
                print(f"    🖥️  {match['os']} (confidence: {match['confidence']}%)")
        else:
            print("  ❓ Could not determine OS")

        return results

    def _ttl_os_detection(self, target: str) -> Dict[str, Any]:
        """Basic OS detection using TTL values"""
        try:
            # Send ping to get TTL
            if os.name == 'nt':  # Windows
                cmd = ['ping', '-n', '1', target]
            else:  # Unix-like
                cmd = ['ping', '-c', '1', target]

            result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)

            if result.returncode == 0:
                # Extract TTL from output
                ttl_match = re.search(r'TTL=(\d+)', result.stdout) or re.search(r'ttl=(\d+)', result.stdout)

                if ttl_match:
                    ttl = int(ttl_match.group(1))

                    # Common TTL values for different OS
                    os_guesses = {
                        64: "Linux/Unix",
                        128: "Windows",
                        255: "Cisco/Network Device",
                        32: "Windows 95/98",
                        60: "macOS"
                    }

                    # Find closest TTL match
                    closest_ttl = min(os_guesses.keys(), key=lambda x: abs(x - ttl))
                    confidence = max(0, 100 - abs(closest_ttl - ttl) * 5)

                    if confidence > 50:
                        return {
                            'os': os_guesses[closest_ttl],
                            'confidence': confidence,
                            'ttl': ttl,
                            'method': 'TTL Analysis'
                        }

        except Exception as e:
            print(f"    ❌ TTL detection error: {e}")

        return None

    def _nmap_os_detection(self, target: str) -> List[Dict[str, Any]]:
        """Use nmap for OS detection if available"""
        try:
            cmd = ['nmap', '-O', '--osscan-guess', target]
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)

            if result.returncode == 0:
                return self._parse_nmap_os_output(result.stdout)

        except FileNotFoundError:
            print("    ℹ️  Nmap not found, skipping advanced OS detection")
        except subprocess.TimeoutExpired:
            print("    ⏰ Nmap OS detection timed out")
        except Exception as e:
            print(f"    ❌ Nmap OS detection error: {e}")

        return []

    def _parse_nmap_os_output(self, output: str) -> List[Dict[str, Any]]:
        """Parse nmap OS detection output"""
        os_matches = []
        lines = output.split('\n')

        for line in lines:
            # Look for OS details
            if 'OS details:' in line:
                os_info = line.split('OS details:')[1].strip()
                os_matches.append({
                    'os': os_info,
                    'confidence': 85,  # Default confidence for nmap
                    'method': 'Nmap OS Detection'
                })

        return os_matches