# CyberSecurity Monitor

A comprehensive, educational cybersecurity monitoring platform built with Python that demonstrates advanced threat detection techniques, behavioral analytics, and real-time network monitoring.

## 🚀 Features

### Core Security Components

- **Advanced Packet Sniffing** - Multi-threaded packet capture with Scapy
- **Deep Packet Inspection (DPI)** - Protocol dissection, entropy analysis, and payload inspection
- **Intrusion Detection System (IDS)** - Real-time threat detection with customizable rules
- **Behavioral Analytics** - ML-based anomaly detection using isolation forests and statistical analysis
- **Threat Intelligence Integration** - Integration with multiple threat feeds and OSINT sources
- **Centralized Logging** - Advanced log management with parsing, rotation, and search capabilities

### Advanced Analysis Features

- **Statistical Entropy Analysis** - Detect encryption, compression, and obfuscated data
- **Protocol State Validation** - TCP/UDP/HTTP protocol compliance checking
- **Session Reconstruction** - Full application session reassembly
- **JA3/JA3S Fingerprinting** - TLS client/server identification
- **YARA Rule Integration** - Malware signature detection
- **Machine Learning Models** - Unsupervised anomaly detection

### Real-time Dashboard

- **Interactive Web Interface** - Bootstrap-based responsive design
- **Real-time Updates** - WebSocket-powered live data streaming
- **Advanced Visualizations** - Network topology, traffic patterns, threat timelines
- **Alert Management** - Real-time notifications and alert correlation
- **User Authentication** - Secure login with role-based access control

## 🏗️ Architecture

```
CyberSecurity Monitor
├── Core Engine
│   ├── Packet Sniffer (Scapy-based)
│   ├── Deep Packet Inspection
│   ├── Intrusion Detection System
│   ├── Behavioral Analytics (ML)
│   └── Threat Intelligence
├── Data Layer
│   ├── SQLite Database
│   ├── Log Management
│   └── Configuration System
├── Web Interface
│   ├── Flask Application
│   ├── WebSocket Support
│   ├── Authentication
│   └── Real-time Dashboard
└── Analysis Modules
    ├── Entropy Analysis
    ├── Protocol Dissection
    ├── Session Reconstruction
    └── Signature Detection
```

## 📋 Requirements

### System Requirements

- **Operating System**: Windows 10/11, Linux (Ubuntu 18.04+), macOS 10.14+
- **Python**: 3.8 or higher
- **Memory**: Minimum 4GB RAM (8GB+ recommended for ML features)
- **Network**: Administrator/root privileges for packet capture
- **Storage**: 2GB+ free space for logs and database

### Python Dependencies

```bash
pip install -r requirements.txt
```

Key dependencies:
- `scapy>=2.5.0` - Network packet manipulation
- `scikit-learn>=1.3.2` - Machine learning algorithms
- `flask>=2.3.3` - Web framework
- `flask-socketio>=5.3.6` - Real-time communication
- `cryptography>=41.0.7` - Encryption and security
- `numpy>=1.24.4` - Numerical computing
- `pandas>=2.1.4` - Data analysis
- `aiohttp>=3.9.1` - Async HTTP client
- `yara-python>=4.3.1` - Malware detection (optional)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/cybersecurity-monitor.git
cd cybersecurity-monitor
```

### 2. Create Virtual Environment

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure the System

Edit `config/config.ini` to customize settings:

```ini
[NETWORK]
interface = auto
packet_count = 0
timeout = 10
protocols = TCP,UDP,ICMP,ARP

[IDS]
port_scan_threshold = 10
port_scan_window = 60
block_suspicious_ips = false

[WEB]
host = 127.0.0.1
port = 5000
secret_key = your-secret-key-change-this

[THREAT_INTEL]
virustotal_api_key = your-vt-api-key
alienvault_api_key = your-otx-api-key
```

### 5. Initialize Database

```bash
python -c "from src.core.database import DatabaseManager; from src.utils.config_manager import ConfigManager; db = DatabaseManager(ConfigManager()); print('Database initialized')"
```

## 🎯 Quick Start

### Option 1: Run Complete System

```bash
# Run with administrator/root privileges for packet capture
sudo python -m src.core.main

