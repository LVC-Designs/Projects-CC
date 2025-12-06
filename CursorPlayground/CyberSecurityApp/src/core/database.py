"""
Database Management System
Educational cybersecurity monitoring tool for data persistence.
Handles storage of security events, logs, alerts, and system metrics using SQLite.
"""

import sqlite3
import threading
import json
import gzip
import os
from typing import Dict, List, Any, Optional, Union, Tuple
from datetime import datetime, timedelta
from pathlib import Path
from contextlib import contextmanager
import logging
from dataclasses import asdict

from .logger import LogEntry
from .ids import ThreatAlert
from ..utils.config_manager import ConfigManager


class DateTimeEncoder(json.JSONEncoder):
    """Custom JSON encoder that handles datetime objects."""
    def default(self, obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)


class DatabaseManager:
    """
    Manages SQLite database for cybersecurity monitoring application.
    Provides thread-safe database operations and automatic backup.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.db_path = self.config.get('DATABASE', 'db_path')
        self.backup_interval = self.config.getint('DATABASE', 'backup_interval')
        self.max_records = self.config.getint('DATABASE', 'max_records')

        # Ensure database directory exists
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)

        # Thread lock for database operations
        self._lock = threading.Lock()
        self.logger = logging.getLogger(__name__)

        # Initialize database
        self.init_database()

        # Backup tracking
        self.last_backup = datetime.now()

    def init_database(self):
        """Initialize database with required tables."""
        with self.get_connection() as conn:
            cursor = conn.cursor()

            # Log entries table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS log_entries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    level TEXT NOT NULL,
                    source TEXT NOT NULL,
                    category TEXT NOT NULL,
                    message TEXT NOT NULL,
                    metadata TEXT,
                    ip_address TEXT,
                    user_id TEXT,
                    session_id TEXT,
                    hash_id TEXT UNIQUE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Create indexes separately
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_timestamp ON log_entries(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_level ON log_entries(level)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_source ON log_entries(source)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_ip ON log_entries(ip_address)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_hash ON log_entries(hash_id)')

            # Threat alerts table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS threat_alerts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    threat_type TEXT NOT NULL,
                    severity TEXT NOT NULL,
                    source_ip TEXT,
                    target_ip TEXT,
                    description TEXT NOT NULL,
                    evidence TEXT,
                    blocked BOOLEAN DEFAULT FALSE,
                    resolved BOOLEAN DEFAULT FALSE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Create indexes for threat alerts
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON threat_alerts(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_type ON threat_alerts(threat_type)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_severity ON threat_alerts(severity)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_source_ip ON threat_alerts(source_ip)')

            # Network traffic table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS network_traffic (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    src_ip TEXT,
                    dst_ip TEXT,
                    src_port INTEGER,
                    dst_port INTEGER,
                    protocol TEXT,
                    packet_size INTEGER,
                    flags TEXT,
                    suspicious BOOLEAN DEFAULT FALSE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Create indexes for network traffic
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_traffic_timestamp ON network_traffic(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_traffic_src_ip ON network_traffic(src_ip)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_traffic_dst_ip ON network_traffic(dst_ip)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_traffic_protocol ON network_traffic(protocol)')

            # System metrics table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS system_metrics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    metric_type TEXT NOT NULL,
                    metric_name TEXT NOT NULL,
                    value REAL NOT NULL,
                    unit TEXT,
                    metadata TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Create indexes for system metrics
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON system_metrics(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_metrics_type ON system_metrics(metric_type)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_metrics_name ON system_metrics(metric_name)')

            # User sessions table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT UNIQUE NOT NULL,
                    user_id TEXT NOT NULL,
                    ip_address TEXT,
                    user_agent TEXT,
                    login_time TEXT NOT NULL,
                    logout_time TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Create indexes for user sessions
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON user_sessions(session_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON user_sessions(user_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_sessions_ip ON user_sessions(ip_address)')

            # Configuration table for storing app settings
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS app_config (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    config_key TEXT UNIQUE NOT NULL,
                    config_value TEXT NOT NULL,
                    config_type TEXT DEFAULT 'string',
                    description TEXT,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # IP reputation table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS ip_reputation (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ip_address TEXT UNIQUE NOT NULL,
                    reputation_score INTEGER DEFAULT 0,
                    threat_level TEXT DEFAULT 'unknown',
                    first_seen TEXT NOT NULL,
                    last_seen TEXT NOT NULL,
                    total_connections INTEGER DEFAULT 0,
                    blocked_count INTEGER DEFAULT 0,
                    metadata TEXT
                )
            ''')

            # Create indexes for IP reputation
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_ip_rep_address ON ip_reputation(ip_address)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_ip_rep_score ON ip_reputation(reputation_score)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_ip_rep_threat_level ON ip_reputation(threat_level)')

            conn.commit()
            self.logger.info("Database initialized successfully")

    @contextmanager
    def get_connection(self):
        """Get thread-safe database connection."""
        with self._lock:
            conn = sqlite3.connect(self.db_path, timeout=30.0)
            conn.row_factory = sqlite3.Row  # Enable column access by name
            try:
                yield conn
            finally:
                conn.close()

    def insert_log_entry(self, log_entry: LogEntry) -> bool:
        """Insert log entry into database."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT OR IGNORE INTO log_entries
                    (timestamp, level, source, category, message, metadata,
                     ip_address, user_id, session_id, hash_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    log_entry.timestamp.isoformat(),
                    log_entry.level,
                    log_entry.source,
                    log_entry.category,
                    log_entry.message,
                    json.dumps(log_entry.metadata, cls=DateTimeEncoder),
                    log_entry.ip_address,
                    log_entry.user_id,
                    log_entry.session_id,
                    log_entry.hash_id
                ))
                conn.commit()
                return cursor.rowcount > 0
        except Exception as e:
            self.logger.error(f"Error inserting log entry: {e}")
            return False

    def insert_threat_alert(self, alert: ThreatAlert) -> bool:
        """Insert threat alert into database."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO threat_alerts
                    (timestamp, threat_type, severity, source_ip, target_ip,
                     description, evidence, blocked)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    alert.timestamp.isoformat(),
                    alert.threat_type,
                    alert.severity,
                    alert.source_ip,
                    alert.target_ip,
                    alert.description,
                    json.dumps(alert.evidence, cls=DateTimeEncoder),
                    alert.blocked
                ))
                conn.commit()
                return True
        except Exception as e:
            self.logger.error(f"Error inserting threat alert: {e}")
            return False

    def insert_network_packet(self, packet_info: Dict[str, Any]) -> bool:
        """Insert network packet information into database."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Handle timestamp - could be datetime object or string
                timestamp = packet_info.get('timestamp', datetime.now())
                if isinstance(timestamp, datetime):
                    timestamp_str = timestamp.isoformat()
                else:
                    timestamp_str = str(timestamp)

                cursor.execute('''
                    INSERT INTO network_traffic
                    (timestamp, src_ip, dst_ip, src_port, dst_port, protocol,
                     packet_size, flags, suspicious)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    timestamp_str,
                    packet_info.get('src_ip'),
                    packet_info.get('dst_ip'),
                    packet_info.get('src_port'),
                    packet_info.get('dst_port'),
                    ','.join(packet_info.get('protocols', [])),
                    packet_info.get('size', 0),
                    ','.join(packet_info.get('flags', [])),
                    packet_info.get('suspicious', False)
                ))
                conn.commit()
                return True
        except Exception as e:
            self.logger.error(f"Error inserting network packet: {e}")
            return False

    def insert_system_metric(self, metric_type: str, metric_name: str,
                           value: float, unit: str = None,
                           metadata: Dict[str, Any] = None) -> bool:
        """Insert system metric into database."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    INSERT INTO system_metrics
                    (timestamp, metric_type, metric_name, value, unit, metadata)
                    VALUES (?, ?, ?, ?, ?, ?)
                ''', (
                    datetime.now().isoformat(),
                    metric_type,
                    metric_name,
                    value,
                    unit,
                    json.dumps(metadata or {}, cls=DateTimeEncoder)
                ))
                conn.commit()
                return True
        except Exception as e:
            self.logger.error(f"Error inserting system metric: {e}")
            return False

    def get_log_entries(self, limit: int = 100, offset: int = 0,
                       level: str = None, source: str = None,
                       start_time: datetime = None, end_time: datetime = None) -> List[Dict[str, Any]]:
        """Retrieve log entries with filtering options."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                query = "SELECT * FROM log_entries WHERE 1=1"
                params = []

                if level:
                    query += " AND level = ?"
                    params.append(level)

                if source:
                    query += " AND source = ?"
                    params.append(source)

                if start_time:
                    query += " AND timestamp >= ?"
                    params.append(start_time.isoformat())

                if end_time:
                    query += " AND timestamp <= ?"
                    params.append(end_time.isoformat())

                query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?"
                params.extend([limit, offset])

                cursor.execute(query, params)
                rows = cursor.fetchall()

                return [dict(row) for row in rows]

        except Exception as e:
            self.logger.error(f"Error retrieving log entries: {e}")
            return []

    def get_threat_alerts(self, limit: int = 100, severity: str = None,
                         resolved: bool = None) -> List[Dict[str, Any]]:
        """Retrieve threat alerts with filtering options."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                query = "SELECT * FROM threat_alerts WHERE 1=1"
                params = []

                if severity:
                    query += " AND severity = ?"
                    params.append(severity)

                if resolved is not None:
                    query += " AND resolved = ?"
                    params.append(resolved)

                query += " ORDER BY timestamp DESC LIMIT ?"
                params.append(limit)

                cursor.execute(query, params)
                rows = cursor.fetchall()

                return [dict(row) for row in rows]

        except Exception as e:
            self.logger.error(f"Error retrieving threat alerts: {e}")
            return []

    def get_network_traffic_stats(self, hours: int = 24) -> Dict[str, Any]:
        """Get network traffic statistics for specified time period."""
        try:
            start_time = datetime.now() - timedelta(hours=hours)

            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Total packets
                cursor.execute('''
                    SELECT COUNT(*) as total_packets,
                           SUM(packet_size) as total_bytes,
                           COUNT(DISTINCT src_ip) as unique_sources,
                           COUNT(DISTINCT dst_ip) as unique_destinations
                    FROM network_traffic
                    WHERE timestamp >= ?
                ''', (start_time.isoformat(),))

                stats = dict(cursor.fetchone())

                # Protocol distribution
                cursor.execute('''
                    SELECT protocol, COUNT(*) as count
                    FROM network_traffic
                    WHERE timestamp >= ?
                    GROUP BY protocol
                    ORDER BY count DESC
                ''', (start_time.isoformat(),))

                stats['protocol_distribution'] = dict(cursor.fetchall())

                # Top source IPs
                cursor.execute('''
                    SELECT src_ip, COUNT(*) as count
                    FROM network_traffic
                    WHERE timestamp >= ? AND src_ip IS NOT NULL
                    GROUP BY src_ip
                    ORDER BY count DESC
                    LIMIT 10
                ''', (start_time.isoformat(),))

                stats['top_source_ips'] = dict(cursor.fetchall())

                # Suspicious activity
                cursor.execute('''
                    SELECT COUNT(*) as suspicious_packets
                    FROM network_traffic
                    WHERE timestamp >= ? AND suspicious = 1
                ''', (start_time.isoformat(),))

                stats.update(dict(cursor.fetchone()))

                return stats

        except Exception as e:
            self.logger.error(f"Error getting network traffic stats: {e}")
            return {}

    def update_ip_reputation(self, ip_address: str, reputation_score: int = None,
                           threat_level: str = None, increment_connections: bool = False) -> bool:
        """Update IP reputation information."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                current_time = datetime.now().isoformat()

                # Check if IP exists
                cursor.execute('SELECT id FROM ip_reputation WHERE ip_address = ?', (ip_address,))
                exists = cursor.fetchone()

                if exists:
                    # Update existing record
                    updates = []
                    params = []

                    if reputation_score is not None:
                        updates.append("reputation_score = ?")
                        params.append(reputation_score)

                    if threat_level is not None:
                        updates.append("threat_level = ?")
                        params.append(threat_level)

                    updates.append("last_seen = ?")
                    params.append(current_time)

                    if increment_connections:
                        updates.append("total_connections = total_connections + 1")

                    if updates:
                        query = f"UPDATE ip_reputation SET {', '.join(updates)} WHERE ip_address = ?"
                        params.append(ip_address)
                        cursor.execute(query, params)

                else:
                    # Insert new record
                    cursor.execute('''
                        INSERT INTO ip_reputation
                        (ip_address, reputation_score, threat_level, first_seen, last_seen, total_connections)
                        VALUES (?, ?, ?, ?, ?, ?)
                    ''', (
                        ip_address,
                        reputation_score or 0,
                        threat_level or 'unknown',
                        current_time,
                        current_time,
                        1 if increment_connections else 0
                    ))

                conn.commit()
                return True

        except Exception as e:
            self.logger.error(f"Error updating IP reputation: {e}")
            return False

    def get_ip_reputation(self, ip_address: str) -> Optional[Dict[str, Any]]:
        """Get IP reputation information."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('SELECT * FROM ip_reputation WHERE ip_address = ?', (ip_address,))
                row = cursor.fetchone()
                return dict(row) if row else None
        except Exception as e:
            self.logger.error(f"Error getting IP reputation: {e}")
            return None

    def cleanup_old_records(self, days: int = 30) -> Dict[str, int]:
        """Remove old records to maintain database size."""
        cleanup_stats = {}
        cutoff_date = datetime.now() - timedelta(days=days)
        cutoff_str = cutoff_date.isoformat()

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Clean up old log entries
                cursor.execute('DELETE FROM log_entries WHERE timestamp < ?', (cutoff_str,))
                cleanup_stats['log_entries'] = cursor.rowcount

                # Clean up old network traffic
                cursor.execute('DELETE FROM network_traffic WHERE timestamp < ?', (cutoff_str,))
                cleanup_stats['network_traffic'] = cursor.rowcount

                # Clean up resolved threat alerts
                cursor.execute('DELETE FROM threat_alerts WHERE timestamp < ? AND resolved = 1', (cutoff_str,))
                cleanup_stats['threat_alerts'] = cursor.rowcount

                # Clean up old system metrics
                cursor.execute('DELETE FROM system_metrics WHERE timestamp < ?', (cutoff_str,))
                cleanup_stats['system_metrics'] = cursor.rowcount

                conn.commit()

                # Vacuum database to reclaim space
                cursor.execute('VACUUM')

                self.logger.info(f"Database cleanup completed: {cleanup_stats}")

        except Exception as e:
            self.logger.error(f"Error during database cleanup: {e}")

        return cleanup_stats

    def backup_database(self, backup_path: str = None) -> bool:
        """Create compressed backup of the database."""
        if backup_path is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup_path = f"{self.db_path}.backup_{timestamp}.gz"

        try:
            with open(self.db_path, 'rb') as f_in:
                with gzip.open(backup_path, 'wb') as f_out:
                    f_out.writelines(f_in)

            self.last_backup = datetime.now()
            self.logger.info(f"Database backup created: {backup_path}")
            return True

        except Exception as e:
            self.logger.error(f"Error creating database backup: {e}")
            return False

    def get_database_stats(self) -> Dict[str, Any]:
        """Get database statistics and health information."""
        stats = {}

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Table row counts
                tables = ['log_entries', 'threat_alerts', 'network_traffic',
                         'system_metrics', 'user_sessions', 'ip_reputation']

                for table in tables:
                    cursor.execute(f'SELECT COUNT(*) FROM {table}')
                    stats[f'{table}_count'] = cursor.fetchone()[0]

                # Database file size
                stats['db_file_size'] = os.path.getsize(self.db_path)

                # Recent activity (last 24 hours)
                yesterday = (datetime.now() - timedelta(days=1)).isoformat()
                cursor.execute('SELECT COUNT(*) FROM log_entries WHERE timestamp >= ?', (yesterday,))
                stats['recent_log_entries'] = cursor.fetchone()[0]

                cursor.execute('SELECT COUNT(*) FROM threat_alerts WHERE timestamp >= ?', (yesterday,))
                stats['recent_threats'] = cursor.fetchone()[0]

                # Backup information
                stats['last_backup'] = self.last_backup.isoformat()
                stats['backup_interval_hours'] = self.backup_interval

        except Exception as e:
            self.logger.error(f"Error getting database stats: {e}")

        return stats

    def search_logs(self, query: str, limit: int = 100) -> List[Dict[str, Any]]:
        """Search log entries by message content."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT * FROM log_entries
                    WHERE message LIKE ? OR source LIKE ?
                    ORDER BY timestamp DESC
                    LIMIT ?
                ''', (f'%{query}%', f'%{query}%', limit))

                rows = cursor.fetchall()
                return [dict(row) for row in rows]

        except Exception as e:
            self.logger.error(f"Error searching logs: {e}")
            return []

    def get_threat_timeline(self, hours: int = 24) -> List[Dict[str, Any]]:
        """Get threat alert timeline for visualization."""
        try:
            start_time = datetime.now() - timedelta(hours=hours)

            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute('''
                    SELECT
                        DATE(timestamp) as date,
                        strftime('%H', timestamp) as hour,
                        threat_type,
                        severity,
                        COUNT(*) as count
                    FROM threat_alerts
                    WHERE timestamp >= ?
                    GROUP BY date, hour, threat_type, severity
                    ORDER BY timestamp
                ''', (start_time.isoformat(),))

                rows = cursor.fetchall()
                return [dict(row) for row in rows]

        except Exception as e:
            self.logger.error(f"Error getting threat timeline: {e}")
            return []