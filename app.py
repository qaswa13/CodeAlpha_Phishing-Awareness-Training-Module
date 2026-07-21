from flask import Flask, request, jsonify, send_from_directory
import sqlite3
import os
from datetime import datetime

# Initialize Flask app, serving static files from the current directory
app = Flask(__name__, static_folder='.', static_url_path='')

DATABASE = 'scores.db'

def init_db():
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT NOT NULL,
                  score INTEGER NOT NULL,
                  date_completed TEXT NOT NULL)''')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    # Serve the main module page
    return send_from_directory('.', 'index.html')

@app.route('/admin')
def admin_page():
    # Serve the admin dashboard
    return send_from_directory('.', 'admin.html')

@app.route('/api/scores', methods=['POST'])
def save_score():
    data = request.json
    name = data.get('name')
    score = data.get('score')
    date_completed = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    if not name or score is None:
        return jsonify({"error": "Missing data"}), 400

    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("INSERT INTO users (name, score, date_completed) VALUES (?, ?, ?)", (name, score, date_completed))
    conn.commit()
    conn.close()

    return jsonify({"status": "success", "message": "Score saved successfully!"}), 201

@app.route('/api/scores', methods=['GET'])
def get_scores():
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("SELECT id, name, score, date_completed FROM users ORDER BY date_completed DESC")
    rows = c.fetchall()
    conn.close()
    
    scores = [{"id": r[0], "name": r[1], "score": r[2], "date_completed": r[3]} for r in rows]
    return jsonify(scores)

if __name__ == '__main__':
    print("Initializing Database...")
    init_db()
    print("Starting Server on http://localhost:5000")
    app.run(debug=True, port=5000)
