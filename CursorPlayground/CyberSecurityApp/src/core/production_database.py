"""
Production Database Management System
Enhanced database schema for high-throughput cybersecurity monitoring.
Optimized for intelligent filtering, behavioral analysis, and threat correlation.
"""

import sqlite3
import threading
import json
import gzip
import os
import time
from typing import Dict, List, Any, Optional, Union, Tuple
from datetime import datetime, timedelta
from pathlib import Path
from contextlib import contextmanager
import logging
from dataclasses import asdict
import hashlib
from enum import Enum

from ..utils.config_manager import ConfigManager
from .continuous_monitor import PacketEvent, NetworkStatistics, ThreatLevel
from .advanced_threat_intelligence import CorrelatedThreat, BehavioralFeature, AttackType


class TablePartition(Enum):
    """Database table partitioning strategy."""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class ProductionDatabaseManager:
    """
    Production-grade database manager for cybersecurity monitoring.
    Features:
    - Intelligent storage (only saves <1% of traffic)
    - Time-series optimization for threat events
    - Aggregated statistics storage
    - Behavioral baseline storage
    - Threat correlation tracking
    - Automated cleanup and archival
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.db_path = self.config.get('DATABASE', 'db_path')
        self.max_storage_mb = self.config.getint('DATABASE', 'max_storage_mb', 100)
        self.retention_days = self.config.getint('DATABASE', 'retention_days', 30)

        # Performance settings
        self.batch_size = 1000
        self.commit_interval = 5  # seconds
        self.last_commit = time.time()

        # Ensure database directory exists
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)

        # Thread-safe operations
        self._lock = threading.Lock()
        self.logger = logging.getLogger(self.__class__.__name__)

        # Batch processing queues
        self._threat_batch = []
        self._stats_batch = []
        self._behavioral_batch = []

        # Initialize optimized database schema
        self.init_production_schema()

        # Performance tracking
        self.operations_count = 0
        self.total_storage_kb = 0

    def init_production_schema(self):
        """Initialize production-optimized database schema."""
        with self.get_connection() as conn:
            cursor = conn.cursor()

            # Enable performance optimizations
            cursor.execute('PRAGMA journal_mode = WAL')  # Write-Ahead Logging
            cursor.execute('PRAGMA synchronous = NORMAL')  # Balanced performance/safety
            cursor.execute('PRAGMA cache_size = 10000')  # 10MB cache
            cursor.execute('PRAGMA temp_store = MEMORY')  # Use memory for temp tables

            # 1. Threat Events Table (HIGH PRIORITY - Only 0.1-1% of traffic)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS threat_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    threat_id TEXT UNIQUE NOT NULL,
                    timestamp TEXT NOT NULL,
                    attack_type TEXT NOT NULL,
                    severity INTEGER NOT NULL,
                    confidence REAL NOT NULL,
                    source_ip TEXT NOT NULL,
                    destination_ip TEXT NOT NULL,
                    source_port INTEGER,
                    destination_port INTEGER,
                    protocol TEXT NOT NULL,
                    packet_size INTEGER,
                    signatures TEXT,  -- JSON array of detected signatures
                    behavioral_score REAL,
                    kill_chain_stage TEXT,
                    raw_packet_data BLOB,  -- Only for critical threats
                    correlation_id TEXT,
                    is_correlated BOOLEAN DEFAULT FALSE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            # Optimized indexes for threat events
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_threat_timestamp ON threat_events(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_threat_source_ip ON threat_events(source_ip)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_threat_attack_type ON threat_events(attack_type)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_threat_severity ON threat_events(severity)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_threat_correlation ON threat_events(correlation_id)')

            # 2. Network Statistics Table (Aggregated data - saves storage)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS network_statistics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    time_window TEXT NOT NULL,
                    window_duration_minutes INTEGER DEFAULT 5,
                    total_packets INTEGER NOT NULL,
                    total_bytes INTEGER NOT NULL,
                    protocol_distribution TEXT,  -- JSON object
                    top_sources TEXT,  -- JSON object
                    top_destinations TEXT,  -- JSON object
                    suspicious_count INTEGER DEFAULT 0,
                    threat_count INTEGER DEFAULT 0,
                    avg_packet_size REAL,
                    unique_source_ips INTEGER,
                    unique_destination_ips INTEGER,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            cursor.execute('CREATE INDEX IF NOT EXISTS idx_stats_time_window ON network_statistics(time_window)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_stats_threat_count ON network_statistics(threat_count)')

            # 3. Behavioral Baselines Table (Learning system)
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS behavioral_baselines (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ip_address TEXT NOT NULL,
                    time_window TEXT NOT NULL,
                    packet_count INTEGER,
                    unique_ports INTEGER,
                    unique_destinations INTEGER,
                    avg_packet_size REAL,
                    protocol_diversity REAL,
                    time_pattern_score REAL,
                    payload_entropy REAL,
                    connection_frequency REAL,
                    anomaly_score REAL,
                    is_baseline BOOLEAN DEFAULT FALSE,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            cursor.execute('CREATE INDEX IF NOT EXISTS idx_behavioral_ip ON behavioral_baselines(ip_address)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_behavioral_time ON behavioral_baselines(time_window)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_behavioral_baseline ON behavioral_baselines(is_baseline)')

            # 4. Correlated Threat Campaigns Table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS threat_campaigns (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    campaign_id TEXT UNIQUE NOT NULL,
                    attack_type TEXT NOT NULL,
                    severity INTEGER NOT NULL,
                    confidence REAL NOT NULL,
                    start_time TEXT NOT NULL,
                    end_time TEXT NOT NULL,
                    source_ip TEXT NOT NULL,
                    target_ips TEXT,  -- JSON array
                    kill_chain_stage TEXT,
                    event_count INTEGER DEFAULT 1,
                    indicators TEXT,  -- JSON array of indicators
                    description TEXT,
                    status TEXT DEFAULT 'active',  -- active, resolved, false_positive
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            cursor.execute('CREATE INDEX IF NOT EXISTS idx_campaign_source_ip ON threat_campaigns(source_ip)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_campaign_attack_type ON threat_campaigns(attack_type)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_campaign_status ON threat_campaigns(status)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_campaign_start_time ON threat_campaigns(start_time)')

            # 5. System Performance Metrics Table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS performance_metrics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    packets_processed INTEGER,
                    threats_detected INTEGER,
                    save_rate_percent REAL,
                    avg_processing_time_ms REAL,
                    memory_usage_mb REAL,
                    disk_usage_mb REAL,
                    queue_sizes TEXT,  -- JSON object
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            cursor.execute('CREATE INDEX IF NOT EXISTS idx_perf_timestamp ON performance_metrics(timestamp)')

            # 6. Threat Intelligence Feed Cache
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS threat_intelligence (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    indicator_type TEXT NOT NULL,  -- ip, domain, hash, etc.
                    indicator_value TEXT NOT NULL,
                    threat_type TEXT,
                    severity INTEGER,
                    confidence REAL,
                    source TEXT,  -- threat feed source
                    first_seen TEXT,
                    last_seen TEXT,
                    ttl_hours INTEGER DEFAULT 24,
                    metadata TEXT,  -- JSON object
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            ''')

            cursor.execute('CREATE UNIQUE INDEX IF NOT EXISTS idx_ti_indicator ON threat_intelligence(indicator_type, indicator_value)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_ti_threat_type ON threat_intelligence(threat_type)')

            conn.commit()
            self.logger.info("Production database schema initialized successfully")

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

    def store_threat_event(self, threat_data: Dict[str, Any]) -> bool:
        """Store threat event with intelligent batching."""
        try:
            # Add to batch
            self._threat_batch.append(threat_data)

            # Commit batch if size threshold reached or time elapsed
            if (len(self._threat_batch) >= self.batch_size or
                time.time() - self.last_commit > self.commit_interval):
                self._commit_threat_batch()

            return True
        except Exception as e:
            self.logger.error(f"Error storing threat event: {e}")
            return False

    def store_network_statistics(self, stats_data: Dict[str, Any]) -> bool:
        """Store aggregated network statistics."""
        try:
            self._stats_batch.append(stats_data)

            if (len(self._stats_batch) >= 100 or  # Smaller batch for stats
                time.time() - self.last_commit > self.commit_interval):
                self._commit_stats_batch()

            return True
        except Exception as e:
            self.logger.error(f"Error storing network statistics: {e}")
            return False

    def store_behavioral_feature(self, behavioral_data: Dict[str, Any]) -> bool:
        """Store behavioral analysis features."""
        try:
            self._behavioral_batch.append(behavioral_data)

            if (len(self._behavioral_batch) >= 500 or
                time.time() - self.last_commit > self.commit_interval):
                self._commit_behavioral_batch()

            return True
        except Exception as e:
            self.logger.error(f"Error storing behavioral data: {e}")
            return False

    def store_threat_campaign(self, campaign_data: Dict[str, Any]) -> bool:
        """Store or update threat campaign information."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Check if campaign already exists
                cursor.execute(
                    'SELECT id FROM threat_campaigns WHERE campaign_id = ?',
                    (campaign_data['campaign_id'],)
                )
                existing = cursor.fetchone()

                if existing:
                    # Update existing campaign
                    cursor.execute('''
                        UPDATE threat_campaigns SET
                            end_time = ?,
                            event_count = event_count + 1,
                            confidence = ?,
                            indicators = ?,
                            updated_at = ?
                        WHERE campaign_id = ?
                    ''', (
                        campaign_data['end_time'],
                        campaign_data['confidence'],
                        json.dumps(campaign_data['indicators']),
                        datetime.now().isoformat(),
                        campaign_data['campaign_id']
                    ))
                else:
                    # Insert new campaign
                    cursor.execute('''
                        INSERT INTO threat_campaigns (
                            campaign_id, attack_type, severity, confidence,
                            start_time, end_time, source_ip, target_ips,
                            kill_chain_stage, indicators, description
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        campaign_data['campaign_id'],
                        campaign_data['attack_type'],
                        campaign_data['severity'],
                        campaign_data['confidence'],
                        campaign_data['start_time'],
                        campaign_data['end_time'],
                        campaign_data['source_ip'],
                        json.dumps(campaign_data['target_ips']),
                        campaign_data['kill_chain_stage'],
                        json.dumps(campaign_data['indicators']),
                        campaign_data['description']
                    ))

                conn.commit()
                return True

        except Exception as e:
            self.logger.error(f"Error storing threat campaign: {e}")
            return False

    def _commit_threat_batch(self):
        """Commit batched threat events to database."""
        if not self._threat_batch:
            return

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                for threat_data in self._threat_batch:
                    cursor.execute('''
                        INSERT OR REPLACE INTO threat_events (
                            threat_id, timestamp, attack_type, severity, confidence,
                            source_ip, destination_ip, source_port, destination_port,
                            protocol, packet_size, signatures, behavioral_score,
                            kill_chain_stage, correlation_id
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        threat_data.get('threat_id', self._generate_threat_id(threat_data)),
                        threat_data['timestamp'],
                        threat_data.get('attack_type', 'unknown'),
                        threat_data.get('threat_level', 1),
                        threat_data.get('confidence', 0.5),
                        threat_data['src_ip'],
                        threat_data['dst_ip'],
                        threat_data.get('src_port'),
                        threat_data.get('dst_port'),
                        threat_data['protocol'],
                        threat_data['size'],
                        json.dumps(threat_data.get('signatures', [])),
                        threat_data.get('behavioral_score', 0.0),
                        threat_data.get('kill_chain_stage', 'unknown'),
                        threat_data.get('correlation_id')
                    ))

                conn.commit()
                self.operations_count += len(self._threat_batch)
                self.logger.debug(f"Committed {len(self._threat_batch)} threat events")

        except Exception as e:
            self.logger.error(f"Error committing threat batch: {e}")

        finally:
            self._threat_batch.clear()
            self.last_commit = time.time()

    def _commit_stats_batch(self):
        """Commit batched network statistics."""
        if not self._stats_batch:
            return

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                for stats_data in self._stats_batch:
                    cursor.execute('''
                        INSERT OR REPLACE INTO network_statistics (
                            time_window, total_packets, total_bytes,
                            protocol_distribution, top_sources, top_destinations,
                            suspicious_count, threat_count, avg_packet_size,
                            unique_source_ips, unique_destination_ips
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        stats_data['time_window'],
                        stats_data['total_packets'],
                        stats_data['total_bytes'],
                        json.dumps(stats_data['protocol_distribution']),
                        json.dumps(stats_data['top_sources']),
                        json.dumps(stats_data['top_destinations']),
                        stats_data['suspicious_count'],
                        stats_data['threat_count'],
                        stats_data['total_bytes'] / max(1, stats_data['total_packets']),
                        len(stats_data['top_sources']),
                        len(stats_data['top_destinations'])
                    ))

                conn.commit()

        except Exception as e:
            self.logger.error(f"Error committing stats batch: {e}")

        finally:
            self._stats_batch.clear()

    def _commit_behavioral_batch(self):
        """Commit batched behavioral features."""
        if not self._behavioral_batch:
            return

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                for behavioral_data in self._behavioral_batch:
                    cursor.execute('''
                        INSERT INTO behavioral_baselines (
                            ip_address, time_window, packet_count, unique_ports,
                            unique_destinations, avg_packet_size, protocol_diversity,
                            time_pattern_score, payload_entropy, connection_frequency,
                            anomaly_score
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        behavioral_data['ip_address'],
                        behavioral_data['time_window'],
                        behavioral_data['packet_count'],
                        behavioral_data['unique_ports'],
                        behavioral_data['unique_destinations'],
                        behavioral_data['avg_packet_size'],
                        behavioral_data['protocol_diversity'],
                        behavioral_data['time_pattern_score'],
                        behavioral_data['payload_entropy'],
                        behavioral_data['connection_frequency'],
                        behavioral_data.get('anomaly_score', 0.0)
                    ))

                conn.commit()

        except Exception as e:
            self.logger.error(f"Error committing behavioral batch: {e}")

        finally:
            self._behavioral_batch.clear()

    def get_threat_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get threat summary for the last N hours."""
        cutoff_time = (datetime.now() - timedelta(hours=hours)).isoformat()

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Total threats by severity
                cursor.execute('''
                    SELECT severity, COUNT(*) as count
                    FROM threat_events
                    WHERE timestamp >= ?
                    GROUP BY severity
                ''', (cutoff_time,))

                severity_counts = {row['severity']: row['count'] for row in cursor.fetchall()}

                # Top attack types
                cursor.execute('''
                    SELECT attack_type, COUNT(*) as count
                    FROM threat_events
                    WHERE timestamp >= ?
                    GROUP BY attack_type
                    ORDER BY count DESC
                    LIMIT 10
                ''', (cutoff_time,))

                attack_types = {row['attack_type']: row['count'] for row in cursor.fetchall()}

                # Top source IPs
                cursor.execute('''
                    SELECT source_ip, COUNT(*) as count
                    FROM threat_events
                    WHERE timestamp >= ?
                    GROUP BY source_ip
                    ORDER BY count DESC
                    LIMIT 10
                ''', (cutoff_time,))

                top_sources = {row['source_ip']: row['count'] for row in cursor.fetchall()}

                return {
                    'time_period_hours': hours,
                    'total_threats': sum(severity_counts.values()),
                    'threats_by_severity': severity_counts,
                    'top_attack_types': attack_types,
                    'top_source_ips': top_sources
                }

        except Exception as e:
            self.logger.error(f"Error getting threat summary: {e}")
            return {}

    def get_network_statistics_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get network statistics summary."""
        cutoff_time = (datetime.now() - timedelta(hours=hours)).isoformat()

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                cursor.execute('''
                    SELECT
                        SUM(total_packets) as total_packets,
                        SUM(total_bytes) as total_bytes,
                        AVG(avg_packet_size) as avg_packet_size,
                        SUM(suspicious_count) as total_suspicious,
                        SUM(threat_count) as total_threats
                    FROM network_statistics
                    WHERE time_window >= ?
                ''', (cutoff_time,))

                result = cursor.fetchone()

                if result:
                    return {
                        'total_packets': result['total_packets'] or 0,
                        'total_bytes': result['total_bytes'] or 0,
                        'avg_packet_size': result['avg_packet_size'] or 0,
                        'total_suspicious': result['total_suspicious'] or 0,
                        'total_threats': result['total_threats'] or 0,
                        'threat_rate_percent': (
                            (result['total_threats'] or 0) / max(1, result['total_packets'] or 1) * 100
                        )
                    }

        except Exception as e:
            self.logger.error(f"Error getting network statistics: {e}")

        return {}

    def cleanup_old_data(self):
        """Clean up old data based on retention policy."""
        cutoff_time = (datetime.now() - timedelta(days=self.retention_days)).isoformat()

        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Clean up old threat events (keep only high-severity ones longer)
                cursor.execute('''
                    DELETE FROM threat_events
                    WHERE timestamp < ? AND severity < 3
                ''', (cutoff_time,))

                # Clean up old behavioral data
                behavioral_cutoff = (datetime.now() - timedelta(days=7)).isoformat()
                cursor.execute('''
                    DELETE FROM behavioral_baselines
                    WHERE time_window < ? AND is_baseline = FALSE
                ''', (behavioral_cutoff,))

                # Clean up old performance metrics
                perf_cutoff = (datetime.now() - timedelta(days=3)).isoformat()
                cursor.execute('''
                    DELETE FROM performance_metrics
                    WHERE timestamp < ?
                ''', (perf_cutoff,))

                conn.commit()
                self.logger.info("Database cleanup completed")

        except Exception as e:
            self.logger.error(f"Error during database cleanup: {e}")

    def get_database_size(self) -> Dict[str, Any]:
        """Get database size and storage information."""
        try:
            db_size = os.path.getsize(self.db_path) / (1024 * 1024)  # MB

            with self.get_connection() as conn:
                cursor = conn.cursor()

                # Count records in each table
                tables = ['threat_events', 'network_statistics', 'behavioral_baselines',
                         'threat_campaigns', 'performance_metrics']

                table_counts = {}
                for table in tables:
                    cursor.execute(f'SELECT COUNT(*) as count FROM {table}')
                    table_counts[table] = cursor.fetchone()['count']

                return {
                    'database_size_mb': round(db_size, 2),
                    'storage_efficiency': 'high' if db_size < self.max_storage_mb else 'low',
                    'table_record_counts': table_counts,
                    'operations_count': self.operations_count
                }

        except Exception as e:
            self.logger.error(f"Error getting database size: {e}")
            return {}

    def _generate_threat_id(self, threat_data: Dict[str, Any]) -> str:
        """Generate unique threat ID."""
        data = f"{threat_data['src_ip']}_{threat_data['dst_ip']}_{threat_data['timestamp']}"
        return hashlib.md5(data.encode()).hexdigest()[:16]

    def store_performance_metrics(self, perf_data: Dict[str, Any]) -> bool:
        """Store system performance metrics."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()

                cursor.execute('''
                    INSERT INTO performance_metrics (
                        timestamp, packets_processed, threats_detected,
                        save_rate_percent, avg_processing_time_ms,
                        memory_usage_mb, disk_usage_mb, queue_sizes
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    perf_data['timestamp'],
                    perf_data['packets_processed'],
                    perf_data['threats_detected'],
                    perf_data['save_rate_percent'],
                    perf_data['avg_processing_time_ms'],
                    perf_data['memory_usage_mb'],
                    perf_data['disk_usage_mb'],
                    perf_data['queue_sizes']
                ))

                conn.commit()
                return True

        except Exception as e:
            self.logger.error(f"Error storing performance metrics: {e}")
            return False

    def force_commit_all_batches(self):
        """Force commit all pending batches (useful during shutdown)."""
        self._commit_threat_batch()
        self._commit_stats_batch()
        self._commit_behavioral_batch()
        self.logger.info("All database batches committed")