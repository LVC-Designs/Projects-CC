#!/usr/bin/env python3
"""
Test database creation
Simple script to test if the database can be created successfully.
"""

import sqlite3
import os
from pathlib import Path

def test_simple_db():
    """Test creating a simple database."""
    print("🔍 Testing simple database creation...")

    # Ensure data directory exists
    Path("data").mkdir(exist_ok=True)

    # Remove any existing test database
    test_db_path = "data/test.db"
    if os.path.exists(test_db_path):
        os.remove(test_db_path)

    try:
        # Create a simple table
        conn = sqlite3.connect(test_db_path)
        cursor = conn.cursor()

        cursor.execute('''
            CREATE TABLE IF NOT EXISTS test_table (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        # Create an index
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_test_name ON test_table(name)')

        # Insert test data
        cursor.execute("INSERT INTO test_table (name) VALUES (?)", ("test_entry",))

        conn.commit()

        # Query the data
        cursor.execute("SELECT * FROM test_table")
        result = cursor.fetchone()

        conn.close()

        print(f"✅ Simple database test successful: {result}")
        return True

    except Exception as e:
        print(f"❌ Simple database test failed: {e}")
        return False

def test_cybersec_db():
    """Test creating the cybersecurity database schema."""
    print("\n🔍 Testing cybersecurity database schema...")

    # Remove any existing database
    db_path = "data/security.db"
    if os.path.exists(db_path):
        os.remove(db_path)

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Create log entries table (simplified version)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS log_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                level TEXT NOT NULL,
                source TEXT NOT NULL,
                message TEXT NOT NULL
            )
        ''')

        # Create index
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_log_timestamp ON log_entries(timestamp)')

        # Test insert
        cursor.execute('''
            INSERT INTO log_entries (timestamp, level, source, message)
            VALUES (?, ?, ?, ?)
        ''', ('2024-01-01 12:00:00', 'INFO', 'test', 'Test message'))

        conn.commit()

        # Test query
        cursor.execute("SELECT COUNT(*) FROM log_entries")
        count = cursor.fetchone()[0]

        conn.close()

        print(f"✅ Cybersecurity database test successful: {count} records")
        return True

    except Exception as e:
        print(f"❌ Cybersecurity database test failed: {e}")
        return False

def main():
    print("🛡️ Database Test Suite")
    print("=" * 40)

    # Test simple database
    simple_success = test_simple_db()

    # Test cybersecurity database
    cybersec_success = test_cybersec_db()

    print("\n" + "=" * 40)
    if simple_success and cybersec_success:
        print("✅ All database tests passed!")
        print("The issue might be in the application code, not the database.")
    else:
        print("❌ Database tests failed!")
        print("There might be an issue with SQLite or file permissions.")

if __name__ == "__main__":
    main()