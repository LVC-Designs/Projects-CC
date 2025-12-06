"""
Threat Intelligence Integration System
Advanced threat intelligence gathering, correlation, and enrichment.
Integrates with multiple threat feeds, OSINT sources, and reputation services.
"""

import asyncio
import aiohttp
import threading
import time
import json
import hashlib
import ipaddress
import socket
from typing import Dict, List, Any, Optional, Set, Tuple
from collections import defaultdict, deque
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
import logging
import base64
import re
from pathlib import Path

try:
    import requests
    REQUESTS_AVAILABLE = True
except ImportError:
    REQUESTS_AVAILABLE = False
    logging.warning("Requests library not available")

from ..utils.config_manager import ConfigManager


@dataclass
class ThreatIndicator:
    """Threat intelligence indicator."""
    ioc_type: str  # ip, domain, hash, url, email
    value: str
    threat_type: str  # malware, phishing, botnet, etc.
    confidence: float  # 0.0 to 1.0
    severity: str  # low, medium, high, critical
    source: str
    first_seen: datetime
    last_seen: datetime
    tags: List[str]
    metadata: Dict[str, Any]
    ttl: int = 86400  # Time to live in seconds


@dataclass
class ThreatEnrichment:
    """Enriched threat information."""
    indicator: str
    indicator_type: str
    threat_score: float
    reputation: str  # clean, suspicious, malicious, unknown
    sources: List[str]
    categories: List[str]
    geo_info: Dict[str, Any]
    malware_families: List[str]
    campaign_info: Dict[str, Any]
    attribution: Dict[str, Any]
    enrichment_timestamp: datetime


