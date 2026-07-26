from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path

app = Flask(__name__, static_folder='public', static_url_path='')

locations = []
next_id = 1

@app.get('/api/locations')
def get_locations():
    return jsonify(locations)

@app.post('/api/locations')
def add_location():
    payload = request.get_json(silent=True) or {}
    name = payload.get('name')
    latitude = payload.get('latitude')
    longitude = payload.get('longitude')

    if not isinstance(name, str) or not name.strip():
        return jsonify({'error': 'Name is required'}), 400
    if not isinstance(latitude, (int, float)) or not isinstance(longitude, (int, float)):
        return jsonify({'error': 'Latitude and longitude must be numbers'}), 400

    location = {
        'id': next_id,
        'name': name.strip(),
        'latitude': float(latitude),
        'longitude': float(longitude),
        'createdAt': 'now'
    }
    globals()['next_id'] += 1
    locations.append(location)
    return jsonify(location), 201

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
