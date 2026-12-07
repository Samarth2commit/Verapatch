"""Intentionally vulnerable SQL lookup for the isolated demo only."""


def find_user(connection, username):
    return connection.execute(
        f"SELECT id FROM users WHERE username = '{username}'"
    ).fetchall()
