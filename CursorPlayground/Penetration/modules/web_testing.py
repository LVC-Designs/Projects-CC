"""
Web Vulnerability Testing Module
Tests web applications for common security vulnerabilities
"""

import urllib.request
import urllib.parse
import urllib.error
import re
import time
import json
from typing import Dict, List, Any, Tuple, Optional
import threading
import concurrent.futures
from dataclasses import dataclass

@dataclass
class WebVulnerability:
    """Data class for web vulnerabilities"""
    name: str
    severity: str  # Low, Medium, High, Critical
    description: str
    url: str
    payload: str = ""
    evidence: str = ""
    remediation: str = ""

class WebTestingModule:
    """Handles web application vulnerability testing"""

    def __init__(self):
        self.session_cookies = {}
        self.user_agent = "Mozilla/5.0 (Educational Pentest Framework)"
        self.timeout = 10
        self.rate_limit_delay = 0.5

        # XSS payloads for testing
        self.xss_payloads = [
            "<script>alert('XSS')</script>",
            "javascript:alert('XSS')",
            "<img src=x onerror=alert('XSS')>",
            "'\"><script>alert('XSS')</script>",
            "<svg onload=alert('XSS')>",
        ]

        # SQL injection payloads
        self.sqli_payloads = [
            "' OR '1'='1",
            "' OR 1=1--",
            "' UNION SELECT 1,2,3--",
            "'; DROP TABLE users;--",
            "' OR 'a'='a",
            "1' OR '1'='1' #",
            "admin'--",
            "' OR 1=1 LIMIT 1--"
        ]

        # Directory traversal payloads
        self.lfi_payloads = [
            "../../../etc/passwd",
            "..\\..\\..\\windows\\system32\\drivers\\etc\\hosts",
            "....//....//....//etc/passwd",
            "%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd",
            "..%252f..%252f..%252fetc%252fpasswd"
        ]

    def scan_web_vulns(self, target: str, ports: List[int] = None) -> Dict[str, Any]:
        """
        Comprehensive web vulnerability scan

        Args:
            target: Target hostname or IP
            ports: Web ports to test (defaults to common web ports)

        Returns:
            Dict containing vulnerability findings
        """
        if ports is None:
            ports = [80, 443, 8080, 8443, 8888]

        print(f"🌐 Web Vulnerability Scan for {target}")
        results = {
            'target': target,
            'vulnerabilities': [],
            'tested_urls': [],
            'security_headers': {},
            'technologies': {},
            'forms_found': 0,
            'inputs_found': 0
        }

        # Test each web port
        for port in ports:
            try:
                base_urls = [f"http://{target}:{port}", f"https://{target}:{port}"]

                for base_url in base_urls:
                    if self._is_web_service_available(base_url):
                        print(f"  🔍 Testing {base_url}")

                        # Security headers check
                        headers_result = self._check_security_headers(base_url)
                        results['security_headers'][base_url] = headers_result

                        # Technology detection
                        tech_result = self._detect_web_technologies(base_url)
                        results['technologies'][base_url] = tech_result

                        # Directory enumeration
                        dirs_result = self._directory_enumeration(base_url)
                        results['tested_urls'].extend(dirs_result.get('found_directories', []))

                        # Form discovery and testing
                        forms_result = self._discover_and_test_forms(base_url)
                        results['forms_found'] += forms_result.get('forms_count', 0)
                        results['inputs_found'] += forms_result.get('inputs_count', 0)
                        results['vulnerabilities'].extend(forms_result.get('vulnerabilities', []))

                        # Common vulnerability tests
                        vuln_tests = [
                            self._test_xss(base_url),
                            self._test_sql_injection(base_url),
                            self._test_lfi(base_url),
                            self._test_open_redirect(base_url),
                            self._test_command_injection(base_url)
                        ]

                        for vuln_result in vuln_tests:
                            if vuln_result:
                                results['vulnerabilities'].extend(vuln_result)

                        time.sleep(self.rate_limit_delay)

            except Exception as e:
                print(f"    ❌ Error testing port {port}: {e}")

        # Summary
        total_vulns = len(results['vulnerabilities'])
        critical_vulns = len([v for v in results['vulnerabilities'] if v.severity == 'Critical'])
        high_vulns = len([v for v in results['vulnerabilities'] if v.severity == 'High'])

        print(f"  📊 Scan Summary:")
        print(f"    🔍 URLs tested: {len(results['tested_urls'])}")
        print(f"    📋 Forms found: {results['forms_found']}")
        print(f"    🎯 Inputs found: {results['inputs_found']}")
        print(f"    ⚠️  Total vulnerabilities: {total_vulns}")
        print(f"    🚨 Critical: {critical_vulns}, High: {high_vulns}")

        return results

    def _is_web_service_available(self, url: str) -> bool:
        """Check if web service is available at URL"""
        try:
            req = urllib.request.Request(url)
            req.add_header('User-Agent', self.user_agent)

            response = urllib.request.urlopen(req, timeout=self.timeout)
            return response.getcode() == 200
        except:
            return False

    def _check_security_headers(self, base_url: str) -> Dict[str, Any]:
        """Check for security headers"""
        print(f"    🔒 Checking security headers...")

        results = {
            'missing_headers': [],
            'present_headers': {},
            'security_score': 0
        }

        security_headers = {
            'X-Frame-Options': 'Prevents clickjacking attacks',
            'X-XSS-Protection': 'Enables XSS filtering',
            'X-Content-Type-Options': 'Prevents MIME type sniffing',
            'Strict-Transport-Security': 'Enforces HTTPS connections',
            'Content-Security-Policy': 'Prevents XSS and data injection',
            'Referrer-Policy': 'Controls referrer information',
            'Feature-Policy': 'Controls browser feature access',
            'X-Permitted-Cross-Domain-Policies': 'Controls cross-domain access'
        }

        try:
            req = urllib.request.Request(base_url)
            req.add_header('User-Agent', self.user_agent)

            response = urllib.request.urlopen(req, timeout=self.timeout)
            headers = dict(response.headers)

            for header, description in security_headers.items():
                if header in headers:
                    results['present_headers'][header] = headers[header]
                    results['security_score'] += 1
                else:
                    results['missing_headers'].append({
                        'header': header,
                        'description': description
                    })

            results['security_score'] = (results['security_score'] / len(security_headers)) * 100

            print(f"      📊 Security score: {results['security_score']:.1f}%")
            print(f"      ✅ Present: {len(results['present_headers'])}")
            print(f"      ❌ Missing: {len(results['missing_headers'])}")

        except Exception as e:
            print(f"      ❌ Error checking headers: {e}")

        return results

    def _detect_web_technologies(self, base_url: str) -> Dict[str, Any]:
        """Detect web technologies in use"""
        print(f"    🔍 Detecting web technologies...")

        results = {
            'server': '',
            'programming_language': '',
            'framework': '',
            'cms': '',
            'javascript_libraries': [],
            'cookies': {}
        }

        try:
            req = urllib.request.Request(base_url)
            req.add_header('User-Agent', self.user_agent)

            response = urllib.request.urlopen(req, timeout=self.timeout)
            headers = dict(response.headers)
            content = response.read().decode('utf-8', errors='ignore')

            # Server detection
            if 'Server' in headers:
                results['server'] = headers['Server']

            # Programming language detection
            if 'X-Powered-By' in headers:
                powered_by = headers['X-Powered-By'].lower()
                if 'php' in powered_by:
                    results['programming_language'] = 'PHP'
                elif 'asp.net' in powered_by:
                    results['programming_language'] = 'ASP.NET'
                elif 'express' in powered_by:
                    results['programming_language'] = 'Node.js'

            # Framework detection from content
            framework_patterns = {
                r'<meta name="generator" content="WordPress': 'WordPress',
                r'<meta name="generator" content="Drupal': 'Drupal',
                r'<meta name="generator" content="Joomla': 'Joomla',
                r'django': 'Django',
                r'laravel': 'Laravel',
                r'rails': 'Ruby on Rails'
            }

            for pattern, framework in framework_patterns.items():
                if re.search(pattern, content, re.IGNORECASE):
                    results['framework'] = framework
                    break

            # JavaScript library detection
            js_libraries = {
                r'jquery': 'jQuery',
                r'angular': 'Angular',
                r'react': 'React',
                r'vue': 'Vue.js',
                r'bootstrap': 'Bootstrap'
            }

            for pattern, library in js_libraries.items():
                if re.search(pattern, content, re.IGNORECASE):
                    results['javascript_libraries'].append(library)

            # Cookie analysis
            if 'Set-Cookie' in headers:
                results['cookies'] = self._analyze_cookies(headers['Set-Cookie'])

            print(f"      🖥️  Server: {results['server'] or 'Unknown'}")
            print(f"      💻 Language: {results['programming_language'] or 'Unknown'}")
            print(f"      🏗️  Framework: {results['framework'] or 'Unknown'}")

        except Exception as e:
            print(f"      ❌ Error detecting technologies: {e}")

        return results

    def _analyze_cookies(self, cookie_header: str) -> Dict[str, Any]:
        """Analyze cookie security"""
        analysis = {
            'cookies': [],
            'security_issues': []
        }

        cookies = cookie_header.split(',')
        for cookie in cookies:
            cookie_data = {'name': '', 'secure': False, 'httponly': False, 'samesite': ''}

            if '=' in cookie:
                cookie_data['name'] = cookie.split('=')[0].strip()

            if 'Secure' in cookie:
                cookie_data['secure'] = True

            if 'HttpOnly' in cookie:
                cookie_data['httponly'] = True

            if 'SameSite' in cookie:
                samesite_match = re.search(r'SameSite=(\w+)', cookie)
                if samesite_match:
                    cookie_data['samesite'] = samesite_match.group(1)

            analysis['cookies'].append(cookie_data)

            # Check for security issues
            if not cookie_data['secure']:
                analysis['security_issues'].append(f"Cookie '{cookie_data['name']}' not marked as Secure")

            if not cookie_data['httponly']:
                analysis['security_issues'].append(f"Cookie '{cookie_data['name']}' not marked as HttpOnly")

        return analysis

    def _directory_enumeration(self, base_url: str) -> Dict[str, Any]:
        """Enumerate common directories"""
        print(f"    📁 Directory enumeration...")

        common_dirs = [
            'admin', 'administrator', 'login', 'wp-admin', 'phpmyadmin',
            'backup', 'backups', 'config', 'test', 'dev', 'api',
            'uploads', 'images', 'css', 'js', 'includes', 'assets'
        ]

        results = {
            'found_directories': [],
            'status_codes': {}
        }

        for directory in common_dirs:
            url = f"{base_url}/{directory}/"
            try:
                req = urllib.request.Request(url)
                req.add_header('User-Agent', self.user_agent)

                response = urllib.request.urlopen(req, timeout=self.timeout)
                status_code = response.getcode()

                if status_code == 200:
                    results['found_directories'].append(url)
                    print(f"      ✅ Found: /{directory}/")

                results['status_codes'][directory] = status_code

            except urllib.error.HTTPError as e:
                results['status_codes'][directory] = e.code
            except Exception:
                pass

            time.sleep(self.rate_limit_delay)

        print(f"      📊 Found {len(results['found_directories'])} directories")
        return results

    def _discover_and_test_forms(self, base_url: str) -> Dict[str, Any]:
        """Discover and test web forms"""
        print(f"    📋 Form discovery and testing...")

        results = {
            'forms_count': 0,
            'inputs_count': 0,
            'vulnerabilities': []
        }

        try:
            req = urllib.request.Request(base_url)
            req.add_header('User-Agent', self.user_agent)

            response = urllib.request.urlopen(req, timeout=self.timeout)
            content = response.read().decode('utf-8', errors='ignore')

            # Find forms
            form_pattern = r'<form[^>]*>(.*?)</form>'
            forms = re.findall(form_pattern, content, re.DOTALL | re.IGNORECASE)

            results['forms_count'] = len(forms)

            for i, form_content in enumerate(forms):
                print(f"      📝 Testing form {i+1}...")

                # Find inputs
                input_pattern = r'<input[^>]*>'
                inputs = re.findall(input_pattern, form_content, re.IGNORECASE)
                results['inputs_count'] += len(inputs)

                # Test for common vulnerabilities in forms
                form_vulns = self._test_form_vulnerabilities(base_url, form_content, inputs)
                results['vulnerabilities'].extend(form_vulns)

            print(f"      📊 Forms: {results['forms_count']}, Inputs: {results['inputs_count']}")

        except Exception as e:
            print(f"      ❌ Error in form discovery: {e}")

        return results

    def _test_form_vulnerabilities(self, base_url: str, form_content: str, inputs: List[str]) -> List[WebVulnerability]:
        """Test form for vulnerabilities"""
        vulnerabilities = []

        # Check for CSRF protection
        csrf_tokens = ['csrf', 'token', '_token', 'authenticity_token']
        has_csrf = any(token in form_content.lower() for token in csrf_tokens)

        if not has_csrf:
            vulnerabilities.append(WebVulnerability(
                name="Missing CSRF Protection",
                severity="Medium",
                description="Form lacks CSRF protection tokens",
                url=base_url,
                remediation="Add CSRF tokens to all forms"
            ))

        # Check for password fields without proper attributes
        password_inputs = [inp for inp in inputs if 'password' in inp.lower()]
        for pwd_input in password_inputs:
            if 'autocomplete="off"' not in pwd_input:
                vulnerabilities.append(WebVulnerability(
                    name="Password Autocomplete Enabled",
                    severity="Low",
                    description="Password field allows autocomplete",
                    url=base_url,
                    evidence=pwd_input,
                    remediation="Add autocomplete='off' to password fields"
                ))

        return vulnerabilities

    def _test_xss(self, base_url: str) -> List[WebVulnerability]:
        """Test for XSS vulnerabilities"""
        print(f"    🚨 Testing for XSS...")
        vulnerabilities = []

        # Common XSS test parameters
        test_params = ['q', 'search', 'query', 'name', 'user', 'id', 'page']

        for param in test_params:
            for payload in self.xss_payloads[:3]:  # Test first 3 payloads
                test_url = f"{base_url}?{param}={urllib.parse.quote(payload)}"

                try:
                    req = urllib.request.Request(test_url)
                    req.add_header('User-Agent', self.user_agent)

                    response = urllib.request.urlopen(req, timeout=self.timeout)
                    content = response.read().decode('utf-8', errors='ignore')

                    # Check if payload is reflected
                    if payload in content and '<script>' in payload.lower():
                        vulnerabilities.append(WebVulnerability(
                            name="Reflected XSS",
                            severity="High",
                            description=f"XSS vulnerability found in parameter '{param}'",
                            url=test_url,
                            payload=payload,
                            evidence=f"Payload reflected in response",
                            remediation="Sanitize user input and encode output"
                        ))
                        print(f"      🚨 XSS found in parameter: {param}")
                        break  # Found XSS, no need to test more payloads for this param

                except Exception:
                    pass

                time.sleep(self.rate_limit_delay)

        return vulnerabilities

    def _test_sql_injection(self, base_url: str) -> List[WebVulnerability]:
        """Test for SQL injection vulnerabilities"""
        print(f"    💉 Testing for SQL injection...")
        vulnerabilities = []

        # Common SQL injection test parameters
        test_params = ['id', 'user', 'search', 'category', 'page', 'product']

        for param in test_params:
            for payload in self.sqli_payloads[:3]:  # Test first 3 payloads
                test_url = f"{base_url}?{param}={urllib.parse.quote(payload)}"

                try:
                    req = urllib.request.Request(test_url)
                    req.add_header('User-Agent', self.user_agent)

                    response = urllib.request.urlopen(req, timeout=self.timeout)
                    content = response.read().decode('utf-8', errors='ignore')

                    # Check for SQL error indicators
                    sql_errors = [
                        'mysql_fetch', 'ORA-', 'Microsoft JET Database',
                        'ODBC Microsoft Access', 'sqlite3.OperationalError',
                        'PostgreSQL query failed', 'Warning: mysql_'
                    ]

                    for error in sql_errors:
                        if error.lower() in content.lower():
                            vulnerabilities.append(WebVulnerability(
                                name="SQL Injection",
                                severity="Critical",
                                description=f"SQL injection vulnerability found in parameter '{param}'",
                                url=test_url,
                                payload=payload,
                                evidence=f"Database error: {error}",
                                remediation="Use parameterized queries and input validation"
                            ))
                            print(f"      💉 SQL injection found in parameter: {param}")
                            break

                except Exception:
                    pass

                time.sleep(self.rate_limit_delay)

        return vulnerabilities

    def _test_lfi(self, base_url: str) -> List[WebVulnerability]:
        """Test for Local File Inclusion vulnerabilities"""
        print(f"    📄 Testing for LFI...")
        vulnerabilities = []

        # Common LFI test parameters
        test_params = ['file', 'page', 'include', 'template', 'document', 'path']

        for param in test_params:
            for payload in self.lfi_payloads[:2]:  # Test first 2 payloads
                test_url = f"{base_url}?{param}={urllib.parse.quote(payload)}"

                try:
                    req = urllib.request.Request(test_url)
                    req.add_header('User-Agent', self.user_agent)

                    response = urllib.request.urlopen(req, timeout=self.timeout)
                    content = response.read().decode('utf-8', errors='ignore')

                    # Check for LFI indicators
                    lfi_indicators = [
                        'root:x:', '/bin/bash', '/bin/sh',  # Linux passwd file
                        'localhost', '127.0.0.1',  # Windows hosts file
                        '[boot loader]', '[operating systems]'  # Windows boot.ini
                    ]

                    for indicator in lfi_indicators:
                        if indicator in content:
                            vulnerabilities.append(WebVulnerability(
                                name="Local File Inclusion",
                                severity="High",
                                description=f"LFI vulnerability found in parameter '{param}'",
                                url=test_url,
                                payload=payload,
                                evidence=f"File content indicator: {indicator}",
                                remediation="Validate and sanitize file paths, use whitelists"
                            ))
                            print(f"      📄 LFI found in parameter: {param}")
                            break

                except Exception:
                    pass

                time.sleep(self.rate_limit_delay)

        return vulnerabilities

    def _test_open_redirect(self, base_url: str) -> List[WebVulnerability]:
        """Test for open redirect vulnerabilities"""
        print(f"    🔀 Testing for open redirects...")
        vulnerabilities = []

        # Common redirect parameters
        redirect_params = ['redirect', 'url', 'return', 'next', 'goto', 'forward']
        test_domains = ['evil.com', 'attacker.com', 'malicious.org']

        for param in redirect_params:
            for domain in test_domains[:1]:  # Test with one domain
                test_url = f"{base_url}?{param}=http://{domain}"

                try:
                    req = urllib.request.Request(test_url)
                    req.add_header('User-Agent', self.user_agent)

                    # Don't follow redirects, just check headers
                    response = urllib.request.urlopen(req, timeout=self.timeout)

                    # Check if redirect is attempted
                    if response.getcode() in [301, 302, 303, 307, 308]:
                        location = response.headers.get('Location', '')
                        if domain in location:
                            vulnerabilities.append(WebVulnerability(
                                name="Open Redirect",
                                severity="Medium",
                                description=f"Open redirect vulnerability found in parameter '{param}'",
                                url=test_url,
                                payload=f"http://{domain}",
                                evidence=f"Redirects to: {location}",
                                remediation="Validate redirect URLs against whitelist"
                            ))
                            print(f"      🔀 Open redirect found in parameter: {param}")

                except Exception:
                    pass

                time.sleep(self.rate_limit_delay)

        return vulnerabilities

    def _test_command_injection(self, base_url: str) -> List[WebVulnerability]:
        """Test for command injection vulnerabilities"""
        print(f"    ⚡ Testing for command injection...")
        vulnerabilities = []

        # Command injection payloads (safe for testing)
        cmd_payloads = [
            '; echo "VULNERABLE"',
            '| echo "VULNERABLE"',
            '&& echo "VULNERABLE"',
            '`echo "VULNERABLE"`',
            '$(echo "VULNERABLE")'
        ]

        # Common parameters that might be vulnerable
        test_params = ['cmd', 'command', 'exec', 'system', 'shell', 'ping']

        for param in test_params:
            for payload in cmd_payloads[:2]:  # Test first 2 payloads
                test_url = f"{base_url}?{param}={urllib.parse.quote(payload)}"

                try:
                    req = urllib.request.Request(test_url)
                    req.add_header('User-Agent', self.user_agent)

                    response = urllib.request.urlopen(req, timeout=self.timeout)
                    content = response.read().decode('utf-8', errors='ignore')

                    # Check if command was executed
                    if 'VULNERABLE' in content:
                        vulnerabilities.append(WebVulnerability(
                            name="Command Injection",
                            severity="Critical",
                            description=f"Command injection vulnerability found in parameter '{param}'",
                            url=test_url,
                            payload=payload,
                            evidence="Command execution confirmed",
                            remediation="Sanitize input and avoid system calls with user data"
                        ))
                        print(f"      ⚡ Command injection found in parameter: {param}")

                except Exception:
                    pass

                time.sleep(self.rate_limit_delay)

        return vulnerabilities