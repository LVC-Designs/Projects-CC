"""
Advanced Behavioral Analytics Engine
Sophisticated ML-based system for detecting anomalous network behavior patterns.
Implements unsupervised learning, statistical analysis, and behavioral profiling.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional, Tuple, Union
from collections import defaultdict, deque
from datetime import datetime, timedelta
import threading
import time
import logging
import json
import pickle
import hashlib
from dataclasses import dataclass, asdict
from pathlib import Path

try:
    from sklearn.ensemble import IsolationForest
    from sklearn.preprocessing import StandardScaler, MinMaxScaler
    from sklearn.cluster import DBSCAN
    from sklearn.decomposition import PCA
    from sklearn.covariance import EllipticEnvelope
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False
    logging.warning("Scikit-learn not available. Install with: pip install scikit-learn")

from ..utils.config_manager import ConfigManager


@dataclass
class BehaviorProfile:
    """Network entity behavior profile."""
    entity_id: str
    entity_type: str  # ip, user, service, etc.
    baseline_features: Dict[str, float]
    statistical_features: Dict[str, Dict[str, float]]  # mean, std, min, max
    temporal_patterns: Dict[str, List[float]]
    anomaly_score: float = 0.0
    confidence: float = 0.0
    last_updated: datetime = None
    sample_count: int = 0

    def __post_init__(self):
        if self.last_updated is None:
            self.last_updated = datetime.now()


@dataclass
class BehavioralAnomaly:
    """Detected behavioral anomaly."""
    timestamp: datetime
    entity_id: str
    entity_type: str
    anomaly_type: str
    severity: str  # low, medium, high, critical
    confidence: float
    deviation_score: float
    baseline_features: Dict[str, float]
    current_features: Dict[str, float]
    description: str
    evidence: Dict[str, Any]


class FeatureExtractor:
    """Extracts behavioral features from network events."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)

    def extract_ip_features(self, events: List[Dict[str, Any]], ip_address: str) -> Dict[str, float]:
        """Extract behavioral features for an IP address."""
        if not events:
            return {}

        # Filter events for this IP
        ip_events = [e for e in events if e.get('src_ip') == ip_address or e.get('dst_ip') == ip_address]

        if not ip_events:
            return {}

        features = {}

        # Temporal features
        timestamps = [e.get('timestamp', datetime.now()) for e in ip_events]
        if len(timestamps) > 1:
            intervals = [(timestamps[i] - timestamps[i-1]).total_seconds()
                        for i in range(1, len(timestamps))]
            features['avg_interval'] = np.mean(intervals) if intervals else 0
            features['std_interval'] = np.std(intervals) if len(intervals) > 1 else 0
            features['max_interval'] = max(intervals) if intervals else 0
            features['min_interval'] = min(intervals) if intervals else 0

        # Volume features
        features['total_events'] = len(ip_events)
        features['events_per_hour'] = len(ip_events) / max(1, (timestamps[-1] - timestamps[0]).total_seconds() / 3600)

        # Protocol distribution
        protocols = [e.get('protocols', []) for e in ip_events]
        protocol_counts = defaultdict(int)
        for proto_list in protocols:
            for proto in proto_list if isinstance(proto_list, list) else [proto_list]:
                protocol_counts[proto] += 1

        total_protocols = sum(protocol_counts.values())
        for proto, count in protocol_counts.items():
            features[f'protocol_{proto.lower()}_ratio'] = count / max(1, total_protocols)

        # Port features
        dst_ports = [e.get('dst_port') for e in ip_events if e.get('dst_port')]
        if dst_ports:
            features['unique_dst_ports'] = len(set(dst_ports))
            features['avg_dst_port'] = np.mean(dst_ports)
            features['std_dst_port'] = np.std(dst_ports) if len(dst_ports) > 1 else 0

        # Packet size features
        sizes = [e.get('size', 0) for e in ip_events]
        if sizes:
            features['avg_packet_size'] = np.mean(sizes)
            features['std_packet_size'] = np.std(sizes) if len(sizes) > 1 else 0
            features['max_packet_size'] = max(sizes)
            features['total_bytes'] = sum(sizes)

        # Behavioral indicators
        features['suspicious_events'] = sum(1 for e in ip_events if e.get('suspicious', False))
        features['suspicious_ratio'] = features['suspicious_events'] / max(1, len(ip_events))

        # Time-of-day patterns
        hours = [e.get('timestamp', datetime.now()).hour for e in ip_events]
        hour_distribution = [hours.count(h) for h in range(24)]
        features['peak_hour'] = hour_distribution.index(max(hour_distribution))
        features['hour_entropy'] = self._calculate_entropy(hour_distribution)

        return features

    def extract_connection_features(self, events: List[Dict[str, Any]]) -> Dict[str, float]:
        """Extract features from connection patterns."""
        if not events:
            return {}

        features = {}

        # Connection diversity
        src_ips = set(e.get('src_ip') for e in events if e.get('src_ip'))
        dst_ips = set(e.get('dst_ip') for e in events if e.get('dst_ip'))
        dst_ports = set(e.get('dst_port') for e in events if e.get('dst_port'))

        features['unique_src_ips'] = len(src_ips)
        features['unique_dst_ips'] = len(dst_ips)
        features['unique_dst_ports'] = len(dst_ports)

        # Connection patterns
        if len(events) > 1:
            # Calculate connection fan-out (one source to many destinations)
            src_to_dst = defaultdict(set)
            for event in events:
                if event.get('src_ip') and event.get('dst_ip'):
                    src_to_dst[event['src_ip']].add(event['dst_ip'])

            fan_outs = [len(destinations) for destinations in src_to_dst.values()]
            features['max_fan_out'] = max(fan_outs) if fan_outs else 0
            features['avg_fan_out'] = np.mean(fan_outs) if fan_outs else 0

        return features

    def _calculate_entropy(self, distribution: List[int]) -> float:
        """Calculate Shannon entropy of a distribution."""
        total = sum(distribution)
        if total == 0:
            return 0.0

        probabilities = [count / total for count in distribution if count > 0]
        return -sum(p * np.log2(p) for p in probabilities)


