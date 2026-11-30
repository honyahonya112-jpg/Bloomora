import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bloomora.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            rating INTEGER NOT NULL,
            reviews INTEGER NOT NULL,
            image TEXT NOT NULL,
            popular INTEGER NOT NULL DEFAULT 0
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    # Products are refreshed every time the app starts,
    # so changing image names here always takes effect.
    cur.execute("DELETE FROM products")

    products = [
        ("Red Roses", "Roses", 28.00, 5, 12, "red-roses.jpg", 0),
        ("Pink Tulips", "Tulips", 24.00, 5, 8, "pink-tulips.jpg", 0),
        ("Sunflower Bouquet", "Sunflowers", 26.00, 5, 10, "sunflower-bouquet.jpg", 0),
        ("Mixed Bouquet", "Mixed", 32.00, 5, 14, "mixed-bouquet.jpg", 0),
        ("Pink Dreams", "Roses", 24.00, 4, 12, "pink-dreams.jpg", 1),
        ("Sunshine", "Sunflowers", 20.00, 4, 8, "sunshine.jpg", 1),
        ("White Elegance", "Roses", 26.00, 5, 15, "white-elegance.jpg", 1),
    ]
    cur.executemany(
        """
        INSERT INTO products (name, category, price, rating, reviews, image, popular)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        products,
    )

    conn.commit()
    conn.close()


def get_products():
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM products WHERE popular = 0 ORDER BY id"
    ).fetchall()
    popular = conn.execute(
        "SELECT * FROM products WHERE popular = 1 ORDER BY id"
    ).fetchall()
    conn.close()
    return list(rows) + list(popular)


def get_popular():
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM products WHERE popular = 1 ORDER BY id"
    ).fetchall()
    conn.close()
    return rows


def save_message(name, email, message):
    conn = get_connection()
    conn.execute(
        "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
        (name, email, message),
    )
    conn.commit()
    conn.close()