class OSINTCollector:
    """Collects threat intelligence from open source intelligence feeds."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.logger = logging.getLogger(__name__)
        self.session = None

        # Threat intelligence feeds (free/open sources)
        self.threat_feeds = {
            'malware_domains': {
                'url': 'https://mirror1.malwaredomains.com/files/justdomains',
                'format': 'text',
                'ioc_type': 'domain',
                'threat_type': 'malware'
            },
            'phishing_urls': {
                'url': 'https://phishing.army/download/phishing_army_blocklist.txt',
                'format': 'text',
                'ioc_type': 'domain',
                'threat_type': 'phishing'
            },
            'tor_nodes': {
                'url': 'https://www.dan.me.uk/torlist/',
                'format': 'text',
                'ioc_type': 'ip',
                'threat_type': 'anonymization'
            },
            'abuse_ch_ssl': {
                'url': 'https://sslbl.abuse.ch/blacklist/sslblacklist.csv',
                'format': 'csv',
                'ioc_type': 'hash',
                'threat_type': 'malware'
            }
        }

        # API-based sources (require keys)
        self.api_sources = {
            'virustotal': {
                'base_url': 'https://www.virustotal.com/vtapi/v2/',
                'api_key': self.config.get('THREAT_INTEL', 'virustotal_api_key', ''),
                'rate_limit': 4  # requests per minute for free tier
            },
            'alienvault': {
                'base_url': 'https://otx.alienvault.com/api/v1/',
                'api_key': self.config.get('THREAT_INTEL', 'alienvault_api_key', ''),
                'rate_limit': 60
            },
            'shodan': {
                'base_url': 'https://api.shodan.io/',
                'api_key': self.config.get('THREAT_INTEL', 'shodan_api_key', ''),
                'rate_limit': 100
            }
        }

        # Rate limiting
        self.rate_limiters = {}
        for source, config in self.api_sources.items():
            self.rate_limiters[source] = deque(maxlen=config['rate_limit'])

    async def collect_feed_data(self, feed_name: str) -> List[ThreatIndicator]:
        """Collect threat indicators from a specific feed."""
        if feed_name not in self.threat_feeds:
            self.logger.error(f"Unknown threat feed: {feed_name}")
            return []

        feed_config = self.threat_feeds[feed_name]
        indicators = []

        try:
            if not self.session:
                self.session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30))

            async with self.session.get(feed_config['url']) as response:
                if response.status == 200:
                    content = await response.text()
                    indicators = self._parse_feed_content(content, feed_config, feed_name)
                    self.logger.info(f"Collected {len(indicators)} indicators from {feed_name}")
                else:
                    self.logger.error(f"Failed to fetch {feed_name}: HTTP {response.status}")

        except Exception as e:
            self.logger.error(f"Error collecting from {feed_name}: {e}")

        return indicators

    def _parse_feed_content(self, content: str, feed_config: Dict[str, Any], source: str) -> List[ThreatIndicator]:
        """Parse threat feed content into indicators."""
        indicators = []
        current_time = datetime.now()

        try:
            if feed_config['format'] == 'text':
                lines = content.strip().split('\n')
                for line in lines:
                    line = line.strip()
                    if line and not line.startswith('#'):
                        # Remove comments
                        if '#' in line:
                            line = line.split('#')[0].strip()

                        if self._is_valid_indicator(line, feed_config['ioc_type']):
                            indicator = ThreatIndicator(
                                ioc_type=feed_config['ioc_type'],
                                value=line.lower(),
                                threat_type=feed_config['threat_type'],
                                confidence=0.7,  # Default confidence for feeds
                                severity='medium',
                                source=source,
                                first_seen=current_time,
                                last_seen=current_time,
                                tags=[feed_config['threat_type']],
                                metadata={'feed_url': feed_config['url']}
                            )
                            indicators.append(indicator)

            elif feed_config['format'] == 'csv':
                lines = content.strip().split('\n')
                for line in lines[1:]:  # Skip header
                    if line.strip():
                        parts = line.split(',')
                        if len(parts) >= 2:
                            value = parts[0].strip().strip('"')
                            if self._is_valid_indicator(value, feed_config['ioc_type']):
                                indicator = ThreatIndicator(
                                    ioc_type=feed_config['ioc_type'],
                                    value=value.lower(),
                                    threat_type=feed_config['threat_type'],
                                    confidence=0.7,
                                    severity='medium',
                                    source=source,
                                    first_seen=current_time,
                                    last_seen=current_time,
                                    tags=[feed_config['threat_type']],
                                    metadata={'feed_url': feed_config['url']}
                                )
                                indicators.append(indicator)

        except Exception as e:
            self.logger.error(f"Error parsing feed content: {e}")

        return indicators

    def _is_valid_indicator(self, value: str, ioc_type: str) -> bool:
        """Validate indicator format."""
        try:
            if ioc_type == 'ip':
                ipaddress.ip_address(value)
                return True
            elif ioc_type == 'domain':
                # Basic domain validation
                if re.match(r'^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?(\.[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?)*$', value):
                    return True
            elif ioc_type == 'hash':
                # Check for MD5, SHA1, SHA256
                if re.match(r'^[a-fA-F0-9]{32}$', value) or \
                   re.match(r'^[a-fA-F0-9]{40}$', value) or \
                   re.match(r'^[a-fA-F0-9]{64}$', value):
                    return True
            elif ioc_type == 'url':
                return value.startswith(('http://', 'https://'))
        except:
            pass
        return False

    async def query_virustotal(self, indicator: str, indicator_type: str) -> Optional[Dict[str, Any]]:
        """Query VirusTotal API for threat intelligence."""
        api_key = self.api_sources['virustotal']['api_key']
        if not api_key:
            return None

        # Rate limiting
        now = time.time()
        self.rate_limiters['virustotal'].append(now)
        if len(self.rate_limiters['virustotal']) >= 4:
            oldest = self.rate_limiters['virustotal'][0]
            if now - oldest < 60:  # Less than 1 minute
                await asyncio.sleep(60 - (now - oldest))

        try:
            if indicator_type == 'ip':
                url = f"{self.api_sources['virustotal']['base_url']}ip-address/report"
                params = {'apikey': api_key, 'ip': indicator}
            elif indicator_type == 'domain':
                url = f"{self.api_sources['virustotal']['base_url']}domain/report"
                params = {'apikey': api_key, 'domain': indicator}
            elif indicator_type == 'hash':
                url = f"{self.api_sources['virustotal']['base_url']}file/report"
                params = {'apikey': api_key, 'resource': indicator}
            else:
                return None

            if not self.session:
                self.session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30))

            async with self.session.get(url, params=params) as response:
                if response.status == 200:
                    return await response.json()

        except Exception as e:
            self.logger.error(f"Error querying VirusTotal: {e}")

        return None

    async def query_alienvault_otx(self, indicator: str, indicator_type: str) -> Optional[Dict[str, Any]]:
        """Query AlienVault OTX for threat intelligence."""
        api_key = self.api_sources['alienvault']['api_key']
        if not api_key:
            return None

        try:
            headers = {'X-OTX-API-KEY': api_key}

            if indicator_type == 'ip':
                url = f"{self.api_sources['alienvault']['base_url']}indicators/IPv4/{indicator}/general"
            elif indicator_type == 'domain':
                url = f"{self.api_sources['alienvault']['base_url']}indicators/domain/{indicator}/general"
            elif indicator_type == 'hash':
                url = f"{self.api_sources['alienvault']['base_url']}indicators/file/{indicator}/general"
            else:
                return None

            if not self.session:
                self.session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30))

            async with self.session.get(url, headers=headers) as response:
                if response.status == 200:
                    return await response.json()

        except Exception as e:
            self.logger.error(f"Error querying AlienVault OTX: {e}")

        return None

    async def close_session(self):
        """Close HTTP session."""
        if self.session:
            await self.session.close()


class ReputationService:
    """Provides IP and domain reputation scoring."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.reputation_cache = {}
        self.cache_ttl = 3600  # 1 hour

        # Reputation scoring weights
        self.scoring_weights = {
            'threat_feeds': 0.4,
            'geo_location': 0.1,
            'whois_info': 0.1,
            'port_scanning': 0.2,
            'malware_communication': 0.5,
            'botnet_activity': 0.6,
            'phishing': 0.7,
            'known_attacks': 0.8
        }

    def calculate_reputation_score(self, indicator: str, enrichment_data: Dict[str, Any]) -> float:
        """Calculate reputation score based on various factors."""
        score = 0.0

        # Check threat feed matches
        threat_sources = enrichment_data.get('sources', [])
        if threat_sources:
            score += self.scoring_weights['threat_feeds']

        # Analyze categories
        categories = enrichment_data.get('categories', [])
        for category in categories:
            if category.lower() in ['malware', 'botnet', 'c2']:
                score += self.scoring_weights['malware_communication']
            elif category.lower() in ['phishing', 'scam']:
                score += self.scoring_weights['phishing']
            elif category.lower() in ['scanning', 'bruteforce']:
                score += self.scoring_weights['port_scanning']

        # Geographic factors
        geo_info = enrichment_data.get('geo_info', {})
        country = geo_info.get('country_code', '').upper()

        # High-risk countries (example list)
        high_risk_countries = ['CN', 'RU', 'KP', 'IR']
        if country in high_risk_countries:
            score += self.scoring_weights['geo_location']

        # Normalize score to 0-1 range
        return min(score, 1.0)

    def get_reputation_label(self, score: float) -> str:
        """Convert numeric score to reputation label."""
        if score >= 0.8:
            return 'malicious'
        elif score >= 0.6:
            return 'suspicious'
        elif score >= 0.3:
            return 'questionable'
        else:
            return 'clean'