class AnomalyDetector:
    """Advanced anomaly detection using multiple ML algorithms."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.logger = logging.getLogger(__name__)

        # Model parameters
        self.contamination = 0.1  # Expected fraction of outliers
        self.models = {}
        self.scalers = {}
        self.trained = False

        # Initialize models if ML is available
        if ML_AVAILABLE:
            self._initialize_models()
        else:
            self.logger.warning("ML libraries not available. Using statistical methods only.")

    def _initialize_models(self):
        """Initialize ML models for anomaly detection."""
        # Isolation Forest - good for high-dimensional data
        self.models['isolation_forest'] = IsolationForest(
            contamination=self.contamination,
            random_state=42,
            n_estimators=100
        )

        # Elliptic Envelope - assumes Gaussian distribution
        self.models['elliptic_envelope'] = EllipticEnvelope(
            contamination=self.contamination,
            random_state=42
        )

        # One-Class SVM would go here if available
        # Local Outlier Factor would go here if available

        # Initialize scalers
        self.scalers['standard'] = StandardScaler()
        self.scalers['minmax'] = MinMaxScaler()

    def train_models(self, features_data: List[Dict[str, float]]) -> bool:
        """Train anomaly detection models on baseline data."""
        if not ML_AVAILABLE or not features_data:
            return False

        try:
            # Convert to DataFrame
            df = pd.DataFrame(features_data)
            df = df.fillna(0)  # Handle missing values

            if df.empty or len(df) < 10:  # Need minimum samples
                self.logger.warning("Insufficient data for model training")
                return False

            # Fit scalers
            self.scalers['standard'].fit(df.values)
            self.scalers['minmax'].fit(df.values)

            # Scale data
            scaled_data = self.scalers['standard'].transform(df.values)

            # Train models
            for name, model in self.models.items():
                try:
                    model.fit(scaled_data)
                    self.logger.info(f"Trained {name} model with {len(df)} samples")
                except Exception as e:
                    self.logger.error(f"Error training {name} model: {e}")

            self.trained = True
            return True

        except Exception as e:
            self.logger.error(f"Error training anomaly detection models: {e}")
            return False

    def detect_anomalies(self, features: Dict[str, float],
                        entity_id: str, entity_type: str) -> List[BehavioralAnomaly]:
        """Detect anomalies in feature data."""
        anomalies = []

        if not features:
            return anomalies

        # Statistical anomaly detection (always available)
        statistical_anomalies = self._detect_statistical_anomalies(features, entity_id, entity_type)
        anomalies.extend(statistical_anomalies)

        # ML-based detection
        if ML_AVAILABLE and self.trained:
            ml_anomalies = self._detect_ml_anomalies(features, entity_id, entity_type)
            anomalies.extend(ml_anomalies)

        return anomalies

    def _detect_statistical_anomalies(self, features: Dict[str, float],
                                    entity_id: str, entity_type: str) -> List[BehavioralAnomaly]:
        """Statistical anomaly detection using z-scores and percentiles."""
        anomalies = []

        # Simple threshold-based detection
        thresholds = {
            'events_per_hour': 100,
            'unique_dst_ports': 50,
            'suspicious_ratio': 0.1,
            'max_fan_out': 20
        }

        for feature, value in features.items():
            if feature in thresholds and value > thresholds[feature]:
                anomaly = BehavioralAnomaly(
                    timestamp=datetime.now(),
                    entity_id=entity_id,
                    entity_type=entity_type,
                    anomaly_type='threshold_exceeded',
                    severity='medium',
                    confidence=0.7,
                    deviation_score=value / thresholds[feature],
                    baseline_features={'threshold': thresholds[feature]},
                    current_features={feature: value},
                    description=f"Feature {feature} exceeded threshold: {value} > {thresholds[feature]}",
                    evidence={'feature': feature, 'value': value, 'threshold': thresholds[feature]}
                )
                anomalies.append(anomaly)

        return anomalies

    def _detect_ml_anomalies(self, features: Dict[str, float],
                           entity_id: str, entity_type: str) -> List[BehavioralAnomaly]:
        """ML-based anomaly detection."""
        anomalies = []

        try:
            # Convert features to array
            feature_names = sorted(features.keys())
            feature_values = [features.get(name, 0) for name in feature_names]
            feature_array = np.array(feature_values).reshape(1, -1)

            # Scale features
            scaled_features = self.scalers['standard'].transform(feature_array)

            # Run through each model
            for model_name, model in self.models.items():
                try:
                    # Predict anomaly
                    prediction = model.predict(scaled_features)[0]
                    decision_score = model.decision_function(scaled_features)[0]

                    if prediction == -1:  # Anomaly detected
                        # Calculate severity based on decision score
                        severity = self._calculate_severity(decision_score, model_name)
                        confidence = min(abs(decision_score), 1.0)

                        anomaly = BehavioralAnomaly(
                            timestamp=datetime.now(),
                            entity_id=entity_id,
                            entity_type=entity_type,
                            anomaly_type=f'ml_{model_name}',
                            severity=severity,
                            confidence=confidence,
                            deviation_score=abs(decision_score),
                            baseline_features={},
                            current_features=features,
                            description=f"ML anomaly detected by {model_name}",
                            evidence={
                                'model': model_name,
                                'decision_score': float(decision_score),
                                'features': features
                            }
                        )
                        anomalies.append(anomaly)

                except Exception as e:
                    self.logger.error(f"Error in {model_name} prediction: {e}")

        except Exception as e:
            self.logger.error(f"Error in ML anomaly detection: {e}")

        return anomalies

    def _calculate_severity(self, decision_score: float, model_name: str) -> str:
        """Calculate severity based on model decision score."""
        abs_score = abs(decision_score)

        if abs_score > 0.8:
            return 'critical'
        elif abs_score > 0.6:
            return 'high'
        elif abs_score > 0.4:
            return 'medium'
        else:
            return 'low'


class BehavioralProfiler:
    """Builds and maintains behavioral profiles for network entities."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.logger = logging.getLogger(__name__)
        self.profiles = {}  # entity_id -> BehaviorProfile
        self.feature_extractor = FeatureExtractor()
        self.anomaly_detector = AnomalyDetector(config_manager)
        self._lock = threading.Lock()

        # Configuration
        self.profile_window_hours = 24
        self.min_samples_for_profile = 10
        self.update_interval_minutes = 15

    def update_profile(self, entity_id: str, entity_type: str,
                      events: List[Dict[str, Any]]) -> Optional[BehaviorProfile]:
        """Update behavioral profile for an entity."""
        with self._lock:
            try:
                # Extract features based on entity type
                if entity_type == 'ip':
                    features = self.feature_extractor.extract_ip_features(events, entity_id)
                elif entity_type == 'connection':
                    features = self.feature_extractor.extract_connection_features(events)
                else:
                    self.logger.warning(f"Unknown entity type: {entity_type}")
                    return None

                if not features:
                    return None

                # Get or create profile
                if entity_id not in self.profiles:
                    self.profiles[entity_id] = BehaviorProfile(
                        entity_id=entity_id,
                        entity_type=entity_type,
                        baseline_features={},
                        statistical_features={},
                        temporal_patterns={}
                    )

                profile = self.profiles[entity_id]

                # Update statistical features
                self._update_statistical_features(profile, features)

                # Update temporal patterns
                self._update_temporal_patterns(profile, events)

                # Calculate anomaly score
                anomalies = self.anomaly_detector.detect_anomalies(features, entity_id, entity_type)
                if anomalies:
                    profile.anomaly_score = max(a.deviation_score for a in anomalies)
                    profile.confidence = max(a.confidence for a in anomalies)

                profile.last_updated = datetime.now()
                profile.sample_count += len(events)

                return profile

            except Exception as e:
                self.logger.error(f"Error updating profile for {entity_id}: {e}")
                return None

    def _update_statistical_features(self, profile: BehaviorProfile, new_features: Dict[str, float]):
        """Update statistical features using incremental calculation."""
        for feature_name, value in new_features.items():
            if feature_name not in profile.statistical_features:
                profile.statistical_features[feature_name] = {
                    'mean': value,
                    'std': 0.0,
                    'min': value,
                    'max': value,
                    'count': 1,
                    'sum': value,
                    'sum_sq': value * value
                }
            else:
                stats = profile.statistical_features[feature_name]

                # Incremental statistics update
                old_count = stats['count']
                new_count = old_count + 1

                # Update sum and sum of squares
                stats['sum'] += value
                stats['sum_sq'] += value * value
                stats['count'] = new_count

                # Update mean
                stats['mean'] = stats['sum'] / new_count

                # Update std (using Welford's online algorithm)
                if new_count > 1:
                    variance = (stats['sum_sq'] - (stats['sum'] * stats['sum']) / new_count) / (new_count - 1)
                    stats['std'] = np.sqrt(max(0, variance))

                # Update min/max
                stats['min'] = min(stats['min'], value)
                stats['max'] = max(stats['max'], value)

            # Update baseline (use current mean as baseline)
            profile.baseline_features[feature_name] = profile.statistical_features[feature_name]['mean']

    def _update_temporal_patterns(self, profile: BehaviorProfile, events: List[Dict[str, Any]]):
        """Update temporal patterns in the profile."""
        if not events:
            return

        # Hour-of-day pattern
        hour_counts = defaultdict(int)
        for event in events:
            timestamp = event.get('timestamp', datetime.now())
            hour_counts[timestamp.hour] += 1

        if 'hourly' not in profile.temporal_patterns:
            profile.temporal_patterns['hourly'] = [0] * 24

        # Update hourly pattern with exponential moving average
        alpha = 0.1  # Smoothing factor
        for hour, count in hour_counts.items():
            old_value = profile.temporal_patterns['hourly'][hour]
            profile.temporal_patterns['hourly'][hour] = alpha * count + (1 - alpha) * old_value

    def get_profile(self, entity_id: str) -> Optional[BehaviorProfile]:
        """Get behavioral profile for an entity."""
        return self.profiles.get(entity_id)

    def get_all_profiles(self) -> Dict[str, BehaviorProfile]:
        """Get all behavioral profiles."""
        return self.profiles.copy()

    def detect_profile_anomalies(self, entity_id: str,
                                current_features: Dict[str, float]) -> List[BehavioralAnomaly]:
        """Detect anomalies by comparing current features against profile."""
        profile = self.get_profile(entity_id)
        if not profile or not profile.baseline_features:
            return []

        anomalies = []

        # Compare current features against baseline
        for feature_name, current_value in current_features.items():
            if feature_name in profile.statistical_features:
                stats = profile.statistical_features[feature_name]
                mean = stats['mean']
                std = stats['std']

                # Calculate z-score
                if std > 0:
                    z_score = abs((current_value - mean) / std)

                    # Anomaly if z-score > threshold
                    if z_score > 3.0:  # 3-sigma rule
                        severity = 'high' if z_score > 4.0 else 'medium'

                        anomaly = BehavioralAnomaly(
                            timestamp=datetime.now(),
                            entity_id=entity_id,
                            entity_type=profile.entity_type,
                            anomaly_type='profile_deviation',
                            severity=severity,
                            confidence=min(z_score / 5.0, 1.0),
                            deviation_score=z_score,
                            baseline_features={feature_name: mean},
                            current_features={feature_name: current_value},
                            description=f"Feature {feature_name} deviates from profile: z-score={z_score:.2f}",
                            evidence={
                                'feature': feature_name,
                                'z_score': z_score,
                                'baseline_mean': mean,
                                'baseline_std': std,
                                'current_value': current_value
                            }
                        )
                        anomalies.append(anomaly)

        return anomalies

    def save_profiles(self, file_path: str):
        """Save behavioral profiles to file."""
        try:
            profiles_data = {}
            for entity_id, profile in self.profiles.items():
                profiles_data[entity_id] = asdict(profile)
                # Convert datetime to string
                profiles_data[entity_id]['last_updated'] = profile.last_updated.isoformat()

            with open(file_path, 'w') as f:
                json.dump(profiles_data, f, indent=2)

            self.logger.info(f"Saved {len(self.profiles)} profiles to {file_path}")

        except Exception as e:
            self.logger.error(f"Error saving profiles: {e}")

    def load_profiles(self, file_path: str):
        """Load behavioral profiles from file."""
        try:
            with open(file_path, 'r') as f:
                profiles_data = json.load(f)

            for entity_id, profile_data in profiles_data.items():
                # Convert string back to datetime
                profile_data['last_updated'] = datetime.fromisoformat(profile_data['last_updated'])

                profile = BehaviorProfile(**profile_data)
                self.profiles[entity_id] = profile

            self.logger.info(f"Loaded {len(self.profiles)} profiles from {file_path}")

        except Exception as e:
            self.logger.error(f"Error loading profiles: {e}")


