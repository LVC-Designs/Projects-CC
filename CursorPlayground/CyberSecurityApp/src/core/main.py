"""
Main Cybersecurity Monitoring Application
Coordinates all system components and provides the main entry point.
Advanced threat detection platform with real-time monitoring and ML-based analytics.
"""

import asyncio
import threading
import signal
import sys
import time
import logging
from typing import Dict, Any, Optional
from datetime import datetime
from pathlib import Path

from ..utils.config_manager import ConfigManager
from ..core.database import DatabaseManager
from ..core.logger import SecurityLogManager
from ..core.packet_sniffer import PacketSniffer
from ..core.ids import IntrusionDetectionSystem
from ..core.behavioral_analytics import BehavioralAnalyticsEngine
from ..core.deep_packet_inspection import DeepPacketInspectionEngine
from ..core.threat_intelligence import ThreatIntelligenceEngine
from ..web.app import create_app, broadcast_alert, broadcast_stats_update


class CyberSecurityMonitor:
    """
    Main cybersecurity monitoring system that coordinates all components.
    """

    def __init__(self, config_path: str = "config/config.ini"):
        """Initialize the cybersecurity monitoring system."""
        self.config_manager = ConfigManager(config_path)
        self.logger = self._setup_logging()

        # Core components
        self.db_manager = None
        self.log_manager = None
        self.packet_sniffer = None
        self.ids = None
        self.behavioral_analytics = None
        self.dpi_engine = None
        self.threat_intelligence = None
        self.web_app = None

        # State
        self.is_running = False
        self.start_time = None
        self.stats_thread = None
        self.ai_thread = None
        self.watchdog_thread = None

        # Performance metrics
        self.performance_metrics = {
            'packets_processed': 0,
            'alerts_generated': 0,
            'threats_detected': 0,
            'false_positives': 0,
            'uptime_seconds': 0
        }

        self.logger.info("CyberSecurity Monitor initialized")

    def _setup_logging(self) -> logging.Logger:
        """Setup application logging."""
        logging.basicConfig(
            level=getattr(logging, self.config_manager.get('LOGGING', 'log_level', 'INFO')),
            format=self.config_manager.get('LOGGING', 'log_format',
                                         '%(asctime)s - %(name)s - %(levelname)s - %(message)s'),
            handlers=[
                logging.StreamHandler(sys.stdout),
                logging.FileHandler('logs/application.log')
            ]
        )
        return logging.getLogger(__name__)

    async def initialize_components(self):
        """Initialize all system components."""
        self.logger.info("Initializing system components...")

        try:
            # Database manager
            self.db_manager = DatabaseManager(self.config_manager)
            self.logger.info("Database manager initialized")

            # Security log manager
            self.log_manager = SecurityLogManager(self.config_manager)
            self.log_manager.start()
            self.logger.info("Security log manager initialized")

            # Packet sniffer
            self.packet_sniffer = PacketSniffer(self.config_manager)
            self.logger.info("Packet sniffer initialized")

            # Intrusion detection system
            self.ids = IntrusionDetectionSystem(self.config_manager)
            self.ids.start()
            self.logger.info("Intrusion detection system initialized")

            # Behavioral analytics engine
            self.behavioral_analytics = BehavioralAnalyticsEngine(self.config_manager)
            self.behavioral_analytics.start()
            self.logger.info("Behavioral analytics engine initialized")

            # Deep packet inspection engine
            self.dpi_engine = DeepPacketInspectionEngine(self.config_manager)
            self.logger.info("Deep packet inspection engine initialized")

            # Threat intelligence engine
            self.threat_intelligence = ThreatIntelligenceEngine(self.config_manager)
            await self.threat_intelligence.start()
            self.logger.info("Threat intelligence engine initialized")

            # Web application
            self.web_app = create_app(self.config_manager)
            self.web_app.db_manager = self.db_manager
            self.web_app.log_manager = self.log_manager
            self.logger.info("Web application initialized")

            # Setup component callbacks and integrations
            self._setup_component_integration()

            self.logger.info("All components initialized successfully")

        except Exception as e:
            self.logger.error(f"Error initializing components: {e}")
            raise

    def _setup_component_integration(self):
        """Setup integration between components."""
        # Packet sniffer callbacks
        self.packet_sniffer.add_callback(self._on_packet_captured)

        # IDS callbacks
        self.ids.add_alert_callback(self._on_threat_alert)

        # Behavioral analytics callbacks
        self.behavioral_analytics.add_anomaly_callback(self._on_behavioral_anomaly)

        # DPI callbacks
        self.dpi_engine.add_callback(self._on_dpi_analysis)

        # Log manager callbacks
        self.log_manager.add_log_callback(self._on_security_log)

        self.logger.info("Component integration setup complete")

    def _on_packet_captured(self, packet_analysis: Dict[str, Any]):
        """Handle captured packet analysis."""
        try:
            # Process through IDS
            if self.ids:
                self.ids.process_packet(packet_analysis)

            # Process through behavioral analytics
            if self.behavioral_analytics:
                self.behavioral_analytics.process_event(packet_analysis)

            # Process through DPI
            if self.dpi_engine and 'raw_packet' in packet_analysis:
                dpi_analysis = self.dpi_engine.process_packet(packet_analysis['raw_packet'])
                packet_analysis.update(dpi_analysis)

            # Store in database
            if self.db_manager:
                self.db_manager.insert_network_packet(packet_analysis)

            # Update metrics
            self.performance_metrics['packets_processed'] += 1

            # Log significant events
            if packet_analysis.get('suspicious', False):
                self.log_manager.log(
                    'WARNING', 'packet_analysis', 'suspicious_packet',
                    f"Suspicious packet detected: {packet_analysis.get('src_ip')} -> {packet_analysis.get('dst_ip')}",
                    metadata=packet_analysis,
                    ip_address=packet_analysis.get('src_ip')
                )

        except Exception as e:
            self.logger.error(f"Error processing packet: {e}")

    def _on_threat_alert(self, alert):
        """Handle threat alerts from IDS."""
        try:
            # Store alert in database
            if self.db_manager:
                self.db_manager.insert_threat_alert(alert)

            # Log the alert
            self.log_manager.log(
                'CRITICAL', 'ids', 'threat_alert',
                f"Threat detected: {alert.threat_type} from {alert.source_ip}",
                metadata=alert.__dict__ if hasattr(alert, '__dict__') else {},
                ip_address=alert.source_ip
            )

            # Broadcast to web clients
            if self.web_app:
                alert_data = {
                    'timestamp': alert.timestamp.isoformat(),
                    'type': alert.threat_type,
                    'severity': alert.severity,
                    'source_ip': alert.source_ip,
                    'description': alert.description
                }
                broadcast_alert(self.web_app, alert_data)

            # Update metrics
            self.performance_metrics['alerts_generated'] += 1
            if alert.severity in ['high', 'critical']:
                self.performance_metrics['threats_detected'] += 1

        except Exception as e:
            self.logger.error(f"Error handling threat alert: {e}")

    def _on_behavioral_anomaly(self, anomaly):
        """Handle behavioral anomalies."""
        try:
            # Log the anomaly
            self.log_manager.log(
                'WARNING', 'behavioral_analytics', 'anomaly_detected',
                f"Behavioral anomaly: {anomaly.anomaly_type} for {anomaly.entity_id}",
                metadata=anomaly.__dict__ if hasattr(anomaly, '__dict__') else {},
                ip_address=anomaly.entity_id if anomaly.entity_type == 'ip' else None
            )

            # Create threat alert if severity is high
            if anomaly.severity in ['high', 'critical']:
                from ..core.ids import ThreatAlert
                threat_alert = ThreatAlert(
                    timestamp=anomaly.timestamp,
                    threat_type=f"behavioral_{anomaly.anomaly_type}",
                    severity=anomaly.severity,
                    source_ip=anomaly.entity_id if anomaly.entity_type == 'ip' else None,
                    target_ip=None,
                    description=anomaly.description,
                    evidence=anomaly.evidence,
                    blocked=False
                )
                self._on_threat_alert(threat_alert)

        except Exception as e:
            self.logger.error(f"Error handling behavioral anomaly: {e}")

    def _on_dpi_analysis(self, analysis: Dict[str, Any]):
        """Handle deep packet inspection analysis."""
        try:
            # Log high-threat packets
            threat_score = analysis.get('threat_score', 0.0)
            if threat_score > 0.7:
                self.log_manager.log(
                    'WARNING', 'dpi', 'high_threat_packet',
                    f"High threat score packet: {threat_score}",
                    metadata=analysis,
                    ip_address=analysis.get('src_ip')
                )

            # Check for malware signatures
            payload_analysis = analysis.get('payload_analysis')
            if payload_analysis and payload_analysis.get('signatures_matched'):
                self.log_manager.log(
                    'CRITICAL', 'dpi', 'malware_signature',
                    f"Malware signatures detected: {payload_analysis['signatures_matched']}",
                    metadata=analysis,
                    ip_address=analysis.get('src_ip')
                )

        except Exception as e:
            self.logger.error(f"Error handling DPI analysis: {e}")

    def _on_security_log(self, log_entry):
        """Handle security log entries."""
        try:
            # Store in database
            if self.db_manager:
                self.db_manager.insert_log_entry(log_entry)

            # Broadcast critical logs to web clients
            if (self.web_app and log_entry.level in ['CRITICAL', 'ERROR'] and
                log_entry.category in ['threat_alert', 'malware_signature']):

                log_data = {
                    'timestamp': log_entry.timestamp.isoformat(),
                    'level': log_entry.level,
                    'source': log_entry.source,
                    'message': log_entry.message
                }
                broadcast_alert(self.web_app, log_data)

        except Exception as e:
            self.logger.error(f"Error handling security log: {e}")

    async def start(self):
        """Start the cybersecurity monitoring system."""
        self.logger.info("Starting CyberSecurity Monitor...")

        try:
            # Initialize components
            await self.initialize_components()

            # Start packet capture
            if self.packet_sniffer:
                success = self.packet_sniffer.start_sniffing()
                if not success:
                    self.logger.warning("Failed to start packet sniffing")

            # Start background threads
            self._start_background_threads()

            # Start monitoring watchdog
            self._start_monitoring_watchdog()

            # Set running state
            self.is_running = True
            self.start_time = datetime.now()

            self.logger.info("CyberSecurity Monitor started successfully")

            # Log system startup
            self.log_manager.log(
                'INFO', 'system', 'startup',
                'CyberSecurity Monitor started',
                metadata={'version': '1.0.0', 'components': self._get_component_status()}
            )

        except Exception as e:
            self.logger.error(f"Error starting system: {e}")
            await self.stop()
            raise

    async def stop(self):
        """Stop the cybersecurity monitoring system."""
        self.logger.info("Stopping CyberSecurity Monitor...")

        self.is_running = False

        try:
            # Stop packet capture
            if self.packet_sniffer:
                self.packet_sniffer.stop_sniffing()

            # Stop core components
            if self.ids:
                self.ids.stop()

            if self.behavioral_analytics:
                self.behavioral_analytics.stop()

            if self.threat_intelligence:
                await self.threat_intelligence.stop()

            if self.log_manager:
                self.log_manager.stop()

            # Stop background threads
            if self.stats_thread and self.stats_thread.is_alive():
                self.stats_thread.join(timeout=5)

            if self.ai_thread and self.ai_thread.is_alive():
                self.ai_thread.join(timeout=5)

            if self.watchdog_thread and self.watchdog_thread.is_alive():
                self.watchdog_thread.join(timeout=5)

            # Clean up DPI engine
            if self.dpi_engine:
                self.dpi_engine.cleanup()

            self.logger.info("CyberSecurity Monitor stopped")

        except Exception as e:
            self.logger.error(f"Error stopping system: {e}")

    def _start_background_threads(self):
        """Start background monitoring threads."""
        # Statistics update thread
        self.stats_thread = threading.Thread(target=self._stats_worker, daemon=True)
        self.stats_thread.start()

        # AI/ML processing thread
        self.ai_thread = threading.Thread(target=self._ai_worker, daemon=True)
        self.ai_thread.start()

        self.logger.info("Background threads started")

    def _start_monitoring_watchdog(self):
        """Start monitoring watchdog to ensure continuous operation."""
        self.watchdog_thread = threading.Thread(target=self._monitoring_watchdog, daemon=True)
        self.watchdog_thread.start()
        self.logger.info("Monitoring watchdog started")

    def _monitoring_watchdog(self):
        """Watchdog to ensure continuous packet monitoring."""
        while self.is_running:
            try:
                time.sleep(60)  # Check every minute

                if not self.packet_sniffer:
                    continue

                # Check if packet sniffer is still running
                if not self.packet_sniffer.is_running:
                    self.logger.warning("Packet sniffer stopped unexpectedly. Attempting restart...")
                    success = self.packet_sniffer.start_sniffing()
                    if success:
                        self.logger.info("Packet sniffer restarted successfully")
                    else:
                        self.logger.error("Failed to restart packet sniffer")

                # Check if we're getting packets (last packet within 2 minutes)
                elif self.packet_sniffer.last_packet_time:
                    time_since_last = (datetime.now() - self.packet_sniffer.last_packet_time).total_seconds()
                    if time_since_last > 120:  # 2 minutes
                        self.logger.warning(f"No packets received for {time_since_last:.0f} seconds. Monitoring may be stalled.")

            except Exception as e:
                self.logger.error(f"Error in monitoring watchdog: {e}")
                time.sleep(30)

    def _stats_worker(self):
        """Background worker for statistics updates."""
        last_status_report = datetime.now()

        while self.is_running:
            try:
                current_time = datetime.now()

                # Update performance metrics
                if self.start_time:
                    self.performance_metrics['uptime_seconds'] = (
                        current_time - self.start_time
                    ).total_seconds()

                # Update packet sniffer performance metrics
                if self.packet_sniffer:
                    sniffer_stats = self.packet_sniffer.get_statistics()
                    self.performance_metrics['packets_processed'] = sniffer_stats.get('packets_captured_total', 0)

                    # Log status every 5 minutes
                    if (current_time - last_status_report).total_seconds() >= 300:
                        live_status = self.packet_sniffer.get_live_status()
                        self.logger.info(f"System Status: {live_status['status_message']} | "
                                       f"Current time: {live_status['current_time']} | "
                                       f"Last packet: {live_status['last_packet_time']} | "
                                       f"Total packets: {live_status['packets_captured']:,}")
                        last_status_report = current_time

                # Broadcast stats to web clients
                if self.web_app:
                    stats_data = {
                        'timestamp': current_time.isoformat(),
                        'performance': self.performance_metrics,
                        'components': self._get_component_status(),
                        'packet_monitoring': self.packet_sniffer.get_live_status() if self.packet_sniffer else None
                    }
                    broadcast_stats_update(self.web_app, stats_data)

                # Database cleanup (once per hour)
                if self.db_manager and current_time.minute == 0:
                    cleanup_stats = self.db_manager.cleanup_old_records(days=30)
                    if cleanup_stats:
                        self.logger.info(f"Database cleanup: {cleanup_stats}")

                time.sleep(30)  # Update every 30 seconds for more responsive monitoring

            except Exception as e:
                self.logger.error(f"Error in stats worker: {e}")
                time.sleep(30)

    def _ai_worker(self):
        """Background worker for AI/ML processing."""
        while self.is_running:
            try:
                # Train behavioral analytics models
                if self.behavioral_analytics:
                    # Get recent network events for training
                    recent_events = []  # Would get from database
                    if recent_events:
                        # Extract features and train models
                        pass

                # Update threat intelligence
                if self.threat_intelligence:
                    # Periodic threat feed updates are handled internally
                    pass

                time.sleep(3600)  # Update every hour

            except Exception as e:
                self.logger.error(f"Error in AI worker: {e}")
                time.sleep(1800)  # Wait 30 minutes on error

    def _get_component_status(self) -> Dict[str, Any]:
        """Get status of all components."""
        packet_sniffer_status = {'running': False, 'packets_processed': 0}
        if self.packet_sniffer:
            live_status = self.packet_sniffer.get_live_status()
            packet_sniffer_status = {
                'running': live_status['is_running'],
                'actively_capturing': live_status['is_actively_capturing'],
                'packets_processed': live_status['packets_captured'],
                'last_packet_time': live_status['last_packet_time'],
                'status_message': live_status['status_message'],
                'restart_count': live_status['restart_count']
            }

        return {
            'packet_sniffer': packet_sniffer_status,
            'ids': {
                'running': self.ids.is_running if self.ids else False,
                'alerts_generated': self.performance_metrics['alerts_generated']
            },
            'behavioral_analytics': {
                'running': self.behavioral_analytics.is_running if self.behavioral_analytics else False
            },
            'threat_intelligence': {
                'running': self.threat_intelligence.running if self.threat_intelligence else False
            },
            'database': {
                'connected': True if self.db_manager else False
            },
            'web_interface': {
                'running': True if self.web_app else False
            }
        }

    def get_system_health(self) -> Dict[str, Any]:
        """Get overall system health status."""
        components = self._get_component_status()
        all_running = all(comp.get('running', False) for comp in components.values())

        return {
            'overall_status': 'healthy' if all_running else 'degraded',
            'uptime_seconds': self.performance_metrics['uptime_seconds'],
            'performance_metrics': self.performance_metrics,
            'components': components,
            'timestamp': datetime.now().isoformat()
        }

    def run_web_interface(self, host: str = None, port: int = None, debug: bool = False):
        """Run the web interface."""
        if not self.web_app:
            raise RuntimeError("Web application not initialized")

        host = host or self.config_manager.get('WEB', 'host', '127.0.0.1')
        port = port or self.config_manager.getint('WEB', 'port', 5000)
        debug = debug or self.config_manager.getboolean('WEB', 'debug', False)

        self.logger.info(f"Starting web interface on {host}:{port}")

        # Use SocketIO run method for real-time features
        self.web_app.socketio.run(
            self.web_app,
            host=host,
            port=port,
            debug=debug,
            use_reloader=False  # Disable reloader in production
        )


async def main():
    """Main entry point for the application."""
    # Setup signal handlers
    def signal_handler(sig, frame):
        print("\nShutting down gracefully...")
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    # Create and start the monitoring system
    monitor = CyberSecurityMonitor()

    try:
        # Start the monitoring system
        await monitor.start()

        # Start web interface in separate thread
        web_thread = threading.Thread(
            target=monitor.run_web_interface,
            daemon=True
        )
        web_thread.start()

        # Keep main thread alive
        while monitor.is_running:
            await asyncio.sleep(1)

    except KeyboardInterrupt:
        print("\nReceived interrupt signal")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        await monitor.stop()


if __name__ == "__main__":
    # Run the application
    asyncio.run(main())