# Flask Notes App Backend
from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Sample data - in-memory storage
notes = []
note_id_counter = 1

@app.route('/api/notes', methods=['GET'])
def get_notes():
    """Get all notes"""
    return jsonify(notes)

@app.route('/api/notes', methods=['POST'])
def create_note():
    """Create a new note"""
    global note_id_counter
    
    data = request.json
    
    # Validation
    if not data or not data.get('title') or not data.get('content'):
        return jsonify({'error': 'Title and content are required'}), 400
    
    note = {
        'id': note_id_counter,
        'title': data['title'].strip(),
        'content': data['content'].strip(),
        'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }
    
    notes.append(note)
    note_id_counter += 1
    
    return jsonify(note), 201

@app.route('/api/notes/<int:note_id>', methods=['DELETE'])
def delete_note(note_id):
    """Delete a note by ID"""
    global notes
    
    initial_length = len(notes)
    notes = [note for note in notes if note['id'] != note_id]
    
    if len(notes) == initial_length:
        return jsonify({'error': 'Note not found'}), 404
    
    return jsonify({'success': True, 'message': 'Note deleted successfully'}), 200

@app.route('/api/notes/<int:note_id>', methods=['PUT'])
def update_note(note_id):
    """Update a note by ID (bonus feature)"""
    data = request.json
    
    if not data or not data.get('title') or not data.get('content'):
        return jsonify({'error': 'Title and content are required'}), 400
    
    for note in notes:
        if note['id'] == note_id:
            note['title'] = data['title'].strip()
            note['content'] = data['content'].strip()
            note['timestamp'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            return jsonify(note), 200
    
    return jsonify({'error': 'Note not found'}), 404

@app.errorhandler(400)
def bad_request(error):
    return jsonify({'error': 'Bad request'}), 400

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