class BehavioralAnalyticsEngine:
    """
    Main behavioral analytics engine that coordinates profiling and anomaly detection.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.profiler = BehavioralProfiler(config_manager)
        self.logger = logging.getLogger(__name__)

        self.is_running = False
        self.event_queue = deque(maxlen=10000)
        self.analysis_thread = None
        self.anomaly_callbacks = []

        # Configuration
        self.analysis_interval = 60  # seconds
        self.profile_save_interval = 3600  # seconds
        self.last_profile_save = datetime.now()

    def start(self):
        """Start the behavioral analytics engine."""
        self.is_running = True
        self.analysis_thread = threading.Thread(target=self._analysis_worker, daemon=True)
        self.analysis_thread.start()
        self.logger.info("Behavioral Analytics Engine started")

    def stop(self):
        """Stop the behavioral analytics engine."""
        self.is_running = False
        if self.analysis_thread and self.analysis_thread.is_alive():
            self.analysis_thread.join(timeout=5)
        self.logger.info("Behavioral Analytics Engine stopped")

    def process_event(self, event: Dict[str, Any]):
        """Process a network event for behavioral analysis."""
        self.event_queue.append(event)

    def _analysis_worker(self):
        """Background worker for behavioral analysis."""
        while self.is_running:
            try:
                if self.event_queue:
                    # Process recent events
                    recent_events = list(self.event_queue)
                    self._analyze_events(recent_events)

                # Periodic profile saving
                if (datetime.now() - self.last_profile_save).seconds > self.profile_save_interval:
                    self._save_profiles()
                    self.last_profile_save = datetime.now()

                time.sleep(self.analysis_interval)

            except Exception as e:
                self.logger.error(f"Error in behavioral analysis worker: {e}")

    def _analyze_events(self, events: List[Dict[str, Any]]):
        """Analyze events for behavioral patterns and anomalies."""
        # Group events by IP address
        ip_events = defaultdict(list)
        for event in events:
            src_ip = event.get('src_ip')
            if src_ip:
                ip_events[src_ip].append(event)

        # Update profiles and detect anomalies
        for ip_address, ip_event_list in ip_events.items():
            try:
                # Update profile
                profile = self.profiler.update_profile(ip_address, 'ip', ip_event_list)

                if profile:
                    # Extract current features
                    current_features = self.profiler.feature_extractor.extract_ip_features(
                        ip_event_list, ip_address
                    )

                    # Detect anomalies
                    anomalies = self.profiler.detect_profile_anomalies(ip_address, current_features)

                    # Notify callbacks
                    for anomaly in anomalies:
                        for callback in self.anomaly_callbacks:
                            try:
                                callback(anomaly)
                            except Exception as e:
                                self.logger.error(f"Error in anomaly callback: {e}")

            except Exception as e:
                self.logger.error(f"Error analyzing events for IP {ip_address}: {e}")

    def _save_profiles(self):
        """Save behavioral profiles to disk."""
        profiles_dir = Path("data/profiles")
        profiles_dir.mkdir(exist_ok=True)

        profile_file = profiles_dir / f"profiles_{datetime.now().strftime('%Y%m%d')}.json"
        self.profiler.save_profiles(str(profile_file))

    def add_anomaly_callback(self, callback):
        """Add callback for anomaly notifications."""
        self.anomaly_callbacks.append(callback)

    def get_analytics_summary(self) -> Dict[str, Any]:
        """Get analytics summary and statistics."""
        profiles = self.profiler.get_all_profiles()

        return {
            'total_profiles': len(profiles),
            'total_events_processed': len(self.event_queue),
            'high_risk_entities': len([p for p in profiles.values() if p.anomaly_score > 0.8]),
            'recent_anomalies': sum(1 for p in profiles.values() if p.anomaly_score > 0.5),
            'is_running': self.is_running,
            'last_analysis': datetime.now().isoformat(),
            'ml_models_trained': self.profiler.anomaly_detector.trained if ML_AVAILABLE else False
        }