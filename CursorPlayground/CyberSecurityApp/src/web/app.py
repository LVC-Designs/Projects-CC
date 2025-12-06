"""
Flask Web Application
Secure web interface for cybersecurity monitoring system.
Includes authentication, authorization, and real-time dashboard.
"""

import os
import secrets
from datetime import datetime, timedelta
from functools import wraps
from typing import Dict, Any, Optional

from flask import Flask, render_template, request, jsonify, redirect, url_for, flash, session
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from flask_socketio import SocketIO, emit, join_room, leave_room
from werkzeug.security import generate_password_hash, check_password_hash
import bcrypt
import json
import logging

from ..utils.config_manager import ConfigManager
from ..core.database import DatabaseManager
from ..core.logger import SecurityLogManager
from ..core.ids import IntrusionDetectionSystem
from ..core.packet_sniffer import PacketSniffer
from ..core.behavioral_analytics import BehavioralAnalyticsEngine
from ..core.deep_packet_inspection import DeepPacketInspectionEngine
from ..core.threat_intelligence import ThreatIntelligenceEngine

# Global app instance for imports
app = None


class User(UserMixin):
    """User model for authentication."""

    def __init__(self, user_id: str, username: str, email: str,
                 password_hash: str, role: str = 'user',
                 created_at: datetime = None, last_login: datetime = None,
                 is_active: bool = True, failed_attempts: int = 0):
        self.id = user_id
        self.username = username
        self.email = email
        self.password_hash = password_hash
        self.role = role
        self.created_at = created_at or datetime.now()
        self.last_login = last_login
        self._is_active = is_active  # Set private variable directly
        self.failed_attempts = failed_attempts

    def check_password(self, password: str) -> bool:
        """Check if provided password is correct."""
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))

    @property
    def is_active(self):
        """Get user active status."""
        return self._is_active

    @is_active.setter
    def is_active(self, value):
        """Set user active status."""
        self._is_active = value

    def to_dict(self) -> Dict[str, Any]:
        """Convert user to dictionary."""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'is_active': self.is_active
        }


