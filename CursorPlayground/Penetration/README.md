# 🔒 Educational Penetration Testing Framework

A comprehensive, educational penetration testing framework designed for authorized security testing and cybersecurity education.

## ⚠️ LEGAL DISCLAIMER

**FOR EDUCATIONAL PURPOSES ONLY**

This tool is designed for:
- Educational purposes and learning cybersecurity
- Authorized penetration testing with explicit permission
- Testing your own systems and lab environments
- Security research in controlled environments

**UNAUTHORIZED USE IS ILLEGAL**
- Do NOT use this tool on systems you don't own
- Do NOT use this tool without explicit written permission
- Unauthorized access to computer systems is illegal
- User assumes all legal responsibility

## 🎯 Framework Overview

This framework provides a comprehensive penetration testing suite with the following capabilities:

### 🔍 Reconnaissance Module
- DNS enumeration (A, MX, NS, TXT records)
- Subdomain discovery
- WHOIS lookups
- Banner grabbing
- Technology detection

### 🌐 Network Scanning
- TCP port scanning
- UDP port scanning (basic)
- Service detection and fingerprinting
- OS detection (TTL-based and nmap integration)
- Banner analysis

### 🚨 Web Vulnerability Testing
- Cross-Site Scripting (XSS) detection
- SQL Injection testing
- Local File Inclusion (LFI) testing
- Open redirect detection
- Command injection testing
- Security headers analysis
- Form discovery and testing
- Directory enumeration

### 📊 Comprehensive Reporting
- HTML reports with interactive elements
- JSON reports for programmatic analysis
- Plain text reports for documentation
- Executive summaries
- Detailed technical findings
- Remediation recommendations

## 🛡️ Safety Features

### Built-in Safety Mechanisms
- Target validation against authorized IP ranges
- Rate limiting to prevent DoS attacks
- Safe payload validation
- Activity logging for accountability
- Legal consent verification
- Authorized hostname checking

### Educational Focus
- Clear explanations of vulnerabilities found
- Remediation guidance for each finding
- OWASP references and security best practices
- Defensive coding examples
- Security awareness education

## 📋 Requirements

### System Requirements
- Python 3.7 or higher
- Windows, Linux, or macOS
- Standard Python libraries (no external dependencies required)

### Optional Dependencies
For enhanced functionality, you can install:
```bash
pip install python-nmap requests beautifulsoup4 dnspython
```

## 🚀 Quick Start

### 1. Basic Usage
```bash
python main.py
```

### 2. Programmatic Usage
```python
from main import PenTestFramework

framework = PenTestFramework()
framework.run()
```

### 3. Individual Module Usage
```python
from modules.scanner import ScannerModule

scanner = ScannerModule()
results = scanner.port_scan("192.168.1.100", [80, 443, 22])
print(f"Open ports: {results['open_ports']}")
```

## 🏗️ Project Structure

```
penetration-framework/
├── main.py                 # Main framework entry point
├── modules/                # Core modules
│   ├── __init__.py
│   ├── safety.py          # Safety and validation
│   ├── reconnaissance.py  # Information gathering
│   ├── scanner.py         # Network scanning
│   ├── web_testing.py     # Web vulnerability testing
│   └── reporting.py       # Report generation
├── reports/               # Generated reports (auto-created)
├── example_usage.py       # Usage examples
├── requirements.txt       # Dependencies
└── README.md             # This file
```

## 🔧 Module Documentation

### Safety Manager (`modules/safety.py`)
Ensures testing is performed only on authorized systems.

**Key Features:**
- IP address validation
- Hostname verification
- Public IP confirmation process
- Activity logging
- Rate limiting

### Reconnaissance (`modules/reconnaissance.py`)
Performs information gathering on target systems.

**Key Features:**
- DNS enumeration
- Subdomain discovery
- WHOIS lookups
- Banner grabbing
- Technology detection

### Network Scanner (`modules/scanner.py`)
Handles port scanning and service detection.

**Key Features:**
- TCP/UDP port scanning
- Service fingerprinting
- OS detection
- Banner analysis
- Concurrent scanning

### Web Testing (`modules/web_testing.py`)
Tests web applications for security vulnerabilities.

**Key Features:**
- XSS testing
- SQL injection detection
- LFI testing
- Security headers analysis
- Form vulnerability testing

### Reporting (`modules/reporting.py`)
Generates comprehensive security reports.

**Key Features:**
- Multiple output formats (HTML, JSON, TXT)
- Interactive HTML reports
- Executive summaries
- Remediation guidance

## 🧪 Lab Setup Guide

### Recommended Lab Environment

1. **Virtual Machine Setup**
   ```bash
   # Install VirtualBox or VMware
   # Create host-only network: 192.168.56.0/24
   # No internet access for lab VMs
   ```

2. **Vulnerable Applications**
   - **Metasploitable 2**: Classic vulnerable Linux system
   - **DVWA**: Damn Vulnerable Web Application
   - **VulnHub VMs**: Various difficulty levels
   - **OWASP WebGoat**: Web application security training

3. **Safe Network Configuration**
   ```
   Host Computer:    192.168.56.1
   Metasploitable:   192.168.56.100
   DVWA:            192.168.56.101
   Custom Target:    192.168.56.102
   ```

### Example Lab Testing
```bash
# Test against Metasploitable
python main.py
# Enter target: 192.168.56.100
# Confirm authorization: yes

# Or programmatic testing
python example_usage.py
```

## 📚 Educational Use Cases

### 1. Cybersecurity Courses
- Demonstrate vulnerability discovery
- Teach security testing methodologies
- Show defensive countermeasures
- Practice ethical hacking techniques

### 2. Security Training
- Red team exercises
- Blue team defense training
- Incident response preparation
- Security awareness programs

### 3. Professional Development
- CISSP preparation
- CEH certification training
- Security+ exam preparation
- Penetration testing skills

## 🔍 Example Output

```
🔒 Educational Penetration Testing Framework
Target: 192.168.56.100 | Date: 2024-01-15 10:30:00

📊 Executive Summary
Total Vulnerabilities: 12
Critical Risk: 3
High Risk: 4
Open Ports: 8

🔍 Found Vulnerabilities:
🚨 SQL Injection (Critical)
🚨 XSS Vulnerability (High)
⚠️  Missing Security Headers (Medium)
📋 Information Disclosure (Low)

📊 Report generated: reports/pentest_report_192_168_56_100_20240115_103000.html
```

## 🛡️ Security Best Practices

### When Using This Framework

1. **Always get explicit permission** before testing any system
2. **Use isolated lab environments** for practice
3. **Keep detailed logs** of all testing activities
4. **Follow responsible disclosure** for any real vulnerabilities
5. **Respect rate limits** to avoid system disruption

### When Implementing Defenses

1. **Input validation** - Sanitize all user inputs
2. **Output encoding** - Encode data before displaying
3. **Authentication** - Implement strong authentication mechanisms
4. **Authorization** - Use principle of least privilege
5. **Security headers** - Implement comprehensive security headers

## 🤝 Contributing

This is an educational framework. Contributions should focus on:
- Educational value
- Safety improvements
- Documentation enhancements
- Defensive technique examples

## 📄 License

This project is for educational purposes only. Use responsibly and ethically.

## 🆘 Support

For educational support:
- Review the example files
- Check the module documentation
- Practice in safe lab environments
- Study cybersecurity best practices

**Remember: Use this framework responsibly and only for authorized testing!**

---

*"The best defense is understanding the attack"* - Security through education 🎓