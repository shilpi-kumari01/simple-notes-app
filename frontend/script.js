// Notes App Frontend - Advanced Version
const API_URL = 'http://localhost:5000/api';

// DOM Elements
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const addNoteBtn = document.getElementById('addNoteBtn');
const notesList = document.getElementById('notesList');
const errorMessage = document.getElementById('errorMessage');
const noteCount = document.getElementById('noteCount');
const titleCount = document.getElementById('titleCount');
const contentCount = document.getElementById('contentCount');
const clearAllBtn = document.getElementById('clearAllBtn');

// Character Counter
noteTitle.addEventListener('input', () => {
    titleCount.textContent = noteTitle.value.length;
});

noteContent.addEventListener('input', () => {
    contentCount.textContent = noteContent.value.length;
});

// Event Listeners
noteForm.addEventListener('submit', handleAddNote);
clearAllBtn.addEventListener('click', handleClearAll);

// Fetch and display notes on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    // Refresh notes every 5 seconds to sync with other tabs/windows
    setInterval(fetchNotes, 5000);
});

// ============================================
// Functions
// ============================================

/**
 * Fetch all notes from backend
 */
async function fetchNotes() {
    try {
        const response = await fetch(`${API_URL}/notes`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const notes = await response.json();
        displayNotes(notes);
        updateNoteCount(notes.length);
    } catch (error) {
        console.error('Error fetching notes:', error);
        showError('Failed to fetch notes. Make sure the backend is running.');
    }
}

/**
 * Display notes in the UI
 */
function displayNotes(notes) {
    notesList.innerHTML = '';
    
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty-state"><p>📭 No notes yet. Create your first note above!</p></div>';
        return;
    }
    
    // Display notes in reverse order (newest first)
    notes.reverse().forEach((note) => {
        const noteEl = createNoteElement(note);
        notesList.appendChild(noteEl);
    });
}

/**
 * Create a note element
 */
function createNoteElement(note) {
    const noteEl = document.createElement('div');
    noteEl.className = 'note-item';
    noteEl.id = `note-${note.id}`;
    
    // Truncate content for preview
    const contentPreview = note.content.length > 150 
        ? note.content.substring(0, 150) + '...' 
        : note.content;
    
    noteEl.innerHTML = `
        <div class="note-header">
            <h3>${escapeHtml(note.title)}</h3>
            <div class="note-timestamp">
                <span>⏰</span> ${formatDate(note.timestamp)}
            </div>
        </div>
        <div class="note-content">
            <p>${escapeHtml(contentPreview)}</p>
        </div>
        <div class="note-actions">
            <button class="delete-btn" onclick="deleteNote(${note.id})">
                <span>🗑️</span> Delete
            </button>
        </div>
    `;
    
    return noteEl;
}

/**
 * Handle form submission
 */
async function handleAddNote(e) {
    e.preventDefault();
    
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    
    // Validation
    if (!title || !content) {
        showError('⚠️ Please fill in both title and content fields!');
        return;
    }
    
    if (title.length < 2) {
        showError('⚠️ Title must be at least 2 characters long!');
        return;
    }
    
    if (content.length < 5) {
        showError('⚠️ Content must be at least 5 characters long!');
        return;
    }
    
    await addNote(title, content);
}

/**
 * Add a new note
 */
async function addNote(title, content) {
    const note = {
        title: title,
        content: content
    };
    
    try {
        addNoteBtn.disabled = true;
        addNoteBtn.textContent = '⏳ Adding...';
        
        const response = await fetch(`${API_URL}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(note)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to add note');
        }
        
        // Clear form
        noteForm.reset();
        titleCount.textContent = '0';
        contentCount.textContent = '0';
        clearError();
        
        // Show success message
        showSuccess('✅ Note added successfully!');
        
        // Refresh notes
        await fetchNotes();
        
    } catch (error) {
        console.error('Error adding note:', error);
        showError('❌ Failed to add note: ' + error.message);
    } finally {
        addNoteBtn.disabled = false;
        addNoteBtn.innerHTML = '<span class="btn-icon">➕</span> Add Note';
    }
}

/**
 * Delete a note
 */
async function deleteNote(noteId) {
    // Confirm before deleting
    if (!confirm('Are you sure you want to delete this note?')) {
        return;
    }
    
    try {
        const noteEl = document.getElementById(`note-${noteId}`);
        if (noteEl) {
            noteEl.style.opacity = '0.5';
            noteEl.style.pointerEvents = 'none';
        }
        
        console.log('Deleting note:', noteId, 'URL:', `${API_URL}/notes/${noteId}`);
        
        const response = await fetch(`${API_URL}/notes/${noteId}`, {
            method: 'DELETE'
        });
        
        console.log('Delete response status:', response.status, response.ok);
        
        if (!response.ok) {
            let error;
            try {
                error = await response.json();
            } catch {
                error = { error: response.statusText };
            }
            throw new Error(error.error || 'Failed to delete note');
        }
        
        showSuccess('✅ Note deleted successfully!');
        await fetchNotes();
        
    } catch (error) {
        console.error('Error deleting note:', error);
        showError('❌ Failed to delete note: ' + error.message);
        // Restore UI state if error
        const noteEl = document.getElementById(`note-${noteId}`);
        if (noteEl) {
            noteEl.style.opacity = '1';
            noteEl.style.pointerEvents = 'auto';
        }
    }
}

/**
 * Clear all notes
 */
async function handleClearAll() {
    if (!confirm('⚠️ Are you sure you want to delete ALL notes? This cannot be undone!')) {
        return;
    }
    
    try {
        clearAllBtn.disabled = true;
        clearAllBtn.textContent = '⏳ Clearing...';
        
        const response = await fetch(`${API_URL}/notes`);
        const notes = await response.json();
        
        console.log('Clearing', notes.length, 'notes');
        
        let deletedCount = 0;
        for (const note of notes) {
            try {
                const deleteResponse = await fetch(`${API_URL}/notes/${note.id}`, {
                    method: 'DELETE'
                });
                if (deleteResponse.ok) {
                    deletedCount++;
                    console.log('Deleted note:', note.id);
                }
            } catch (err) {
                console.error('Error deleting note:', note.id, err);
            }
        }
        
        showSuccess(`✅ Cleared ${deletedCount} notes!`);
        await fetchNotes();
        
    } catch (error) {
        console.error('Error clearing all notes:', error);
        showError('❌ Failed to clear all notes: ' + error.message);
    } finally {
        clearAllBtn.disabled = false;
        clearAllBtn.textContent = 'Clear All';
    }
}

/**
 * Update note count badge
 */
function updateNoteCount(count) {
    noteCount.textContent = count;
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    
    // Auto hide after 5 seconds
    setTimeout(clearError, 5000);
}

/**
 * Clear error message
 */
function clearError() {
    errorMessage.classList.remove('show');
}

/**
 * Show success message (using error div temporarily)
 */
function showSuccess(message) {
    errorMessage.textContent = message;
    errorMessage.style.borderLeftColor = '#10b981';
    errorMessage.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
    errorMessage.style.color = '#059669';
    errorMessage.classList.add('show');
    
    // Auto hide after 4 seconds
    setTimeout(() => {
        clearError();
        errorMessage.style.borderLeftColor = '';
        errorMessage.style.backgroundColor = '';
        errorMessage.style.color = '';
    }, 4000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
    if (!dateString) return 'Unknown date';
    
    try {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        // Format: "Today at 14:30" or "Yesterday at 10:45" or "Jan 15, 2:30 PM"
        if (date.toDateString() === today.toDateString()) {
            return 'Today at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        }
    } catch (error) {
        return dateString;
    }
}