class GeoLocationService:
    """Provides geographic information for IP addresses."""

    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.geo_cache = {}

    async def get_geo_info(self, ip_address: str) -> Dict[str, Any]:
        """Get geographic information for IP address."""
        if ip_address in self.geo_cache:
            return self.geo_cache[ip_address]

        geo_info = {
            'country': 'Unknown',
            'country_code': 'XX',
            'region': 'Unknown',
            'city': 'Unknown',
            'latitude': 0.0,
            'longitude': 0.0,
            'asn': 'Unknown',
            'organization': 'Unknown'
        }

        try:
            # Use free IP geolocation service
            url = f"http://ip-api.com/json/{ip_address}"

            async with aiohttp.ClientSession() as session:
                async with session.get(url) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get('status') == 'success':
                            geo_info.update({
                                'country': data.get('country', 'Unknown'),
                                'country_code': data.get('countryCode', 'XX'),
                                'region': data.get('regionName', 'Unknown'),
                                'city': data.get('city', 'Unknown'),
                                'latitude': data.get('lat', 0.0),
                                'longitude': data.get('lon', 0.0),
                                'asn': data.get('as', 'Unknown'),
                                'organization': data.get('org', 'Unknown')
                            })

            self.geo_cache[ip_address] = geo_info

        except Exception as e:
            self.logger.error(f"Error getting geo info for {ip_address}: {e}")

        return geo_info


