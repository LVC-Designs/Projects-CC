"""
Reporting Module
Generates comprehensive penetration testing reports
"""

import json
import datetime
import os
from typing import Dict, List, Any
import html

class ReportingModule:
    """Handles report generation and output"""

    def __init__(self):
        self.report_directory = "reports"
        self.ensure_report_directory()

    def ensure_report_directory(self):
        """Create reports directory if it doesn't exist"""
        if not os.path.exists(self.report_directory):
            os.makedirs(self.report_directory)

    def generate_report(self, target: str, results: Dict[str, Any]) -> str:
        """
        Generate comprehensive penetration testing report

        Args:
            target: Target system that was tested
            results: Dictionary containing all test results

        Returns:
            str: Path to generated report file
        """
        try:
            # Validate inputs
            if not target:
                raise ValueError("Target cannot be empty")

            if not isinstance(results, dict):
                raise TypeError("Results must be a dictionary")

            timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            safe_target = target.replace('.', '_').replace(':', '_').replace('/', '_')
            report_filename = f"pentest_report_{safe_target}_{timestamp}"

            # Initialize report file paths
            html_file = None
            json_file = None
            txt_file = None

            # Generate multiple report formats with individual error handling
            try:
                html_file = self._generate_html_report(target, results, report_filename)
                print(f"[+] HTML report generated: {html_file}")
            except Exception as e:
                print(f"[-] Failed to generate HTML report: {e}")

            try:
                json_file = self._generate_json_report(target, results, report_filename)
                print(f"[+] JSON report generated: {json_file}")
            except Exception as e:
                print(f"[-] Failed to generate JSON report: {e}")

            try:
                txt_file = self._generate_text_report(target, results, report_filename)
                print(f"[+] TXT report generated: {txt_file}")
            except Exception as e:
                print(f"[-] Failed to generate TXT report: {e}")

            # Determine which report to return as primary
            primary_report = html_file or json_file or txt_file

            if not primary_report:
                raise RuntimeError("Failed to generate any report format")

            print(f"[+] Primary report: {primary_report}")
            return primary_report

        except Exception as e:
            print(f"[-] Critical error in report generation: {e}")
            # Create a minimal error report
            error_filename = f"error_report_{timestamp}.txt"
            error_file = os.path.join(self.report_directory, error_filename)

            try:
                with open(error_file, 'w', encoding='utf-8') as f:
                    f.write(f"ERROR: Failed to generate penetration test report\n")
                    f.write(f"Target: {target}\n")
                    f.write(f"Timestamp: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
                    f.write(f"Error: {str(e)}\n")
                    f.write(f"Results keys: {list(results.keys()) if isinstance(results, dict) else 'Invalid results format'}\n")

                print(f"[!] Error report created: {error_file}")
                return error_file
            except Exception as error_e:
                print(f"[-] Failed to create error report: {error_e}")
                raise RuntimeError(f"Complete report generation failure: {e}")

    def _generate_html_report(self, target: str, results: Dict[str, Any], filename: str) -> str:
        """Generate HTML report with error handling"""
        try:
            html_file = os.path.join(self.report_directory, f"{filename}.html")

            # Ensure results is properly structured
            safe_results = self._sanitize_results(results)

            html_content = self._build_html_report(target, safe_results)

            with open(html_file, 'w', encoding='utf-8') as f:
                f.write(html_content)

            return html_file

        except Exception as e:
            raise RuntimeError(f"HTML report generation failed: {e}")

    def _sanitize_results(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Sanitize results dictionary to ensure safe access"""
        safe_results = {}

        # Ensure all expected keys exist with safe defaults
        safe_results['dns'] = results.get('dns', {})
        safe_results['whois'] = results.get('whois', {})
        safe_results['subdomains'] = results.get('subdomains', {})
        safe_results['ports'] = results.get('ports', {'open_ports': []})
        safe_results['services'] = results.get('services', {'services': {}})
        safe_results['web_vulns'] = results.get('web_vulns', {'vulnerabilities': []})

        # Ensure nested dictionaries exist
        if 'open_ports' not in safe_results['ports']:
            safe_results['ports']['open_ports'] = []

        if 'services' not in safe_results['services']:
            safe_results['services']['services'] = {}

        if 'vulnerabilities' not in safe_results['web_vulns']:
            safe_results['web_vulns']['vulnerabilities'] = []

        return safe_results

    def _build_html_report(self, target: str, results: Dict[str, Any]) -> str:
        """Build HTML report content"""
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Calculate summary statistics
        total_vulns = len(results.get('web_vulns', {}).get('vulnerabilities', []))
        critical_vulns = len([v for v in results.get('web_vulns', {}).get('vulnerabilities', [])
                            if hasattr(v, 'severity') and v.severity == 'Critical'])
        high_vulns = len([v for v in results.get('web_vulns', {}).get('vulnerabilities', [])
                        if hasattr(v, 'severity') and v.severity == 'High'])
        medium_vulns = len([v for v in results.get('web_vulns', {}).get('vulnerabilities', [])
                          if hasattr(v, 'severity') and v.severity == 'Medium'])
        low_vulns = len([v for v in results.get('web_vulns', {}).get('vulnerabilities', [])
                       if hasattr(v, 'severity') and v.severity == 'Low'])

        open_ports = results.get('ports', {}).get('open_ports', [])
        services = results.get('services', {}).get('services', {})

        html_content = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Penetration Test Report - {html.escape(target)}</title>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }}
        .header {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 20px;
            text-align: center;
        }}
        .header h1 {{
            margin: 0;
            font-size: 2.5em;
        }}
        .header p {{
            margin: 10px 0 0 0;
            opacity: 0.9;
        }}
        .section {{
            background: white;
            margin: 20px 0;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }}
        .section h2 {{
            color: #4a5568;
            border-bottom: 3px solid #667eea;
            padding-bottom: 10px;
            margin-top: 0;
        }}
        .summary-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }}
        .summary-card {{
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            border-left: 4px solid #667eea;
        }}
        .summary-card h3 {{
            margin: 0 0 10px 0;
            color: #4a5568;
        }}
        .summary-card .number {{
            font-size: 2em;
            font-weight: bold;
            color: #667eea;
        }}
        .vulnerability {{
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin: 15px 0;
            overflow: hidden;
        }}
        .vuln-header {{
            padding: 15px;
            font-weight: bold;
            cursor: pointer;
        }}
        .vuln-critical {{ background-color: #fed7d7; border-left: 4px solid #e53e3e; }}
        .vuln-high {{ background-color: #feebc8; border-left: 4px solid #dd6b20; }}
        .vuln-medium {{ background-color: #fefcbf; border-left: 4px solid #d69e2e; }}
        .vuln-low {{ background-color: #c6f6d5; border-left: 4px solid #38a169; }}
        .vuln-details {{
            padding: 15px;
            background-color: #f7fafc;
            border-top: 1px solid #e2e8f0;
        }}
        .vuln-details h4 {{
            margin: 0 0 10px 0;
            color: #4a5568;
        }}
        .vuln-details p {{
            margin: 5px 0;
        }}
        .code {{
            background-color: #2d3748;
            color: #e2e8f0;
            padding: 10px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            overflow-x: auto;
        }}
        .port-list {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
            gap: 10px;
            margin: 15px 0;
        }}
        .port-item {{
            background: #edf2f7;
            padding: 10px;
            border-radius: 6px;
            text-align: center;
            border-left: 3px solid #4299e1;
        }}
        .recommendations {{
            background: linear-gradient(135deg, #4299e1 0%, #667eea 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }}
        .recommendations h3 {{
            margin-top: 0;
            color: white;
        }}
        .recommendations ul {{
            margin: 0;
            padding-left: 20px;
        }}
        .footer {{
            text-align: center;
            margin-top: 40px;
            padding: 20px;
            color: #718096;
            border-top: 1px solid #e2e8f0;
        }}
        table {{
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }}
        th, td {{
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
        }}
        th {{
            background-color: #f7fafc;
            font-weight: bold;
            color: #4a5568;
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>🔒 Penetration Test Report</h1>
        <p>Target: {html.escape(target)} | Date: {timestamp}</p>
        <p>Educational Security Assessment Framework</p>
    </div>

    <div class="section">
        <h2>📊 Executive Summary</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <h3>Total Vulnerabilities</h3>
                <div class="number">{total_vulns}</div>
            </div>
            <div class="summary-card">
                <h3>Critical Risk</h3>
                <div class="number" style="color: #e53e3e;">{critical_vulns}</div>
            </div>
            <div class="summary-card">
                <h3>High Risk</h3>
                <div class="number" style="color: #dd6b20;">{high_vulns}</div>
            </div>
            <div class="summary-card">
                <h3>Open Ports</h3>
                <div class="number">{len(open_ports)}</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>🔍 Reconnaissance Results</h2>
        {self._build_recon_section(results.get('dns', {}), results.get('whois', {}), results.get('subdomains', {}))}
    </div>

    <div class="section">
        <h2>🌐 Network Scan Results</h2>
        {self._build_network_section(results.get('ports', {}), results.get('services', {}))}
    </div>

    <div class="section">
        <h2>🚨 Web Vulnerability Assessment</h2>
        {self._build_vuln_section(results.get('web_vulns', {}))}
    </div>

    <div class="section">
        <h2>💡 Recommendations</h2>
        {self._build_recommendations_section(results)}
    </div>

    <div class="footer">
        <p>Report generated by Educational Penetration Testing Framework</p>
        <p>For authorized security testing purposes only</p>
        <p>Generated on {timestamp}</p>
    </div>
</body>
</html>
"""
        return html_content

    def _build_recon_section(self, dns_results: Dict, whois_results: Dict, subdomain_results: Dict) -> str:
        """Build reconnaissance section of HTML report"""
        section_html = "<h3>🔍 DNS Information</h3>"

        if dns_results.get('a_records'):
            section_html += f"<p><strong>A Records:</strong> {', '.join(dns_results['a_records'])}</p>"

        if dns_results.get('mx_records'):
            section_html += f"<p><strong>MX Records:</strong> {', '.join(dns_results['mx_records'])}</p>"

        if dns_results.get('ns_records'):
            section_html += f"<p><strong>NS Records:</strong> {', '.join(dns_results['ns_records'])}</p>"

        if subdomain_results.get('discovered_subdomains'):
            section_html += "<h3>🌐 Discovered Subdomains</h3>"
            section_html += "<ul>"
            for subdomain in subdomain_results['discovered_subdomains']:
                section_html += f"<li>{html.escape(subdomain)}</li>"
            section_html += "</ul>"

        if whois_results.get('registrar'):
            section_html += "<h3>📋 WHOIS Information</h3>"
            section_html += f"<p><strong>Registrar:</strong> {html.escape(whois_results['registrar'])}</p>"
            if whois_results.get('creation_date'):
                section_html += f"<p><strong>Created:</strong> {html.escape(whois_results['creation_date'])}</p>"
            if whois_results.get('expiration_date'):
                section_html += f"<p><strong>Expires:</strong> {html.escape(whois_results['expiration_date'])}</p>"

        return section_html

    def _build_network_section(self, port_results: Dict, service_results: Dict) -> str:
        """Build network scan section of HTML report"""
        section_html = ""

        if port_results.get('open_ports'):
            section_html += "<h3>🔓 Open Ports</h3>"
            section_html += '<div class="port-list">'
            for port in port_results['open_ports']:
                service_info = service_results.get('services', {}).get(port, {})
                service_name = service_info.get('service', 'unknown')
                section_html += f'''
                <div class="port-item">
                    <strong>{port}/tcp</strong><br>
                    <small>{service_name}</small>
                </div>
                '''
            section_html += '</div>'

            # Service details table
            if service_results.get('services'):
                section_html += "<h3>🔧 Service Details</h3>"
                section_html += """
                <table>
                    <tr>
                        <th>Port</th>
                        <th>Service</th>
                        <th>Version</th>
                        <th>Banner</th>
                    </tr>
                """
                for port, service_info in service_results['services'].items():
                    section_html += f"""
                    <tr>
                        <td>{port}/tcp</td>
                        <td>{html.escape(service_info.get('service', 'Unknown'))}</td>
                        <td>{html.escape(service_info.get('version', 'N/A'))}</td>
                        <td><code>{html.escape(service_info.get('banner', 'N/A')[:50])}...</code></td>
                    </tr>
                    """
                section_html += "</table>"

        return section_html

    def _build_vuln_section(self, web_results: Dict) -> str:
        """Build vulnerability section of HTML report"""
        section_html = ""
        vulnerabilities = web_results.get('vulnerabilities', [])

        if not vulnerabilities:
            section_html += "<p>[+] No web vulnerabilities detected.</p>"
            return section_html

        # Group vulnerabilities by severity
        severity_groups = {
            'Critical': [],
            'High': [],
            'Medium': [],
            'Low': []
        }

        for vuln in vulnerabilities:
            severity = getattr(vuln, 'severity', 'Unknown')
            if severity in severity_groups:
                severity_groups[severity].append(vuln)

        # Build vulnerability listings
        for severity, vulns in severity_groups.items():
            if not vulns:
                continue

            section_html += f"<h3>🚨 {severity} Severity Vulnerabilities ({len(vulns)})</h3>"

            for i, vuln in enumerate(vulns):
                severity_class = f"vuln-{severity.lower()}"
                section_html += f'''
                <div class="vulnerability {severity_class}">
                    <div class="vuln-header" onclick="toggleDetails('vuln_{severity}_{i}')">
                        🔍 {html.escape(getattr(vuln, 'name', 'Unknown Vulnerability'))}
                    </div>
                    <div class="vuln-details" id="vuln_{severity}_{i}">
                        <h4>📝 Description</h4>
                        <p>{html.escape(getattr(vuln, 'description', 'No description available'))}</p>

                        <h4>🎯 Affected URL</h4>
                        <div class="code">{html.escape(getattr(vuln, 'url', 'N/A'))}</div>

                        {f'<h4>💉 Payload</h4><div class="code">{html.escape(getattr(vuln, "payload", ""))}</div>' if getattr(vuln, 'payload', '') else ''}

                        {f'<h4>🔍 Evidence</h4><p>{html.escape(getattr(vuln, "evidence", ""))}</p>' if getattr(vuln, 'evidence', '') else ''}

                        <h4>🛡️ Remediation</h4>
                        <p>{html.escape(getattr(vuln, 'remediation', 'Consult security best practices'))}</p>
                    </div>
                </div>
                '''

        # Add JavaScript for toggle functionality
        section_html += """
        <script>
        function toggleDetails(elementId) {
            const element = document.getElementById(elementId);
            if (element.style.display === 'none') {
                element.style.display = 'block';
            } else {
                element.style.display = 'none';
            }
        }

        // Initially hide all details
        document.addEventListener('DOMContentLoaded', function() {
            const details = document.querySelectorAll('.vuln-details');
            details.forEach(detail => detail.style.display = 'none');
        });
        </script>
        """

        return section_html

    def _build_recommendations_section(self, results: Dict[str, Any]) -> str:
        """Build recommendations section"""
        recommendations = []

        # Network security recommendations
        open_ports = results.get('ports', {}).get('open_ports', [])
        if len(open_ports) > 10:
            recommendations.append("Consider closing unnecessary open ports to reduce attack surface")

        if 23 in open_ports:  # Telnet
            recommendations.append("Replace Telnet with SSH for secure remote access")

        if 21 in open_ports:  # FTP
            recommendations.append("Consider using SFTP or FTPS instead of plain FTP")

        # Web security recommendations
        vulnerabilities = results.get('web_vulns', {}).get('vulnerabilities', [])
        if vulnerabilities:
            recommendations.append("Implement a Web Application Firewall (WAF)")
            recommendations.append("Conduct regular security code reviews")
            recommendations.append("Implement proper input validation and output encoding")

        # Security headers recommendations
        web_vulns = results.get('web_vulns', {})
        for url, headers_info in web_vulns.get('security_headers', {}).items():
            if headers_info.get('security_score', 0) < 70:
                recommendations.append(f"Implement missing security headers for {url}")

        # Default recommendations
        if not recommendations:
            recommendations = [
                "Maintain regular security updates and patches",
                "Implement strong password policies",
                "Enable logging and monitoring",
                "Conduct regular security assessments",
                "Implement network segmentation where appropriate"
            ]

        section_html = '<div class="recommendations">'
        section_html += '<h3>📋 Security Recommendations</h3>'
        section_html += '<ul>'
        for rec in recommendations:
            section_html += f'<li>{html.escape(rec)}</li>'
        section_html += '</ul>'
        section_html += '</div>'

        return section_html

    def _generate_json_report(self, target: str, results: Dict[str, Any], filename: str) -> str:
        """Generate JSON report"""
        json_file = os.path.join(self.report_directory, f"{filename}.json")

        # Convert WebVulnerability objects to dictionaries for JSON serialization
        json_results = self._prepare_results_for_json(results)

        report_data = {
            'target': target,
            'timestamp': datetime.datetime.now().isoformat(),
            'framework': 'Educational Penetration Testing Framework',
            'results': json_results,
            'summary': {
                'total_vulnerabilities': len(results.get('web_vulns', {}).get('vulnerabilities', [])),
                'open_ports': len(results.get('ports', {}).get('open_ports', [])),
                'discovered_subdomains': len(results.get('subdomains', {}).get('discovered_subdomains', [])),
                'scan_duration': results.get('ports', {}).get('scan_duration', 0)
            }
        }

        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, indent=2, ensure_ascii=False)

        return json_file

    def _prepare_results_for_json(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Prepare results for JSON serialization"""
        json_results = {}

        for key, value in results.items():
            if key == 'web_vulns' and 'vulnerabilities' in value:
                # Convert WebVulnerability objects to dictionaries
                json_vulns = []
                for vuln in value['vulnerabilities']:
                    json_vulns.append({
                        'name': getattr(vuln, 'name', ''),
                        'severity': getattr(vuln, 'severity', ''),
                        'description': getattr(vuln, 'description', ''),
                        'url': getattr(vuln, 'url', ''),
                        'payload': getattr(vuln, 'payload', ''),
                        'evidence': getattr(vuln, 'evidence', ''),
                        'remediation': getattr(vuln, 'remediation', '')
                    })
                json_results[key] = {**value, 'vulnerabilities': json_vulns}
            else:
                json_results[key] = value

        return json_results

    def _generate_text_report(self, target: str, results: Dict[str, Any], filename: str) -> str:
        """Generate plain text report"""
        txt_file = os.path.join(self.report_directory, f"{filename}.txt")

        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        content = f"""
================================================================================
                    PENETRATION TEST REPORT
================================================================================

Target:     {target}
Date:       {timestamp}
Framework:  Educational Penetration Testing Framework

================================================================================
                    EXECUTIVE SUMMARY
================================================================================

Total Vulnerabilities: {len(results.get('web_vulns', {}).get('vulnerabilities', []))}
Open Ports:            {len(results.get('ports', {}).get('open_ports', []))}
Discovered Subdomains: {len(results.get('subdomains', {}).get('discovered_subdomains', []))}

================================================================================
                    RECONNAISSANCE RESULTS
================================================================================

DNS Information:
"""

        # Add DNS information
        dns_results = results.get('dns', {})
        if dns_results.get('a_records'):
            content += f"  A Records: {', '.join(dns_results['a_records'])}\n"
        if dns_results.get('mx_records'):
            content += f"  MX Records: {', '.join(dns_results['mx_records'])}\n"
        if dns_results.get('ns_records'):
            content += f"  NS Records: {', '.join(dns_results['ns_records'])}\n"

        # Add subdomain information
        subdomain_results = results.get('subdomains', {})
        if subdomain_results.get('discovered_subdomains'):
            content += "\nDiscovered Subdomains:\n"
            for subdomain in subdomain_results['discovered_subdomains']:
                content += f"  - {subdomain}\n"

        # Add port scan results
        content += "\n" + "="*80 + "\n"
        content += "                    NETWORK SCAN RESULTS\n"
        content += "="*80 + "\n\n"

        port_results = results.get('ports', {})
        if port_results.get('open_ports'):
            content += "Open Ports:\n"
            for port in port_results['open_ports']:
                service_info = results.get('services', {}).get('services', {}).get(port, {})
                service_name = service_info.get('service', 'unknown')
                content += f"  {port}/tcp - {service_name}\n"

        # Add vulnerability results
        content += "\n" + "="*80 + "\n"
        content += "                    VULNERABILITY ASSESSMENT\n"
        content += "="*80 + "\n\n"

        vulnerabilities = results.get('web_vulns', {}).get('vulnerabilities', [])
        if vulnerabilities:
            for vuln in vulnerabilities:
                content += f"Vulnerability: {getattr(vuln, 'name', 'Unknown')}\n"
                content += f"Severity:      {getattr(vuln, 'severity', 'Unknown')}\n"
                content += f"Description:   {getattr(vuln, 'description', 'No description')}\n"
                content += f"URL:           {getattr(vuln, 'url', 'N/A')}\n"
                if getattr(vuln, 'payload', ''):
                    content += f"Payload:       {getattr(vuln, 'payload', '')}\n"
                content += f"Remediation:   {getattr(vuln, 'remediation', 'Consult security best practices')}\n"
                content += "-" * 80 + "\n"
        else:
            content += "No vulnerabilities detected.\n"

        # Add recommendations
        content += "\n" + "="*80 + "\n"
        content += "                    RECOMMENDATIONS\n"
        content += "="*80 + "\n\n"

        recommendations = [
            "Implement regular security updates and patches",
            "Use strong authentication mechanisms",
            "Enable comprehensive logging and monitoring",
            "Conduct regular security assessments",
            "Implement defense-in-depth security strategy"
        ]

        for i, rec in enumerate(recommendations, 1):
            content += f"{i}. {rec}\n"

        content += "\n" + "="*80 + "\n"
        content += "Report generated by Educational Penetration Testing Framework\n"
        content += "For authorized security testing purposes only\n"
        content += f"Generated on {timestamp}\n"
        content += "="*80 + "\n"

        with open(txt_file, 'w', encoding='utf-8') as f:
            f.write(content)

        return txt_file