# Or on Windows (run as Administrator)
python -m src.core.main
```

### Option 2: Web Interface Only (Testing)

```bash
python -c "
from src.web.app import create_app
from src.utils.config_manager import ConfigManager

app = create_app(ConfigManager())
app.run(host='127.0.0.1', port=5000, debug=True)
"
```

### 3. Access the Dashboard

Open your browser and navigate to: `http://127.0.0.1:5000`

**Default Credentials:**
- Username: `admin`
- Password: `admin123`

⚠️ **Security Warning**: Change default credentials immediately in production!

## 📊 Dashboard Features

### Main Dashboard
- Real-time security statistics
- Network traffic visualization
- Recent threat alerts
- System health monitoring
- Top source IPs analysis

### Network Monitoring
- Live packet capture statistics
- Protocol distribution charts
- Bandwidth utilization graphs
- Connection state monitoring

### Threat Intelligence
- Active threat alerts
- Threat severity analysis
- Geographic threat mapping
- IOC (Indicators of Compromise) tracking

### Logs Viewer
- Centralized log viewing
- Advanced search and filtering
- Log level categorization
- Export functionality

## 🔧 Configuration

### Network Interface Selection

```ini
[NETWORK]
# Auto-detect interface
interface = auto

# Or specify interface name
interface = eth0        # Linux
interface = WiFi        # Windows
```

### IDS Tuning

```ini
[IDS]
# Port scan detection
port_scan_threshold = 10    # Unique ports within time window
port_scan_window = 60       # Time window in seconds

# IP reputation
suspicious_ip_threshold = 100
block_suspicious_ips = false

# Alert thresholds
alert_threshold = 5
```

### Threat Intelligence APIs

```ini
[THREAT_INTEL]
# VirusTotal API (Free tier: 4 requests/minute)
virustotal_api_key = your_api_key_here

# AlienVault OTX (Free tier: 1000 requests/hour)
alienvault_api_key = your_api_key_here

# Shodan API (Optional)
shodan_api_key = your_api_key_here
```

## 🛡️ Security Features

### Advanced Threat Detection

1. **Behavioral Analysis**
   - Machine learning-based anomaly detection
   - User and Entity Behavior Analytics (UEBA)
   - Statistical baseline learning
   - Temporal pattern analysis

2. **Deep Packet Inspection**
   - Multi-layer protocol analysis
   - Payload entropy calculation
   - Signature-based detection
   - Session reconstruction

3. **Threat Intelligence**
   - Real-time threat feed integration
   - IOC correlation and enrichment
   - Geographic risk assessment
   - Malware family identification

### Detection Capabilities

- **Port Scanning**: SYN, FIN, NULL, XMAS scans
- **Brute Force Attacks**: SSH, RDP, HTTP authentication
- **Malware Communication**: C2 beacons, data exfiltration
- **DNS Attacks**: Tunneling, DGA domains, cache poisoning
- **Web Attacks**: SQL injection, XSS, directory traversal
- **Network Anomalies**: Unusual traffic patterns, protocol violations

## 🔬 Educational Features

### Learning Components

1. **Commented Code**: Extensive documentation explaining security concepts
2. **Visualization**: Network topology and attack pattern visualization
3. **Simulation Mode**: Safe testing environment with sample data
4. **Tutorial Integration**: Step-by-step guides for security analysis
5. **Reporting**: Detailed analysis reports with explanations

### Hands-on Labs

- Packet analysis exercises
- Threat hunting scenarios
- Incident response simulations
- Machine learning model training
- Custom rule development

## 🚨 Ethical Usage Guidelines

### Educational Purpose

This tool is designed for **educational and defensive security purposes only**:

✅ **Authorized Uses:**
- Learning cybersecurity concepts
- Monitoring your own networks
- Educational demonstrations
- Security research with proper authorization
- Defensive security measures

❌ **Prohibited Uses:**
- Unauthorized network monitoring
- Malicious attacks or exploitation
- Violation of privacy laws
- Circumventing security measures
- Any illegal activities

### Legal Compliance

- Ensure you have proper authorization before monitoring any network
- Comply with local privacy and cybersecurity laws
- Respect terms of service for external APIs and threat feeds
- Only use on networks you own or have explicit permission to monitor

## 🛠️ Development

