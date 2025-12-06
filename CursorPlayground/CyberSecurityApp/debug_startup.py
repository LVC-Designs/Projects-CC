#!/usr/bin/env python3
"""
Debug Startup Script
Simple script to diagnose and fix common startup issues.
"""

import sys
import os
import traceback
from pathlib import Path

def check_dependencies():
    """Check if all required dependencies are installed."""
    print("🔍 Checking dependencies...")

    required_packages = [
        'flask',
        'flask_login',
        'flask_socketio',
        'werkzeug',
        'configparser',
        'sqlite3'
    ]

    missing_packages = []

    for package in required_packages:
        try:
            if package == 'sqlite3':
                import sqlite3
            else:
                __import__(package)
            print(f"  ✅ {package}")
        except ImportError:
            print(f"  ❌ {package} - MISSING")
            missing_packages.append(package)

    if missing_packages:
        print(f"\n❌ Missing packages: {', '.join(missing_packages)}")
        print("Run: pip install flask flask-login flask-socketio werkzeug")
        return False

    print("✅ All core dependencies available")
    return True


def create_directories():
    """Create necessary directories."""
    print("\n📁 Creating directories...")

    directories = [
        'logs',
        'data',
        'config',
        'templates',
        'static'
    ]

    for directory in directories:
        Path(directory).mkdir(parents=True, exist_ok=True)
        print(f"  ✅ {directory}/")


def check_config():
    """Check configuration file."""
    print("\n⚙️ Checking configuration...")

    config_file = Path("config/config.ini")

    if not config_file.exists():
        print("  ❌ config/config.ini not found")
        return False

    print("  ✅ Configuration file exists")
    return True


def test_simple_flask_app():
    """Test a minimal Flask application."""
    print("\n🧪 Testing simple Flask app...")

    try:
        from flask import Flask

        app = Flask(__name__)
        app.config['SECRET_KEY'] = 'test-key'

        @app.route('/')
        def hello():
            return '''
            <html>
            <head><title>CyberSecurity Monitor - Test</title></head>
            <body>
                <h1>🛡️ CyberSecurity Monitor</h1>
                <h2>✅ Basic Flask App Working!</h2>
                <p>The web server is running correctly.</p>
                <p>You can now try running the full application with:</p>
                <pre>python run.py --web-only</pre>
            </body>
            </html>
            '''

        print("  ✅ Flask app created successfully")
        print(f"  🌐 Starting test server on http://127.0.0.1:5000")
        print("  📝 Press Ctrl+C to stop the test server")
        print("\n" + "="*50)

        app.run(host='127.0.0.1', port=5000, debug=True, use_reloader=False)

    except Exception as e:
        print(f"  ❌ Error creating Flask app: {e}")
        traceback.print_exc()
        return False


def test_imports():
    """Test importing our modules."""
    print("\n📦 Testing module imports...")

    # Add src to path
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

    modules_to_test = [
        'src.utils.config_manager',
        'src.web.app'
    ]

    for module in modules_to_test:
        try:
            __import__(module)
            print(f"  ✅ {module}")
        except ImportError as e:
            print(f"  ❌ {module} - {e}")
            return False
        except Exception as e:
            print(f"  ⚠️ {module} - {e}")

    return True


def main():
    """Main diagnostic function."""
    print("🛡️ CyberSecurity Monitor - Startup Diagnostics")
    print("=" * 50)

    # Check dependencies
    if not check_dependencies():
        print("\n❌ Please install missing dependencies first")
        return

    # Create directories
    create_directories()

    # Check configuration
    if not check_config():
        print("  ℹ️ Configuration file will be created automatically")

    # Test imports
    if not test_imports():
        print("\n❌ Module import issues detected")
        print("This might be normal if some optional dependencies are missing")

    print("\n" + "="*50)
    print("🚀 Starting Basic Flask Test Server...")
    print("   This will test if Flask can run on your system")
    print("   If this works, the main application should work too")

    # Test simple Flask app
    test_simple_flask_app()


if __name__ == "__main__":
    main()