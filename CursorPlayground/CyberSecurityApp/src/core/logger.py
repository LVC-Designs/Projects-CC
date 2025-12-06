"""
Centralized Logging System
Educational cybersecurity monitoring tool for log management.
Provides centralized logging, parsing, storage, rotation, and search capabilities.
"""

import os
import json
import gzip
import shutil
import threading
import time
from typing import Dict, List, Any, Optional, Union, Iterator
from datetime import datetime, timedelta
from pathlib import Path
from dataclasses import dataclass, asdict
from collections import deque, defaultdict
import logging
import logging.handlers
import re
import sqlite3
from queue import Queue, Empty
import hashlib

from ..utils.config_manager import ConfigManager


@dataclass
class LogEntry:
    """Standardized log entry format."""
    timestamp: datetime
    level: str
    source: str
    category: str
    message: str
    metadata: Dict[str, Any]
    ip_address: Optional[str] = None
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    hash_id: Optional[str] = None

    def __post_init__(self):
        """Generate hash ID for the log entry."""
        if self.hash_id is None:
            content = f"{self.timestamp}{self.source}{self.message}"
            self.hash_id = hashlib.md5(content.encode()).hexdigest()[:12]

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data['timestamp'] = self.timestamp.isoformat()
        return data

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'LogEntry':
        """Create LogEntry from dictionary."""
        data = data.copy()
        data['timestamp'] = datetime.fromisoformat(data['timestamp'])
        return cls(**data)