class ThreatIntelligenceEngine:
    """
    Main threat intelligence engine that coordinates collection, enrichment, and analysis.
    """

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.osint_collector = OSINTCollector(config_manager)
        self.reputation_service = ReputationService()
        self.geo_service = GeoLocationService()

        self.logger = logging.getLogger(__name__)

        # Storage
        self.indicators = {}  # value -> ThreatIndicator
        self.enrichment_cache = {}  # indicator -> ThreatEnrichment
        self.update_queue = asyncio.Queue()

        # Configuration
        self.feed_update_interval = self.config.getint('THREAT_INTEL', 'feed_update_interval', 3600)
        self.cache_ttl = self.config.getint('THREAT_INTEL', 'cache_ttl', 86400)

        # Statistics
        self.stats = {
            'total_indicators': 0,
            'malicious_indicators': 0,
            'feeds_last_updated': {},
            'queries_processed': 0,
            'cache_hits': 0,
            'cache_misses': 0
        }

        # Background tasks
        self.running = False
        self.update_task = None

    async def start(self):
        """Start the threat intelligence engine."""
        self.running = True
        await self.load_initial_feeds()
        self.update_task = asyncio.create_task(self._update_worker())
        self.logger.info("Threat Intelligence Engine started")

    async def stop(self):
        """Stop the threat intelligence engine."""
        self.running = False
        if self.update_task:
            self.update_task.cancel()
        await self.osint_collector.close_session()
        self.logger.info("Threat Intelligence Engine stopped")

    async def load_initial_feeds(self):
        """Load initial threat intelligence feeds."""
        self.logger.info("Loading initial threat intelligence feeds...")

        tasks = []
        for feed_name in self.osint_collector.threat_feeds.keys():
            tasks.append(self._update_feed(feed_name))

        results = await asyncio.gather(*tasks, return_exceptions=True)

        total_indicators = 0
        for i, result in enumerate(results):
            feed_name = list(self.osint_collector.threat_feeds.keys())[i]
            if isinstance(result, Exception):
                self.logger.error(f"Error loading feed {feed_name}: {result}")
            else:
                total_indicators += len(result)

        self.stats['total_indicators'] = len(self.indicators)
        self.logger.info(f"Loaded {total_indicators} threat indicators from feeds")

    async def _update_feed(self, feed_name: str) -> List[ThreatIndicator]:
        """Update a specific threat feed."""
        try:
            indicators = await self.osint_collector.collect_feed_data(feed_name)

            # Store indicators
            for indicator in indicators:
                self.indicators[indicator.value] = indicator

            self.stats['feeds_last_updated'][feed_name] = datetime.now()
            return indicators

        except Exception as e:
            self.logger.error(f"Error updating feed {feed_name}: {e}")
            return []

    async def _update_worker(self):
        """Background worker for periodic feed updates."""
        while self.running:
            try:
                # Update feeds periodically
                for feed_name in self.osint_collector.threat_feeds.keys():
                    last_update = self.stats['feeds_last_updated'].get(feed_name)
                    if (not last_update or
                        (datetime.now() - last_update).seconds > self.feed_update_interval):
                        await self._update_feed(feed_name)

                # Clean expired cache entries
                self._clean_expired_cache()

                # Wait before next update cycle
                await asyncio.sleep(300)  # 5 minutes

            except asyncio.CancelledError:
                break
            except Exception as e:
                self.logger.error(f"Error in threat intelligence update worker: {e}")
                await asyncio.sleep(60)

    def _clean_expired_cache(self):
        """Remove expired entries from enrichment cache."""
        now = datetime.now()
        expired_keys = []

        for key, enrichment in self.enrichment_cache.items():
            age = (now - enrichment.enrichment_timestamp).total_seconds()
            if age > self.cache_ttl:
                expired_keys.append(key)

        for key in expired_keys:
            del self.enrichment_cache[key]

        if expired_keys:
            self.logger.debug(f"Cleaned {len(expired_keys)} expired cache entries")

    async def enrich_indicator(self, indicator: str, indicator_type: str) -> ThreatEnrichment:
        """Enrich an indicator with threat intelligence."""
        cache_key = f"{indicator_type}:{indicator}"

        # Check cache first
        if cache_key in self.enrichment_cache:
            enrichment = self.enrichment_cache[cache_key]
            age = (datetime.now() - enrichment.enrichment_timestamp).total_seconds()
            if age < self.cache_ttl:
                self.stats['cache_hits'] += 1
                return enrichment

        self.stats['cache_misses'] += 1
        self.stats['queries_processed'] += 1

        # Collect enrichment data
        enrichment_data = await self._collect_enrichment_data(indicator, indicator_type)

        # Calculate reputation score
        threat_score = self.reputation_service.calculate_reputation_score(
            indicator, enrichment_data
        )

        # Create enrichment object
        enrichment = ThreatEnrichment(
            indicator=indicator,
            indicator_type=indicator_type,
            threat_score=threat_score,
            reputation=self.reputation_service.get_reputation_label(threat_score),
            sources=enrichment_data.get('sources', []),
            categories=enrichment_data.get('categories', []),
            geo_info=enrichment_data.get('geo_info', {}),
            malware_families=enrichment_data.get('malware_families', []),
            campaign_info=enrichment_data.get('campaign_info', {}),
            attribution=enrichment_data.get('attribution', {}),
            enrichment_timestamp=datetime.now()
        )

        # Cache the result
        self.enrichment_cache[cache_key] = enrichment

        return enrichment

    async def _collect_enrichment_data(self, indicator: str, indicator_type: str) -> Dict[str, Any]:
        """Collect enrichment data from various sources."""
        enrichment_data = {
            'sources': [],
            'categories': [],
            'geo_info': {},
            'malware_families': [],
            'campaign_info': {},
            'attribution': {}
        }

        # Check local threat feeds
        if indicator.lower() in self.indicators:
            local_indicator = self.indicators[indicator.lower()]
            enrichment_data['sources'].append(local_indicator.source)
            enrichment_data['categories'].append(local_indicator.threat_type)

        # Query external APIs
        tasks = []

        # VirusTotal
        if self.osint_collector.api_sources['virustotal']['api_key']:
            tasks.append(self._enrich_with_virustotal(indicator, indicator_type, enrichment_data))

        # AlienVault OTX
        if self.osint_collector.api_sources['alienvault']['api_key']:
            tasks.append(self._enrich_with_alienvault(indicator, indicator_type, enrichment_data))

        # Geographic enrichment for IPs
        if indicator_type == 'ip':
            tasks.append(self._enrich_with_geo(indicator, enrichment_data))

        # Execute enrichment tasks
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

        return enrichment_data

    async def _enrich_with_virustotal(self, indicator: str, indicator_type: str,
                                    enrichment_data: Dict[str, Any]):
        """Enrich with VirusTotal data."""
        try:
            vt_data = await self.osint_collector.query_virustotal(indicator, indicator_type)
            if vt_data and vt_data.get('response_code') == 1:
                enrichment_data['sources'].append('virustotal')

                # Extract detection information
                if 'positives' in vt_data and vt_data['positives'] > 0:
                    enrichment_data['categories'].append('malware')

                # Extract scan results for more details
                scans = vt_data.get('scans', {})
                detected_families = set()
                for engine, result in scans.items():
                    if result.get('detected'):
                        detection = result.get('result', '')
                        # Extract malware family names (simplified)
                        if '.' in detection:
                            family = detection.split('.')[0]
                            detected_families.add(family)

                enrichment_data['malware_families'].extend(list(detected_families))

        except Exception as e:
            self.logger.error(f"Error enriching with VirusTotal: {e}")

    async def _enrich_with_alienvault(self, indicator: str, indicator_type: str,
                                    enrichment_data: Dict[str, Any]):
        """Enrich with AlienVault OTX data."""
        try:
            otx_data = await self.osint_collector.query_alienvault_otx(indicator, indicator_type)
            if otx_data:
                enrichment_data['sources'].append('alienvault_otx')

                # Extract pulse information
                pulses = otx_data.get('pulse_info', {}).get('pulses', [])
                for pulse in pulses:
                    tags = pulse.get('tags', [])
                    enrichment_data['categories'].extend(tags)

                    # Extract malware families and campaigns
                    malware_families = pulse.get('malware_families', [])
                    enrichment_data['malware_families'].extend(malware_families)

                    # Campaign information
                    if 'name' in pulse:
                        enrichment_data['campaign_info'][pulse['name']] = {
                            'description': pulse.get('description', ''),
                            'created': pulse.get('created', ''),
                            'author': pulse.get('author_name', '')
                        }

        except Exception as e:
            self.logger.error(f"Error enriching with AlienVault: {e}")

    async def _enrich_with_geo(self, ip_address: str, enrichment_data: Dict[str, Any]):
        """Enrich IP with geographic information."""
        try:
            geo_info = await self.geo_service.get_geo_info(ip_address)
            enrichment_data['geo_info'] = geo_info
        except Exception as e:
            self.logger.error(f"Error enriching with geo info: {e}")

    def check_indicator(self, indicator: str, indicator_type: str) -> Optional[ThreatIndicator]:
        """Check if an indicator exists in local threat feeds."""
        return self.indicators.get(indicator.lower())

    def bulk_check_indicators(self, indicators: List[Tuple[str, str]]) -> Dict[str, ThreatIndicator]:
        """Check multiple indicators at once."""
        results = {}
        for indicator, indicator_type in indicators:
            threat_indicator = self.check_indicator(indicator, indicator_type)
            if threat_indicator:
                results[indicator] = threat_indicator
        return results

    async def add_custom_indicator(self, indicator: ThreatIndicator):
        """Add custom threat indicator."""
        self.indicators[indicator.value.lower()] = indicator
        self.stats['total_indicators'] = len(self.indicators)

        if indicator.severity in ['high', 'critical']:
            self.stats['malicious_indicators'] += 1

    def get_statistics(self) -> Dict[str, Any]:
        """Get threat intelligence statistics."""
        return {
            **self.stats,
            'cache_size': len(self.enrichment_cache),
            'running': self.running,
            'feeds_configured': len(self.osint_collector.threat_feeds),
            'api_sources_configured': len([
                source for source, config in self.osint_collector.api_sources.items()
                if config['api_key']
            ])
        }

    def get_threat_landscape(self, hours: int = 24) -> Dict[str, Any]:
        """Get threat landscape overview."""
        cutoff_time = datetime.now() - timedelta(hours=hours)

        recent_indicators = [
            indicator for indicator in self.indicators.values()
            if indicator.last_seen >= cutoff_time
        ]

        threat_types = defaultdict(int)
        severity_distribution = defaultdict(int)
        sources = defaultdict(int)

        for indicator in recent_indicators:
            threat_types[indicator.threat_type] += 1
            severity_distribution[indicator.severity] += 1
            sources[indicator.source] += 1

        return {
            'total_recent_indicators': len(recent_indicators),
            'threat_types': dict(threat_types),
            'severity_distribution': dict(severity_distribution),
            'top_sources': dict(sorted(sources.items(), key=lambda x: x[1], reverse=True)[:10]),
            'time_window_hours': hours
        }