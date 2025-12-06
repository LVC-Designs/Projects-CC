"""
Reconnaissance Module
Performs information gathering on target systems
"""

import socket
import subprocess
import time
import re
from typing import Dict, List, Any, Optional
import concurrent.futures
import threading

class ReconModule:
    """Handles reconnaissance activities"""

    def __init__(self):
        self.results = {}
        self.rate_limit_delay = 0.1  # Delay between requests to avoid overwhelming target

    def dns_enumeration(self, target: str) -> Dict[str, Any]:
        """
        Perform DNS enumeration on target

        Args:
            target: Target hostname or IP

        Returns:
            Dict containing DNS information
        """
        print(f"🔍 DNS Enumeration for {target}")
        results = {
            'target': target,
            'a_records': [],
            'mx_records': [],
            'ns_records': [],
            'txt_records': [],
            'cname_records': [],
            'ptr_records': []
        }

        try:
            # Get A records (IPv4 addresses)
            try:
                ip_addresses = socket.gethostbyname_ex(target)[2]
                results['a_records'] = ip_addresses
                print(f"  ✅ A Records: {', '.join(ip_addresses)}")
            except socket.gaierror:
                print(f"  ❌ No A records found for {target}")

            # Try to get reverse DNS
            if results['a_records']:
                for ip in results['a_records']:
                    try:
                        hostname = socket.gethostbyaddr(ip)[0]
                        results['ptr_records'].append({'ip': ip, 'hostname': hostname})
                        print(f"  ✅ PTR Record: {ip} -> {hostname}")
                    except socket.herror:
                        print(f"  ❌ No PTR record for {ip}")

            # Try using nslookup for additional record types
            self._nslookup_records(target, results)

        except Exception as e:
            print(f"  ❌ DNS enumeration error: {e}")

        return results

    def _nslookup_records(self, target: str, results: Dict[str, Any]):
        """Use nslookup to get additional DNS records"""
        record_types = ['MX', 'NS', 'TXT']

        for record_type in record_types:
            try:
                cmd = ['nslookup', '-type=' + record_type, target]
                process = subprocess.run(cmd, capture_output=True, text=True, timeout=10)

                if process.returncode == 0:
                    output = process.stdout
                    parsed_records = self._parse_nslookup_output(output, record_type)

                    if record_type == 'MX':
                        results['mx_records'] = parsed_records
                    elif record_type == 'NS':
                        results['ns_records'] = parsed_records
                    elif record_type == 'TXT':
                        results['txt_records'] = parsed_records

                    if parsed_records:
                        print(f"  ✅ {record_type} Records: {len(parsed_records)} found")
                    else:
                        print(f"  ❌ No {record_type} records found")

                time.sleep(self.rate_limit_delay)

            except subprocess.TimeoutExpired:
                print(f"  ⏰ {record_type} lookup timed out")
            except Exception as e:
                print(f"  ❌ {record_type} lookup error: {e}")

    def _parse_nslookup_output(self, output: str, record_type: str) -> List[str]:
        """Parse nslookup output for specific record types"""
        records = []
        lines = output.split('\n')

        for line in lines:
            line = line.strip()
            if record_type == 'MX' and 'mail exchanger' in line.lower():
                match = re.search(r'mail exchanger = (\d+) (.+)', line)
                if match:
                    records.append(f"{match.group(1)} {match.group(2)}")
            elif record_type == 'NS' and 'nameserver' in line.lower():
                match = re.search(r'nameserver = (.+)', line)
                if match:
                    records.append(match.group(1))
            elif record_type == 'TXT' and 'text =' in line.lower():
                match = re.search(r'text = "(.+)"', line)
                if match:
                    records.append(match.group(1))

        return records

    def subdomain_discovery(self, target: str) -> Dict[str, Any]:
        """
        Discover subdomains using common wordlist

        Args:
            target: Target domain

        Returns:
            Dict containing discovered subdomains
        """
        print(f"🔍 Subdomain Discovery for {target}")

        # Common subdomain wordlist
        common_subdomains = [
            'www', 'mail', 'ftp', 'localhost', 'webmail', 'smtp', 'pop', 'ns1', 'webdisk',
            'ns2', 'cpanel', 'whm', 'autodiscover', 'autoconfig', 'mx', 'relay', 'imap',
            'admin', 'api', 'dev', 'test', 'staging', 'demo', 'blog', 'shop', 'forum',
            'secure', 'vpn', 'cdn', 'static', 'mobile', 'm', 'wap', 'sip', 'jabber'
        ]

        results = {
            'target': target,
            'discovered_subdomains': [],
            'total_checked': 0,
            'total_found': 0
        }

        print(f"  🔄 Checking {len(common_subdomains)} common subdomains...")

        # Use threading for faster subdomain discovery
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
            futures = []
            for subdomain in common_subdomains:
                full_domain = f"{subdomain}.{target}"
                future = executor.submit(self._check_subdomain, full_domain)
                futures.append((future, full_domain))

            for future, full_domain in futures:
                try:
                    if future.result(timeout=5):
                        results['discovered_subdomains'].append(full_domain)
                        print(f"    ✅ Found: {full_domain}")
                    results['total_checked'] += 1
                except concurrent.futures.TimeoutError:
                    print(f"    ⏰ Timeout: {full_domain}")
                except Exception as e:
                    print(f"    ❌ Error checking {full_domain}: {e}")

        results['total_found'] = len(results['discovered_subdomains'])
        print(f"  📊 Found {results['total_found']} subdomains out of {results['total_checked']} checked")

        return results

    def _check_subdomain(self, subdomain: str) -> bool:
        """Check if a subdomain exists"""
        try:
            socket.gethostbyname(subdomain)
            return True
        except socket.gaierror:
            return False

    def whois_lookup(self, target: str) -> Dict[str, Any]:
        """
        Perform WHOIS lookup on target

        Args:
            target: Target domain or IP

        Returns:
            Dict containing WHOIS information
        """
        print(f"🔍 WHOIS Lookup for {target}")
        results = {
            'target': target,
            'whois_data': '',
            'registrar': '',
            'creation_date': '',
            'expiration_date': '',
            'name_servers': []
        }

        try:
            # Try using whois command
            process = subprocess.run(['whois', target], capture_output=True, text=True, timeout=30)

            if process.returncode == 0:
                whois_output = process.stdout
                results['whois_data'] = whois_output

                # Parse key information
                results.update(self._parse_whois_output(whois_output))
                print("  ✅ WHOIS information retrieved")
            else:
                print("  ❌ WHOIS lookup failed")

        except subprocess.TimeoutExpired:
            print("  ⏰ WHOIS lookup timed out")
        except FileNotFoundError:
            print("  ❌ WHOIS command not found. Install whois utility.")
        except Exception as e:
            print(f"  ❌ WHOIS error: {e}")

        return results

    def _parse_whois_output(self, whois_output: str) -> Dict[str, Any]:
        """Parse WHOIS output for key information"""
        parsed = {}

        # Common patterns for different WHOIS fields
        patterns = {
            'registrar': [r'Registrar:\s*(.+)', r'Sponsoring Registrar:\s*(.+)'],
            'creation_date': [r'Creation Date:\s*(.+)', r'Created On:\s*(.+)', r'Registered:\s*(.+)'],
            'expiration_date': [r'Expiry Date:\s*(.+)', r'Expires On:\s*(.+)', r'Expiration Date:\s*(.+)'],
        }

        for field, pattern_list in patterns.items():
            for pattern in pattern_list:
                match = re.search(pattern, whois_output, re.IGNORECASE)
                if match:
                    parsed[field] = match.group(1).strip()
                    break

        # Extract name servers
        ns_pattern = r'Name Server:\s*(.+)'
        name_servers = re.findall(ns_pattern, whois_output, re.IGNORECASE)
        parsed['name_servers'] = [ns.strip() for ns in name_servers]

        return parsed

    def banner_grabbing(self, target: str, ports: List[int]) -> Dict[str, Any]:
        """
        Perform banner grabbing on open ports

        Args:
            target: Target IP or hostname
            ports: List of ports to check

        Returns:
            Dict containing banner information
        """
        print(f"🔍 Banner Grabbing for {target}")
        results = {
            'target': target,
            'banners': {}
        }

        for port in ports:
            try:
                print(f"  🔄 Checking port {port}...")
                banner = self._grab_banner(target, port)
                if banner:
                    results['banners'][port] = banner
                    print(f"    ✅ Port {port}: {banner[:100]}...")
                else:
                    print(f"    ❌ Port {port}: No banner")

                time.sleep(self.rate_limit_delay)

            except Exception as e:
                print(f"    ❌ Port {port} error: {e}")

        return results

    def _grab_banner(self, target: str, port: int, timeout: int = 5) -> Optional[str]:
        """Grab banner from specific port"""
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout)

            result = sock.connect_ex((target, port))
            if result == 0:
                # Send a generic request to trigger banner
                try:
                    if port in [80, 8080, 8443]:
                        sock.send(b'HEAD / HTTP/1.0\r\n\r\n')
                    elif port == 21:
                        pass  # FTP sends banner automatically
                    elif port == 25:
                        pass  # SMTP sends banner automatically
                    elif port == 22:
                        pass  # SSH sends banner automatically
                    else:
                        sock.send(b'\r\n')

                    banner = sock.recv(1024).decode('utf-8', errors='ignore').strip()
                    sock.close()
                    return banner
                except:
                    sock.close()
                    return None
            else:
                sock.close()
                return None

        except Exception:
            return None

    def technology_detection(self, target: str) -> Dict[str, Any]:
        """
        Detect web technologies used by target

        Args:
            target: Target hostname or IP

        Returns:
            Dict containing detected technologies
        """
        print(f"🔍 Technology Detection for {target}")
        results = {
            'target': target,
            'web_server': '',
            'technologies': [],
            'headers': {}
        }

        try:
            import urllib.request
            import urllib.error

            url = f"http://{target}"

            try:
                req = urllib.request.Request(url)
                req.add_header('User-Agent', 'Mozilla/5.0 (Educational Pentest Framework)')

                response = urllib.request.urlopen(req, timeout=10)
                headers = dict(response.headers)
                results['headers'] = headers

                # Extract web server information
                if 'Server' in headers:
                    results['web_server'] = headers['Server']
                    print(f"  ✅ Web Server: {headers['Server']}")

                # Detect technologies from headers
                tech_headers = {
                    'X-Powered-By': 'Backend Technology',
                    'X-AspNet-Version': 'ASP.NET',
                    'X-Generator': 'CMS',
                    'Set-Cookie': 'Session Management'
                }

                for header, tech_type in tech_headers.items():
                    if header in headers:
                        results['technologies'].append({
                            'type': tech_type,
                            'value': headers[header],
                            'source': 'HTTP Header'
                        })

                print(f"  ✅ Found {len(results['technologies'])} technology indicators")

            except urllib.error.HTTPError as e:
                print(f"  ⚠️  HTTP Error {e.code}: {e.reason}")
                # Still try to extract headers from error response
                if hasattr(e, 'headers'):
                    results['headers'] = dict(e.headers)
            except urllib.error.URLError as e:
                print(f"  ❌ URL Error: {e.reason}")

        except Exception as e:
            print(f"  ❌ Technology detection error: {e}")

        return results