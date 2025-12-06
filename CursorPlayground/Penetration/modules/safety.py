"""
Safety Manager Module
Ensures testing is only performed on authorized systems
"""

import ipaddress
import re
import socket
from typing import List, Set

class SafetyManager:
    """Manages safety checks and authorization validation"""

    def __init__(self):
        # Define authorized IP ranges for testing (typically lab environments)
        self.authorized_ranges = [
            "192.168.0.0/16",    # Private network range
            "10.0.0.0/8",        # Private network range
            "172.16.0.0/12",     # Private network range
            "127.0.0.0/8",       # Loopback
        ]

        # Hostnames that are explicitly allowed for testing
        self.authorized_hostnames = {
            "localhost",
            "metasploitable",
            "dvwa",
            "hackthebox",
            "tryhackme",
            "vulnhub"
        }

        # Forbidden targets (public services, cloud providers, etc.)
        self.forbidden_ranges = [
            "8.8.8.8/32",        # Google DNS
            "1.1.1.1/32",        # Cloudflare DNS
            "208.67.222.222/32", # OpenDNS
        ]

        self.forbidden_domains = {
            "google.com", "facebook.com", "amazon.com", "microsoft.com",
            "apple.com", "github.com", "stackoverflow.com", "reddit.com"
        }

    def validate_target(self, target: str) -> bool:
        """
        Validate if a target is authorized for testing

        Args:
            target: IP address or hostname to validate

        Returns:
            bool: True if target is authorized, False otherwise
        """
        target = target.strip().lower()

        # Check if it's an IP address
        try:
            ip = ipaddress.ip_address(target)
            return self._validate_ip(ip)
        except ValueError:
            # It's a hostname
            return self._validate_hostname(target)

    def _validate_ip(self, ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
        """Validate IP address"""
        # Check if IP is in forbidden ranges
        for forbidden_range in self.forbidden_ranges:
            if ip in ipaddress.ip_network(forbidden_range):
                print(f"❌ IP {ip} is in forbidden range: {forbidden_range}")
                return False

        # Check if IP is in authorized ranges
        for auth_range in self.authorized_ranges:
            if ip in ipaddress.ip_network(auth_range):
                print(f"✅ IP {ip} is in authorized range: {auth_range}")
                return True

        # Public IPs require explicit confirmation
        if not ip.is_private:
            print(f"⚠️  {ip} is a public IP address.")
            confirm = input("Are you authorized to test this PUBLIC system? (type 'YES' to confirm): ")
            if confirm != "YES":
                print("❌ Public IP testing cancelled.")
                return False

            # Additional verification for public IPs
            auth_code = input("Enter authorization reference/code: ").strip()
            if len(auth_code) < 8:
                print("❌ Invalid authorization code.")
                return False

            print(f"✅ Public IP authorized with code: {auth_code[:4]}***")
            return True

        return True

    def _validate_hostname(self, hostname: str) -> bool:
        """Validate hostname"""
        # Remove protocol if present
        hostname = re.sub(r'^https?://', '', hostname)
        hostname = hostname.split('/')[0]  # Remove path
        hostname = hostname.split(':')[0]  # Remove port

        # Check forbidden domains
        for forbidden in self.forbidden_domains:
            if forbidden in hostname:
                print(f"❌ Hostname {hostname} contains forbidden domain: {forbidden}")
                return False

        # Check authorized hostnames
        for auth_host in self.authorized_hostnames:
            if auth_host in hostname:
                print(f"✅ Hostname {hostname} is authorized")
                return True

        # Try to resolve hostname to IP
        try:
            resolved_ip = socket.gethostbyname(hostname)
            print(f"ℹ️  Hostname {hostname} resolves to {resolved_ip}")
            return self._validate_ip(ipaddress.ip_address(resolved_ip))
        except socket.gaierror:
            print(f"❌ Cannot resolve hostname: {hostname}")
            return False

    def log_activity(self, target: str, action: str, result: str):
        """Log testing activity for accountability"""
        import datetime

        timestamp = datetime.datetime.now().isoformat()
        log_entry = f"[{timestamp}] Target: {target} | Action: {action} | Result: {result}"

        try:
            with open("pentest_activity.log", "a") as log_file:
                log_file.write(log_entry + "\n")
        except Exception as e:
            print(f"⚠️  Warning: Could not write to log file: {e}")

    def rate_limit_check(self, target: str, max_requests_per_minute: int = 60) -> bool:
        """
        Simple rate limiting to prevent accidental DoS

        Args:
            target: Target being tested
            max_requests_per_minute: Maximum requests per minute

        Returns:
            bool: True if within rate limit, False otherwise
        """
        # This is a simplified implementation
        # In production, you'd want to use a proper rate limiting library
        import time

        current_time = time.time()

        # For demonstration purposes, we'll allow the request
        # but log a warning if too many requests are being made
        if hasattr(self, '_last_request_time'):
            time_diff = current_time - self._last_request_time
            if time_diff < 1:  # Less than 1 second between requests
                print("⚠️  Warning: High request rate detected. Consider slowing down to avoid DoS.")

        self._last_request_time = current_time
        return True

    def is_safe_payload(self, payload: str) -> bool:
        """
        Check if a payload is safe for educational testing

        Args:
            payload: The payload to validate

        Returns:
            bool: True if payload is safe, False otherwise
        """
        dangerous_patterns = [
            r'rm\s+-rf',           # Dangerous file deletion
            r'format\s+c:',        # Windows format command
            r':\(\)\{\s*:\|:&\s*\}', # Fork bomb
            r'wget.*\|.*sh',       # Download and execute
            r'curl.*\|.*bash',     # Download and execute
        ]

        payload_lower = payload.lower()

        for pattern in dangerous_patterns:
            if re.search(pattern, payload_lower):
                print(f"❌ Dangerous payload detected: {pattern}")
                return False

        return True