class LogProcessor:
    """Processes and analyzes log entries."""

    def __init__(self):
        self.parsers = {
            'apache': self._parse_apache_log,
            'nginx': self._parse_nginx_log,
            'syslog': self._parse_syslog,
            'json': self._parse_json_log,
            'packet': self._parse_packet_log,
            'ids': self._parse_ids_log
        }

        # Common patterns for log parsing
        self.patterns = {
            'ip_address': re.compile(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b'),
            'timestamp': re.compile(r'\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}'),
            'http_status': re.compile(r'\s([1-5][0-9]{2})\s'),
            'user_agent': re.compile(r'"([^"]*)"$'),
            'request_method': re.compile(r'"(GET|POST|PUT|DELETE|HEAD|OPTIONS)'),
        }

    def parse_log_line(self, line: str, log_format: str = 'auto') -> Optional[LogEntry]:
        """
        Parse a single log line into a LogEntry.

        Args:
            line: Raw log line
            log_format: Format hint ('auto', 'apache', 'nginx', etc.)

        Returns:
            Parsed LogEntry or None if parsing fails
        """
        line = line.strip()
        if not line:
            return None

        # Auto-detect format if not specified
        if log_format == 'auto':
            log_format = self._detect_format(line)

        # Use appropriate parser
        parser = self.parsers.get(log_format, self._parse_generic_log)
        return parser(line)

    def _detect_format(self, line: str) -> str:
        """Auto-detect log format from line content."""
        if line.startswith('{') and line.endswith('}'):
            return 'json'
        elif ' - - [' in line and '"' in line:
            return 'apache'
        elif '"' in line and 'HTTP/' in line:
            return 'nginx'
        elif re.match(r'^[A-Z][a-z]{2}\s+\d{1,2}', line):
            return 'syslog'
        else:
            return 'generic'

    def _parse_apache_log(self, line: str) -> Optional[LogEntry]:
        """Parse Apache Common Log Format."""
        # Apache format: IP - - [timestamp] "method path protocol" status size
        pattern = r'(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d+) (\S+)'
        match = re.match(pattern, line)

        if not match:
            return self._parse_generic_log(line)

        ip, timestamp_str, request, status, size = match.groups()

        try:
            timestamp = datetime.strptime(timestamp_str, '%d/%b/%Y:%H:%M:%S %z')
        except ValueError:
            timestamp = datetime.now()

        return LogEntry(
            timestamp=timestamp,
            level='INFO',
            source='apache',
            category='web_access',
            message=f"HTTP {status} - {request}",
            metadata={
                'ip_address': ip,
                'status_code': int(status),
                'request': request,
                'response_size': size,
                'log_format': 'apache'
            },
            ip_address=ip
        )

    def _parse_nginx_log(self, line: str) -> Optional[LogEntry]:
        """Parse Nginx log format."""
        # Similar to Apache but may have different format
        return self._parse_apache_log(line)  # Simplified for now

    def _parse_syslog(self, line: str) -> Optional[LogEntry]:
        """Parse syslog format."""
        # Syslog format: Month Day Time Host Process[PID]: Message
        pattern = r'([A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(\S+)\s+(\S+)(?:\[(\d+)\])?: (.+)'
        match = re.match(pattern, line)

        if not match:
            return self._parse_generic_log(line)

        timestamp_str, host, process, pid, message = match.groups()

        try:
            # Add current year to syslog timestamp
            current_year = datetime.now().year
            timestamp = datetime.strptime(f"{current_year} {timestamp_str}", '%Y %b %d %H:%M:%S')
        except ValueError:
            timestamp = datetime.now()

        return LogEntry(
            timestamp=timestamp,
            level='INFO',
            source='syslog',
            category='system',
            message=message,
            metadata={
                'host': host,
                'process': process,
                'pid': pid,
                'log_format': 'syslog'
            }
        )

    def _parse_json_log(self, line: str) -> Optional[LogEntry]:
        """Parse JSON formatted logs."""
        try:
            data = json.loads(line)
            timestamp = datetime.fromisoformat(data.get('timestamp', datetime.now().isoformat()))

            return LogEntry(
                timestamp=timestamp,
                level=data.get('level', 'INFO'),
                source=data.get('source', 'unknown'),
                category=data.get('category', 'general'),
                message=data.get('message', ''),
                metadata=data.get('metadata', {}),
                ip_address=data.get('ip_address'),
                user_id=data.get('user_id'),
                session_id=data.get('session_id')
            )
        except (json.JSONDecodeError, ValueError):
            return self._parse_generic_log(line)

    def _parse_packet_log(self, line: str) -> Optional[LogEntry]:
        """Parse packet monitoring logs."""
        # Custom format for packet logs
        return self._parse_generic_log(line)

    def _parse_ids_log(self, line: str) -> Optional[LogEntry]:
        """Parse IDS alert logs."""
        # Custom format for IDS logs
        return self._parse_generic_log(line)

    def _parse_generic_log(self, line: str) -> LogEntry:
        """Generic log parser for unrecognized formats."""
        # Extract IP addresses
        ip_match = self.patterns['ip_address'].search(line)
        ip_address = ip_match.group() if ip_match else None

        # Extract timestamp
        timestamp_match = self.patterns['timestamp'].search(line)
        if timestamp_match:
            try:
                timestamp = datetime.strptime(timestamp_match.group(), '%Y-%m-%d %H:%M:%S')
            except ValueError:
                timestamp = datetime.now()
        else:
            timestamp = datetime.now()

        return LogEntry(
            timestamp=timestamp,
            level='INFO',
            source='unknown',
            category='general',
            message=line,
            metadata={'log_format': 'generic'},
            ip_address=ip_address
        )


class LogRotator:
    """Handles log file rotation and archiving."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.max_size = self._parse_size(self.config.get('LOGGING', 'max_log_size'))
        self.backup_count = self.config.getint('LOGGING', 'backup_count')
        self.logger = logging.getLogger(__name__)

    def _parse_size(self, size_str: str) -> int:
        """Parse size string like '100MB' to bytes."""
        if not size_str:
            return 10 * 1024 * 1024  # Default 10MB

        # If it's already a number, return it
        if size_str.isdigit():
            return int(size_str)

        # Parse size with suffix
        size_str = size_str.strip().upper()

        multipliers = {
            'B': 1,
            'K': 1024,
            'KB': 1024,
            'M': 1024 * 1024,
            'MB': 1024 * 1024,
            'G': 1024 * 1024 * 1024,
            'GB': 1024 * 1024 * 1024
        }

        # Find the unit suffix
        for suffix, multiplier in multipliers.items():
            if size_str.endswith(suffix):
                number_part = size_str[:-len(suffix)].strip()
                if number_part.isdigit():
                    return int(number_part) * multiplier

        # If no valid suffix found, try to parse as plain number
        try:
            return int(size_str)
        except ValueError:
            # Return default size if parsing fails
            return 10 * 1024 * 1024  # 10MB default

    def should_rotate(self, file_path: str) -> bool:
        """Check if log file should be rotated."""
        if not os.path.exists(file_path):
            return False

        file_size = os.path.getsize(file_path)
        return file_size >= self.max_size

    def rotate_file(self, file_path: str):
        """Rotate log file with compression."""
        if not os.path.exists(file_path):
            return

        base_path = Path(file_path)
        base_name = base_path.stem
        directory = base_path.parent

        # Remove oldest backup if necessary
        oldest_backup = directory / f"{base_name}.{self.backup_count}.gz"
        if oldest_backup.exists():
            oldest_backup.unlink()

        # Shift existing backups
        for i in range(self.backup_count - 1, 0, -1):
            old_backup = directory / f"{base_name}.{i}.gz"
            new_backup = directory / f"{base_name}.{i + 1}.gz"
            if old_backup.exists():
                old_backup.rename(new_backup)

        # Compress current log file
        new_backup = directory / f"{base_name}.1.gz"
        with open(file_path, 'rb') as f_in:
            with gzip.open(new_backup, 'wb') as f_out:
                shutil.copyfileobj(f_in, f_out)

        # Clear current log file
        open(file_path, 'w').close()

        self.logger.info(f"Rotated log file: {file_path}")


class LogSearcher:
    """Provides log search and filtering capabilities."""

    def __init__(self):
        self.index = defaultdict(list)  # Simple in-memory index

    def build_index(self, log_entries: List[LogEntry]):
        """Build search index from log entries."""
        self.index.clear()

        for i, entry in enumerate(log_entries):
            # Index by various fields
            words = entry.message.lower().split()
            for word in words:
                self.index[word].append(i)

            # Index by IP address
            if entry.ip_address:
                self.index[entry.ip_address].append(i)

            # Index by source
            self.index[entry.source.lower()].append(i)

            # Index by level
            self.index[entry.level.lower()].append(i)

    def search(self, query: str, log_entries: List[LogEntry]) -> List[LogEntry]:
        """
        Search log entries using query.

        Args:
            query: Search query
            log_entries: List of log entries to search

        Returns:
            Filtered log entries matching query
        """
        query = query.lower().strip()

        if not query:
            return log_entries

        # Simple text search in message
        results = []
        for entry in log_entries:
            if (query in entry.message.lower() or
                query in entry.source.lower() or
                query in entry.level.lower() or
                (entry.ip_address and query in entry.ip_address)):
                results.append(entry)

        return results

    def filter_by_criteria(self, log_entries: List[LogEntry], **criteria) -> List[LogEntry]:
        """
        Filter log entries by various criteria.

        Args:
            log_entries: List of log entries to filter
            **criteria: Filter criteria (level, source, start_time, end_time, etc.)

        Returns:
            Filtered log entries
        """
        results = log_entries

        # Filter by level
        if 'level' in criteria:
            level = criteria['level'].upper()
            results = [entry for entry in results if entry.level == level]

        # Filter by source
        if 'source' in criteria:
            source = criteria['source'].lower()
            results = [entry for entry in results if entry.source.lower() == source]

        # Filter by time range
        if 'start_time' in criteria:
            start_time = criteria['start_time']
            if isinstance(start_time, str):
                start_time = datetime.fromisoformat(start_time)
            results = [entry for entry in results if entry.timestamp >= start_time]

        if 'end_time' in criteria:
            end_time = criteria['end_time']
            if isinstance(end_time, str):
                end_time = datetime.fromisoformat(end_time)
            results = [entry for entry in results if entry.timestamp <= end_time]

        # Filter by IP address
        if 'ip_address' in criteria:
            ip_address = criteria['ip_address']
            results = [entry for entry in results if entry.ip_address == ip_address]

        # Filter by category
        if 'category' in criteria:
            category = criteria['category'].lower()
            results = [entry for entry in results if entry.category.lower() == category]

        return results


class SecurityLogManager:
    """
    Centralized security log management system.
    Handles collection, processing, storage, and retrieval of security logs.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.processor = LogProcessor()
        self.rotator = LogRotator(config_manager)
        self.searcher = LogSearcher()

        # Configuration
        self.log_file = self.config.get('LOGGING', 'log_file')
        self.log_level = self.config.get('LOGGING', 'log_level')
        self.log_format = self.config.get('LOGGING', 'log_format')

        # Ensure log directory exists
        os.makedirs(os.path.dirname(self.log_file), exist_ok=True)

        # Setup Python logging
        self._setup_python_logging()

        # In-memory storage for recent logs
        self.recent_logs = deque(maxlen=10000)
        self.log_queue = Queue()

        # Background processing
        self.is_running = False
        self.processor_thread = None

        # Callbacks for real-time log processing
        self.log_callbacks = []

        # Statistics
        self.stats = defaultdict(int)

        self.logger = logging.getLogger(__name__)

    def _setup_python_logging(self):
        """Setup Python logging configuration."""
        # Create custom logger
        self.app_logger = logging.getLogger('cybersec_monitor')
        self.app_logger.setLevel(getattr(logging, self.log_level))

        # Create file handler with rotation
        handler = logging.handlers.RotatingFileHandler(
            self.log_file,
            maxBytes=self.rotator.max_size,
            backupCount=self.rotator.backup_count
        )

        # Create formatter
        formatter = logging.Formatter(self.log_format)
        handler.setFormatter(formatter)

        # Add handler to logger
        self.app_logger.addHandler(handler)

    def start(self):
        """Start the log management system."""
        self.is_running = True
        self.processor_thread = threading.Thread(target=self._process_logs, daemon=True)
        self.processor_thread.start()
        self.logger.info("Security Log Manager started")

    def stop(self):
        """Stop the log management system."""
        self.is_running = False
        if self.processor_thread and self.processor_thread.is_alive():
            self.processor_thread.join(timeout=5)
        self.logger.info("Security Log Manager stopped")

    def _process_logs(self):
        """Background thread for processing queued logs."""
        while self.is_running:
            try:
                # Process queued log entries
                log_entry = self.log_queue.get(timeout=1)
                self._store_log_entry(log_entry)

                # Call callbacks
                for callback in self.log_callbacks:
                    try:
                        callback(log_entry)
                    except Exception as e:
                        self.logger.error(f"Error in log callback: {e}")

                self.log_queue.task_done()

            except Empty:
                continue
            except Exception as e:
                self.logger.error(f"Error processing log: {e}")

    def _store_log_entry(self, log_entry: LogEntry):
        """Store log entry in memory and persistent storage."""
        # Add to recent logs
        self.recent_logs.append(log_entry)

        # Update statistics
        self.stats['total_logs'] += 1
        self.stats[f'level_{log_entry.level}'] += 1
        self.stats[f'source_{log_entry.source}'] += 1

        # Write to Python logger
        self.app_logger.log(
            getattr(logging, log_entry.level, logging.INFO),
            f"[{log_entry.source}:{log_entry.category}] {log_entry.message}"
        )

        # Check for log rotation
        if self.rotator.should_rotate(self.log_file):
            self.rotator.rotate_file(self.log_file)

    def log(self, level: str, source: str, category: str, message: str,
            metadata: Optional[Dict[str, Any]] = None, **kwargs):
        """
        Log a security event.

        Args:
            level: Log level (DEBUG, INFO, WARNING, ERROR, CRITICAL)
            source: Source of the log (packet_sniffer, ids, web_server, etc.)
            category: Category of event (network, authentication, system, etc.)
            message: Log message
            metadata: Additional metadata
            **kwargs: Additional fields (ip_address, user_id, etc.)
        """
        log_entry = LogEntry(
            timestamp=datetime.now(),
            level=level.upper(),
            source=source,
            category=category,
            message=message,
            metadata=metadata or {},
            **kwargs
        )

        # Queue for background processing
        self.log_queue.put(log_entry)

    def add_log_callback(self, callback):
        """Add callback for real-time log processing."""
        self.log_callbacks.append(callback)

    def remove_log_callback(self, callback):
        """Remove log callback."""
        if callback in self.log_callbacks:
            self.log_callbacks.remove(callback)

    def search_logs(self, query: str, limit: int = 100) -> List[LogEntry]:
        """Search logs by query."""
        recent_logs_list = list(self.recent_logs)
        results = self.searcher.search(query, recent_logs_list)
        return results[-limit:] if limit else results

    def filter_logs(self, limit: int = 100, **criteria) -> List[LogEntry]:
        """Filter logs by criteria."""
        recent_logs_list = list(self.recent_logs)
        results = self.searcher.filter_by_criteria(recent_logs_list, **criteria)
        return results[-limit:] if limit else results

    def get_recent_logs(self, limit: int = 100) -> List[LogEntry]:
        """Get recent log entries."""
        return list(self.recent_logs)[-limit:]

    def get_log_statistics(self) -> Dict[str, Any]:
        """Get log statistics."""
        return {
            'total_logs': len(self.recent_logs),
            'stats': dict(self.stats),
            'queue_size': self.log_queue.qsize(),
            'is_running': self.is_running,
            'log_file': self.log_file,
            'log_file_size': os.path.getsize(self.log_file) if os.path.exists(self.log_file) else 0
        }

    def import_log_file(self, file_path: str, log_format: str = 'auto') -> int:
        """
        Import logs from external file.

        Args:
            file_path: Path to log file
            log_format: Format hint for parsing

        Returns:
            Number of log entries imported
        """
        imported_count = 0

        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as file:
                for line in file:
                    log_entry = self.processor.parse_log_line(line.strip(), log_format)
                    if log_entry:
                        self.log_queue.put(log_entry)
                        imported_count += 1

            self.logger.info(f"Imported {imported_count} log entries from {file_path}")

        except Exception as e:
            self.logger.error(f"Error importing log file {file_path}: {e}")

        return imported_count

    def export_logs(self, file_path: str, format_type: str = 'json', **filter_criteria) -> int:
        """
        Export logs to file.

        Args:
            file_path: Output file path
            format_type: Export format ('json', 'csv', 'txt')
            **filter_criteria: Filter criteria for export

        Returns:
            Number of log entries exported
        """
        logs = self.filter_logs(**filter_criteria) if filter_criteria else list(self.recent_logs)
        exported_count = 0

        try:
            if format_type == 'json':
                with open(file_path, 'w') as file:
                    for log_entry in logs:
                        json.dump(log_entry.to_dict(), file)
                        file.write('\n')
                        exported_count += 1

            elif format_type == 'csv':
                import csv
                with open(file_path, 'w', newline='') as file:
                    if logs:
                        writer = csv.DictWriter(file, fieldnames=logs[0].to_dict().keys())
                        writer.writeheader()
                        for log_entry in logs:
                            writer.writerow(log_entry.to_dict())
                            exported_count += 1

            elif format_type == 'txt':
                with open(file_path, 'w') as file:
                    for log_entry in logs:
                        file.write(f"{log_entry.timestamp} [{log_entry.level}] {log_entry.source}: {log_entry.message}\n")
                        exported_count += 1

            self.logger.info(f"Exported {exported_count} log entries to {file_path}")

        except Exception as e:
            self.logger.error(f"Error exporting logs to {file_path}: {e}")

        return exported_count