### Project Structure

```
cybersecurity-monitor/
├── src/
│   ├── core/                 # Core security modules
│   │   ├── main.py          # Application entry point
│   │   ├── packet_sniffer.py
│   │   ├── ids.py
│   │   ├── behavioral_analytics.py
│   │   ├── deep_packet_inspection.py
│   │   ├── threat_intelligence.py
│   │   ├── logger.py
│   │   └── database.py
│   ├── web/                  # Web interface
│   │   └── app.py
│   └── utils/               # Utilities
│       └── config_manager.py
├── templates/               # HTML templates
├── static/                  # CSS/JS/Images
├── config/                  # Configuration files
├── logs/                    # Log files
├── data/                    # Database and data files
└── tests/                   # Unit tests
```

### Adding Custom Detection Rules

```python
# Example: Custom IDS rule
from src.core.ids import SecurityRule

custom_rule = SecurityRule(
    name="Custom Malware Detection",
    rule_type="signature",
    condition={
        'payload_contains': b'malicious_signature',
        'port': 443
    },
    action="alert"
)

ids.add_security_rule(custom_rule)
```

### Extending Threat Intelligence

```python
# Example: Custom threat feed
from src.core.threat_intelligence import ThreatIndicator

custom_indicator = ThreatIndicator(
    ioc_type='ip',
    value='192.168.1.100',
    threat_type='custom_malware',
    confidence=0.8,
    severity='high',
    source='custom_feed',
    tags=['malware', 'custom']
)

threat_engine.add_custom_indicator(custom_indicator)
```

## 📈 Performance Tuning

### Optimal Performance Settings

```ini
[NETWORK]
# Limit packet capture for performance
packet_count = 1000000     # Capture limit (0 = unlimited)
timeout = 30              # Capture timeout

[DATABASE]
# Database optimization
max_records = 1000000     # Maximum records to keep
backup_interval = 24      # Backup interval (hours)

[LOGGING]
# Log management
max_log_size = 100MB      # Maximum log file size
backup_count = 5          # Number of backup files
```

### Resource Usage

- **CPU**: 2-4 cores recommended for ML analysis
- **Memory**: 4-8GB for large packet volumes
- **Disk I/O**: SSD recommended for database operations
- **Network**: Minimal impact on monitored network

## 🧪 Testing

### Unit Tests

```bash
# Run all tests
python -m pytest tests/

# Run specific test module
python -m pytest tests/test_packet_sniffer.py

# Run with coverage
python -m pytest --cov=src tests/
```

### Integration Tests

```bash
# Test database operations
python tests/integration/test_database.py

# Test web interface
python tests/integration/test_web_app.py
```

### Performance Tests

```bash
# Packet processing benchmark
python tests/performance/test_packet_throughput.py

# ML model performance
python tests/performance/test_ml_models.py
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow PEP 8 style guidelines
- Add unit tests for new features
- Update documentation for changes
- Ensure security best practices
- Test on multiple platforms

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This software is provided for educational and research purposes only. Users are responsible for ensuring compliance with applicable laws and regulations. The authors are not responsible for any misuse or damage caused by this software.

## 🔗 Resources

### Learning Materials
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [MITRE ATT&CK Framework](https://attack.mitre.org/)
- [Scapy Documentation](https://scapy.readthedocs.io/)
- [Cybersecurity Education Hub](https://cybersecurity.com/)

### Threat Intelligence Sources
- [VirusTotal](https://www.virustotal.com/)
- [AlienVault OTX](https://otx.alienvault.com/)
- [MISP Threat Sharing](https://www.misp-project.org/)
- [Abuse.ch](https://abuse.ch/)

### Security Tools
- [Wireshark](https://www.wireshark.org/)
- [Suricata IDS](https://suricata.io/)
- [Security Onion](https://securityonionsolutions.com/)
- [YARA Rules](https://yara.readthedocs.io/)

## 📞 Support

For questions, issues, or contributions:

- 📧 Email: security@yourorganization.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/cybersecurity-monitor/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/cybersecurity-monitor/discussions)
- 📖 Wiki: [Project Wiki](https://github.com/yourusername/cybersecurity-monitor/wiki)

---

**Built with ❤️ for cybersecurity education and awareness**