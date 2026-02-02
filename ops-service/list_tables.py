import sqlite3

conn = sqlite3.connect('ops_service.db')
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()

print('Tables in ops_service.db:')
for table in tables:
    print(table[0])

if 'alembic_version' in [t[0] for t in tables]:
    print('\nAlembic version table contents:')
    cursor.execute('SELECT * FROM alembic_version;')
    for row in cursor.fetchall():
        print(row)

conn.close()
