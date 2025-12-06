"""
Configuration Management System
Advanced configuration handling for cybersecurity monitoring application.
Supports environment-based configs, hot reloading, and secure credential management.
"""

import os
import configparser
import json
import threading
import time
from typing import Dict, Any, Optional, Union, List
from pathlib import Path
from datetime import datetime
import logging
from cryptography.fernet import Fernet
import base64


class ConfigManager:
    """
    Advanced configuration manager with hot reloading and encryption support.
    """

    def __init__(self, config_path: str = "config/config.ini",
                 environment: str = None):
        self.config_path = config_path
        self.environment = environment or os.getenv('CYBERSEC_ENV', 'development')
        self.config = configparser.ConfigParser()
        self.encrypted_keys = set()
        self.hot_reload = True
        self.reload_interval = 5  # seconds
        self.last_modified = 0
        self.callbacks = []
        self._lock = threading.Lock()
        self.logger = logging.getLogger(__name__)

        # Initialize encryption key
        self.encryption_key = self._get_or_create_key()

        # Load initial configuration
        self.load_config()

        # Start hot reload thread if enabled
        if self.hot_reload:
            self._start_hot_reload()

    def _get_or_create_key(self) -> bytes:
        """Get or create encryption key for sensitive configuration values."""
        key_file = Path("config/.encryption_key")

        if key_file.exists():
            with open(key_file, 'rb') as f:
                return f.read()
        else:
            # Create new key
            key = Fernet.generate_key()
            key_file.parent.mkdir(exist_ok=True)
            with open(key_file, 'wb') as f:
                f.write(key)
            # Secure the key file (Unix only)
            if hasattr(os, 'chmod'):
                os.chmod(key_file, 0o600)
            return key

    def _start_hot_reload(self):
        """Start background thread for configuration hot reloading."""
        def reload_watcher():
            while self.hot_reload:
                try:
                    if os.path.exists(self.config_path):
                        current_modified = os.path.getmtime(self.config_path)
                        if current_modified > self.last_modified:
                            self.logger.info("Configuration file changed, reloading...")
                            self.load_config()
                            self._notify_callbacks()
                    time.sleep(self.reload_interval)
                except Exception as e:
                    self.logger.error(f"Error in config hot reload: {e}")
                    time.sleep(self.reload_interval)

        thread = threading.Thread(target=reload_watcher, daemon=True)
        thread.start()

    def load_config(self):
        """Load configuration from file with environment override support."""
        with self._lock:
            try:
                if not os.path.exists(self.config_path):
                    self.logger.warning(f"Config file not found: {self.config_path}")
                    return

                self.config.read(self.config_path)
                self.last_modified = os.path.getmtime(self.config_path)

                # Load environment-specific overrides
                env_config_path = f"config/config.{self.environment}.ini"
                if os.path.exists(env_config_path):
                    self.config.read(env_config_path)
                    self.logger.info(f"Loaded environment config: {env_config_path}")

                # Override with environment variables
                self._load_env_overrides()

                self.logger.info("Configuration loaded successfully")

            except Exception as e:
                self.logger.error(f"Error loading configuration: {e}")

    def _load_env_overrides(self):
        """Load configuration overrides from environment variables."""
        # Format: CYBERSEC_SECTION_KEY=value
        prefix = "CYBERSEC_"
        for key, value in os.environ.items():
            if key.startswith(prefix):
                # Parse section and key from environment variable
                config_key = key[len(prefix):]
                parts = config_key.split('_', 1)
                if len(parts) == 2:
                    section, option = parts
                    if not self.config.has_section(section):
                        self.config.add_section(section)
                    self.config.set(section, option, value)

    def get(self, section: str, option: str, fallback: str = None) -> str:
        """Get configuration value with fallback."""
        try:
            value = self.config.get(section, option, fallback=fallback)

            # Decrypt if this is an encrypted key
            if f"{section}.{option}" in self.encrypted_keys and value:
                return self._decrypt_value(value)

            return value
        except (configparser.NoSectionError, configparser.NoOptionError):
            return fallback

    def getint(self, section: str, option: str, fallback: int = 0) -> int:
        """Get integer configuration value."""
        try:
            return self.config.getint(section, option, fallback=fallback)
        except (configparser.NoSectionError, configparser.NoOptionError, ValueError):
            return fallback

    def getfloat(self, section: str, option: str, fallback: float = 0.0) -> float:
        """Get float configuration value."""
        try:
            return self.config.getfloat(section, option, fallback=fallback)
        except (configparser.NoSectionError, configparser.NoOptionError, ValueError):
            return fallback

    def getboolean(self, section: str, option: str, fallback: bool = False) -> bool:
        """Get boolean configuration value."""
        try:
            return self.config.getboolean(section, option, fallback=fallback)
        except (configparser.NoSectionError, configparser.NoOptionError, ValueError):
            return fallback

    def getlist(self, section: str, option: str, fallback: List[str] = None) -> List[str]:
        """Get list configuration value (comma-separated)."""
        value = self.get(section, option)
        if value:
            return [item.strip() for item in value.split(',')]
        return fallback or []

    def getjson(self, section: str, option: str, fallback: Dict[str, Any] = None) -> Dict[str, Any]:
        """Get JSON configuration value."""
        value = self.get(section, option)
        if value:
            try:
                return json.loads(value)
            except json.JSONDecodeError:
                self.logger.error(f"Invalid JSON in {section}.{option}")
        return fallback or {}

    def set(self, section: str, option: str, value: str, encrypt: bool = False):
        """Set configuration value."""
        with self._lock:
            if not self.config.has_section(section):
                self.config.add_section(section)

            # Encrypt sensitive values
            if encrypt:
                value = self._encrypt_value(value)
                self.encrypted_keys.add(f"{section}.{option}")

            self.config.set(section, option, str(value))

    def _encrypt_value(self, value: str) -> str:
        """Encrypt sensitive configuration value."""
        fernet = Fernet(self.encryption_key)
        encrypted = fernet.encrypt(value.encode())
        return base64.b64encode(encrypted).decode()

    def _decrypt_value(self, encrypted_value: str) -> str:
        """Decrypt configuration value."""
        try:
            fernet = Fernet(self.encryption_key)
            decoded = base64.b64decode(encrypted_value.encode())
            return fernet.decrypt(decoded).decode()
        except Exception as e:
            self.logger.error(f"Error decrypting configuration value: {e}")
            return encrypted_value

    def save_config(self, backup: bool = True):
        """Save current configuration to file."""
        with self._lock:
            try:
                if backup and os.path.exists(self.config_path):
                    backup_path = f"{self.config_path}.backup_{int(time.time())}"
                    import shutil
                    shutil.copy2(self.config_path, backup_path)

                with open(self.config_path, 'w') as f:
                    self.config.write(f)

                self.last_modified = os.path.getmtime(self.config_path)
                self.logger.info("Configuration saved successfully")

            except Exception as e:
                self.logger.error(f"Error saving configuration: {e}")

    def add_change_callback(self, callback):
        """Add callback for configuration changes."""
        self.callbacks.append(callback)

    def remove_change_callback(self, callback):
        """Remove configuration change callback."""
        if callback in self.callbacks:
            self.callbacks.remove(callback)

    def _notify_callbacks(self):
        """Notify all registered callbacks of configuration changes."""
        for callback in self.callbacks:
            try:
                callback(self)
            except Exception as e:
                self.logger.error(f"Error in config change callback: {e}")

    def get_all_sections(self) -> List[str]:
        """Get all configuration sections."""
        return self.config.sections()

    def get_section(self, section: str) -> Dict[str, str]:
        """Get all options in a section."""
        if self.config.has_section(section):
            return dict(self.config.items(section))
        return {}

    def validate_config(self) -> Dict[str, List[str]]:
        """Validate configuration and return any errors."""
        errors = {}

        # Required sections and their required options
        required_config = {
            'NETWORK': ['interface', 'packet_count', 'timeout'],
            'IDS': ['port_scan_threshold', 'port_scan_window'],
            'LOGGING': ['log_level', 'log_file'],
            'DATABASE': ['db_path'],
            'WEB': ['host', 'port', 'secret_key']
        }

        for section, options in required_config.items():
            section_errors = []

            if not self.config.has_section(section):
                section_errors.append(f"Missing section: {section}")
            else:
                for option in options:
                    if not self.config.has_option(section, option):
                        section_errors.append(f"Missing option: {option}")

            if section_errors:
                errors[section] = section_errors

        # Validate specific values
        if self.get('WEB', 'secret_key') == 'your-secret-key-change-this':
            if 'WEB' not in errors:
                errors['WEB'] = []
            errors['WEB'].append("Default secret key should be changed")

        return errors

    def export_config(self, format_type: str = 'json') -> str:
        """Export configuration in specified format."""
        if format_type == 'json':
            config_dict = {}
            for section in self.config.sections():
                config_dict[section] = dict(self.config.items(section))
            return json.dumps(config_dict, indent=2)

        elif format_type == 'ini':
            import io
            output = io.StringIO()
            self.config.write(output)
            return output.getvalue()

        else:
            raise ValueError(f"Unsupported export format: {format_type}")

    def import_config(self, config_data: str, format_type: str = 'json'):
        """Import configuration from string data."""
        with self._lock:
            if format_type == 'json':
                data = json.loads(config_data)
                for section, options in data.items():
                    if not self.config.has_section(section):
                        self.config.add_section(section)
                    for option, value in options.items():
                        self.config.set(section, option, str(value))

            elif format_type == 'ini':
                import io
                self.config.read_string(config_data)

            else:
                raise ValueError(f"Unsupported import format: {format_type}")

    def get_config_info(self) -> Dict[str, Any]:
        """Get configuration metadata and statistics."""
        return {
            'config_path': self.config_path,
            'environment': self.environment,
            'last_modified': datetime.fromtimestamp(self.last_modified).isoformat(),
            'hot_reload_enabled': self.hot_reload,
            'sections_count': len(self.config.sections()),
            'encrypted_keys_count': len(self.encrypted_keys),
            'total_options': sum(len(self.config.options(section)) for section in self.config.sections())
        }