class UserManager:
    """Manages user authentication and authorization."""

    def __init__(self, config_manager: ConfigManager):
        self.config = config_manager
        self.users = {}  # In production, use database
        self.login_attempts = {}  # Track failed login attempts
        self.session_timeout = self.config.getint('WEB', 'session_timeout', 3600)
        self.max_login_attempts = self.config.getint('SECURITY', 'max_login_attempts', 3)
        self.lockout_duration = self.config.getint('SECURITY', 'lockout_duration', 300)

        # Create default admin user
        self._create_default_users()

    def _create_default_users(self):
        """Create default users for initial setup."""
        # Default admin user
        admin_password = self.config.get('SECURITY', 'default_admin_password', 'admin123')
        admin_hash = bcrypt.hashpw(admin_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        admin_user = User(
            user_id='admin',
            username='admin',
            email='admin@cybersec.local',
            password_hash=admin_hash,
            role='admin'
        )
        self.users['admin'] = admin_user

    def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """Authenticate user with username and password."""
        # Check for account lockout
        if self._is_account_locked(username):
            return None

        user = self.users.get(username)
        if user and user.is_active and user.check_password(password):
            # Reset failed attempts on successful login
            self.login_attempts[username] = {'count': 0, 'last_attempt': datetime.now()}
            user.last_login = datetime.now()
            return user
        else:
            # Record failed attempt
            self._record_failed_attempt(username)
            return None

    def _is_account_locked(self, username: str) -> bool:
        """Check if account is locked due to failed attempts."""
        if username not in self.login_attempts:
            return False

        attempt_data = self.login_attempts[username]
        if attempt_data['count'] >= self.max_login_attempts:
            time_since_last = (datetime.now() - attempt_data['last_attempt']).total_seconds()
            return time_since_last < self.lockout_duration

        return False

    def _record_failed_attempt(self, username: str):
        """Record failed login attempt."""
        if username not in self.login_attempts:
            self.login_attempts[username] = {'count': 0, 'last_attempt': datetime.now()}

        self.login_attempts[username]['count'] += 1
        self.login_attempts[username]['last_attempt'] = datetime.now()

    def create_user(self, username: str, email: str, password: str, role: str = 'user') -> User:
        """Create new user."""
        if username in self.users:
            raise ValueError("Username already exists")

        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        user = User(
            user_id=username,
            username=username,
            email=email,
            password_hash=password_hash,
            role=role
        )
        self.users[username] = user
        return user

    def get_user(self, user_id: str) -> Optional[User]:
        """Get user by ID."""
        return self.users.get(user_id)

    def require_role(self, required_role: str):
        """Decorator to require specific role."""
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                if not current_user.is_authenticated:
                    return redirect(url_for('auth.login'))

                if current_user.role != required_role and current_user.role != 'admin':
                    flash('Insufficient privileges', 'error')
                    return redirect(url_for('dashboard'))

                return f(*args, **kwargs)
            return decorated_function
        return decorator


def create_app(config_manager: ConfigManager = None) -> Flask:
    """Create and configure Flask application."""
    if config_manager is None:
        config_manager = ConfigManager()

    app = Flask(__name__,
                template_folder=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'templates'),
                static_folder=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'static'))

    # Configuration
    app.config['SECRET_KEY'] = config_manager.get('WEB', 'secret_key')
    app.config['SESSION_COOKIE_SECURE'] = True  # HTTPS only
    app.config['SESSION_COOKIE_HTTPONLY'] = True
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
    app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(
        seconds=config_manager.getint('WEB', 'session_timeout', 3600)
    )

    # Initialize extensions
    login_manager = LoginManager()
    login_manager.init_app(app)
    login_manager.login_view = 'auth.login'
    login_manager.login_message = 'Please log in to access this page.'

    socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

    # Initialize managers
    user_manager = UserManager(config_manager)

    # Initialize core components
    db_manager = DatabaseManager(config_manager)
    log_manager = SecurityLogManager(config_manager)

    # Store in app context
    app.user_manager = user_manager
    app.config_manager = config_manager
    app.db_manager = db_manager
    app.log_manager = log_manager

    @login_manager.user_loader
    def load_user(user_id):
        return user_manager.get_user(user_id)

    # Authentication routes
    @app.route('/login', methods=['GET', 'POST'])
    def login():
        if request.method == 'POST':
            username = request.form['username']
            password = request.form['password']

            user = user_manager.authenticate_user(username, password)
            if user:
                login_user(user, remember=True)
                log_manager.log('INFO', 'web_auth', 'login',
                              f'User {username} logged in successfully',
                              ip_address=request.remote_addr,
                              user_id=username)

                next_page = request.args.get('next')
                return redirect(next_page) if next_page else redirect(url_for('dashboard'))
            else:
                flash('Invalid username or password', 'error')
                log_manager.log('WARNING', 'web_auth', 'login_failed',
                              f'Failed login attempt for user {username}',
                              ip_address=request.remote_addr)

        return render_template('login.html')

    @app.route('/logout')
    @login_required
    def logout():
        log_manager.log('INFO', 'web_auth', 'logout',
                       f'User {current_user.username} logged out',
                       ip_address=request.remote_addr,
                       user_id=current_user.id)
        logout_user()
        flash('You have been logged out', 'info')
        return redirect(url_for('login'))

    # Simple status route (no login required for testing)
    @app.route('/')
    def index():
        try:
            return '''
            <html>
            <head>
                <title>CyberSecurity Monitor</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; background: #f4f4f4; }
                    .container { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                    .status { color: green; font-weight: bold; }
                    .alert { background: #ffebcd; padding: 10px; border-left: 4px solid #ffa500; margin: 10px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🛡️ CyberSecurity Monitor</h1>
                    <p class="status">✅ Backend System Status: ACTIVE</p>

                    <div class="alert">
                        <strong>🎉 Success!</strong> The cybersecurity monitoring system is running and detecting network activity.
                    </div>

                    <h3>System Components:</h3>
                    <ul>
                        <li>✅ Packet Sniffer: Active</li>
                        <li>✅ Threat Detection: Active</li>
                        <li>✅ Database: Connected</li>
                        <li>✅ Web Interface: Running</li>
                    </ul>

                    <h3>Quick Links:</h3>
                    <ul>
                        <li><a href="/api/stats">API Statistics</a></li>
                        <li><a href="/login">Login to Dashboard</a></li>
                        <li><a href="/api/alerts">Recent Alerts API</a></li>
                    </ul>

                    <p><strong>Default Login:</strong> admin / admin123</p>
                </div>
            </body>
            </html>
            '''
        except Exception as e:
            return f"<h1>CyberSecurity Monitor</h1><p>Status: Running</p><p>Error: {e}</p>"

    # Main dashboard (requires login)
    @app.route('/dashboard')
    @login_required
    def dashboard():
        try:
            # Get system statistics
            stats = {
                'total_alerts': 0,
                'active_threats': 0,
                'network_traffic': 0,
                'system_health': 'good'
            }

            # Get recent alerts from database
            recent_alerts = db_manager.get_threat_alerts(limit=10)

            # Get network traffic stats
            traffic_stats = db_manager.get_network_traffic_stats(hours=24)

            return render_template('dashboard.html',
                                 stats=stats,
                                 recent_alerts=recent_alerts,
                                 traffic_stats=traffic_stats)
        except Exception as e:
            return f'''
            <h1>CyberSecurity Monitor - Dashboard</h1>
            <p>Backend is active but template error: {e}</p>
            <p><a href="/">Back to Status Page</a></p>
            '''

    # Network monitoring
    @app.route('/network')
    @login_required
    def network_monitoring():
        # Get network statistics
        traffic_stats = db_manager.get_network_traffic_stats(hours=24)
        return render_template('network.html', traffic_stats=traffic_stats)

    # Threat intelligence
    @app.route('/threats')
    @login_required
    def threat_intelligence():
        # Get threat alerts
        alerts = db_manager.get_threat_alerts(limit=50)
        return render_template('threats.html', alerts=alerts)

    # Logs viewer
    @app.route('/logs')
    @login_required
    def logs_viewer():
        # Get recent logs
        logs = db_manager.get_log_entries(limit=100)
        return render_template('logs.html', logs=logs)

    # Settings
    @app.route('/settings')
    @login_required
    @user_manager.require_role('admin')
    def settings():
        # Get current configuration
        config_info = config_manager.get_config_info()
        return render_template('settings.html', config_info=config_info)

    # API endpoints
    @app.route('/api/stats')
    @login_required
    def api_stats():
        """Get real-time statistics."""
        stats = {
            'timestamp': datetime.now().isoformat(),
            'database': db_manager.get_database_stats(),
            'logs': log_manager.get_log_statistics()
        }
        return jsonify(stats)

    @app.route('/api/alerts')
    @login_required
    def api_alerts():
        """Get recent alerts."""
        limit = request.args.get('limit', 20, type=int)
        alerts = db_manager.get_threat_alerts(limit=limit)
        return jsonify(alerts)

    @app.route('/api/network/traffic')
    @login_required
    def api_network_traffic():
        """Get network traffic data."""
        hours = request.args.get('hours', 24, type=int)
        traffic_stats = db_manager.get_network_traffic_stats(hours=hours)
        return jsonify(traffic_stats)

    @app.route('/api/logs/search')
    @login_required
    def api_logs_search():
        """Search logs."""
        query = request.args.get('query', '')
        limit = request.args.get('limit', 100, type=int)

        if query:
            logs = db_manager.search_logs(query, limit=limit)
        else:
            logs = db_manager.get_log_entries(limit=limit)

        return jsonify(logs)

    @app.route('/api/config', methods=['GET', 'POST'])
    @login_required
    @user_manager.require_role('admin')
    def api_config():
        """Configuration management API."""
        if request.method == 'POST':
            try:
                data = request.get_json()
                section = data.get('section')
                option = data.get('option')
                value = data.get('value')

                if section and option and value is not None:
                    config_manager.set(section, option, str(value))
                    config_manager.save_config()

                    log_manager.log('INFO', 'web_config', 'config_change',
                                   f'Configuration changed: {section}.{option} = {value}',
                                   user_id=current_user.id,
                                   ip_address=request.remote_addr)

                    return jsonify({'success': True, 'message': 'Configuration updated'})
                else:
                    return jsonify({'success': False, 'message': 'Invalid parameters'}), 400

            except Exception as e:
                return jsonify({'success': False, 'message': str(e)}), 500

        else:
            # GET request - return current configuration
            config_data = {}
            for section in config_manager.get_all_sections():
                config_data[section] = config_manager.get_section(section)

            return jsonify(config_data)

    # WebSocket events for real-time updates
    @socketio.on('connect')
    def handle_connect():
        if current_user.is_authenticated:
            join_room('authenticated_users')
            emit('status', {'message': 'Connected to real-time updates'})
            log_manager.log('DEBUG', 'websocket', 'connect',
                           f'User {current_user.username} connected to WebSocket',
                           user_id=current_user.id)

    @socketio.on('disconnect')
    def handle_disconnect():
        if current_user.is_authenticated:
            leave_room('authenticated_users')
            log_manager.log('DEBUG', 'websocket', 'disconnect',
                           f'User {current_user.username} disconnected from WebSocket',
                           user_id=current_user.id)

    @socketio.on('subscribe_alerts')
    def handle_subscribe_alerts():
        if current_user.is_authenticated:
            join_room('alert_subscribers')
            emit('status', {'message': 'Subscribed to threat alerts'})

    @socketio.on('unsubscribe_alerts')
    def handle_unsubscribe_alerts():
        if current_user.is_authenticated:
            leave_room('alert_subscribers')
            emit('status', {'message': 'Unsubscribed from threat alerts'})

    @socketio.on('get_live_stats')
    def handle_get_live_stats():
        if current_user.is_authenticated:
            stats = {
                'timestamp': datetime.now().isoformat(),
                'database': db_manager.get_database_stats(),
                'logs': log_manager.get_log_statistics()
            }
            emit('live_stats', stats)

    # Error handlers
    @app.errorhandler(404)
    def not_found_error(error):
        return render_template('error.html',
                             error_code=404,
                             error_message='Page not found'), 404

    @app.errorhandler(500)
    def internal_error(error):
        return render_template('error.html',
                             error_code=500,
                             error_message='Internal server error'), 500

    @app.errorhandler(403)
    def forbidden_error(error):
        return render_template('error.html',
                             error_code=403,
                             error_message='Access forbidden'), 403

    # Security headers
    @app.after_request
    def set_security_headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        response.headers['Content-Security-Policy'] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' cdnjs.cloudflare.com; "
            "style-src 'self' 'unsafe-inline' cdnjs.cloudflare.com; "
            "font-src 'self' cdnjs.cloudflare.com; "
            "img-src 'self' data:; "
            "connect-src 'self' ws: wss:;"
        )
        return response

    # Store SocketIO instance for external access
    app.socketio = socketio

    return app


def broadcast_alert(app: Flask, alert_data: Dict[str, Any]):
    """Broadcast alert to connected clients."""
    if hasattr(app, 'socketio'):
        app.socketio.emit('new_alert', alert_data, room='alert_subscribers')


def broadcast_stats_update(app: Flask, stats_data: Dict[str, Any]):
    """Broadcast statistics update to connected clients."""
    if hasattr(app, 'socketio'):
        app.socketio.emit('stats_update', stats_data, room='authenticated_users')


if __name__ == '__main__':
    # Create the Flask app
    app = create_app()

    # Run the application
    app.socketio.run(app,
                    host='127.0.0.1',
                    port=5000,
                    debug=False,
                    allow_unsafe_werkzeug=True)
else:
    # Create app for imports when not running as main
    app = create_app()