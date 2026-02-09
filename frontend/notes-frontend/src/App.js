import React, { useState, useEffect } from 'react';
import { Trash2, Edit3, Plus, X, Save } from 'lucide-react';

const NotesApp = () => {
  const [notes, setNotes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Your backend API URL - update this to match your FastAPI server
  const API_URL = 'http://localhost:8000';

  useEffect(() => {
    setMounted(true);
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await fetch(`${API_URL}/notes`);
      const data = await response.json();
      setNotes(data);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingNote) {
        // Update existing note
        const response = await fetch(`${API_URL}/note/${editingNote.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const updatedNote = await response.json();
        setNotes(notes.map(note => note.id === editingNote.id ? updatedNote : note));
      } else {
        // Create new note
        const response = await fetch(`${API_URL}/note`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const newNote = await response.json();
        setNotes([newNote, ...notes]);
      }
      
      closeModal();
    } catch (error) {
      console.error('Error saving note:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    try {
      await fetch(`${API_URL}/note/${id}`, { method: 'DELETE' });
      setNotes(notes.filter(note => note.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const openModal = (note = null) => {
    if (note) {
      setEditingNote(note);
      setFormData({ title: note.title, content: note.content });
    } else {
      setEditingNote(null);
      setFormData({ title: '', content: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setFormData({ title: '', content: '' });
  };

  return (
    <div className="app-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;600;700&family=DM+Sans:wght@400;500;600&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --cream: #FBF9F6;
          --dark: #1A1A1A;
          --charcoal: #2D2D2D;
          --sage: #8B9A7E;
          --terracotta: #C67B5C;
          --gold: #D4A574;
          --shadow: rgba(0, 0, 0, 0.08);
          --shadow-lg: rgba(0, 0, 0, 0.12);
        }

        body {
          font-family: 'DM Sans', sans-serif;
          background: linear-gradient(135deg, #FBF9F6 0%, #F5F1EB 100%);
          color: var(--dark);
          min-height: 100vh;
          overflow-x: hidden;
        }

        .app-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 3rem 2rem;
          opacity: ${mounted ? '1' : '0'};
          transform: translateY(${mounted ? '0' : '20px'});
          transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .header {
          text-align: center;
          margin-bottom: 4rem;
          position: relative;
        }

        .header::before {
          content: '';
          position: absolute;
          top: -60px;
          left: 50%;
          transform: translateX(-50%);
          width: 120px;
          height: 120px;
          background: radial-gradient(circle, var(--sage) 0%, transparent 70%);
          opacity: 0.15;
          border-radius: 50%;
          animation: pulse 4s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.15; }
          50% { transform: translateX(-50%) scale(1.1); opacity: 0.25; }
        }

        .title {
          font-family: 'Crimson Pro', serif;
          font-size: clamp(3rem, 8vw, 5.5rem);
          font-weight: 300;
          color: var(--dark);
          margin-bottom: 0.5rem;
          letter-spacing: -0.03em;
          line-height: 1.1;
          position: relative;
          display: inline-block;
        }

        .title::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--terracotta), var(--gold));
          animation: expandLine 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s forwards;
        }

        @keyframes expandLine {
          to { width: 100%; }
        }

        .subtitle {
          font-size: 1.1rem;
          color: var(--charcoal);
          opacity: 0.7;
          font-weight: 400;
          animation: fadeInUp 0.8s ease-out 0.4s both;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 0.7; transform: translateY(0); }
        }

        .action-bar {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 2.5rem;
          animation: fadeInUp 0.8s ease-out 0.5s both;
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--sage) 0%, var(--terracotta) 100%);
          color: white;
          border: none;
          padding: 0.9rem 2rem;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px rgba(139, 154, 126, 0.25);
          position: relative;
          overflow: hidden;
        }

        .btn-primary::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .btn-primary:hover::before {
          width: 300px;
          height: 300px;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 30px rgba(139, 154, 126, 0.35);
        }

        .btn-primary:active {
          transform: translateY(0);
        }

        .notes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2rem;
          animation: fadeInUp 0.8s ease-out 0.6s both;
        }

        .note-card {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 2px 20px var(--shadow);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          cursor: pointer;
          animation: scaleIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) both;
          animation-delay: calc(var(--index) * 0.05s);
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        .note-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(90deg, var(--sage), var(--terracotta), var(--gold));
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .note-card:hover::before {
          transform: scaleX(1);
        }

        .note-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px var(--shadow-lg);
        }

        .note-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .note-title {
          font-family: 'Crimson Pro', serif;
          font-size: 1.75rem;
          font-weight: 600;
          color: var(--dark);
          margin-bottom: 0.5rem;
          line-height: 1.3;
          word-break: break-word;
        }

        .note-content {
          color: var(--charcoal);
          line-height: 1.7;
          margin-bottom: 1.5rem;
          opacity: 0.85;
          word-break: break-word;
          white-space: pre-wrap;
        }

        .note-actions {
          display: flex;
          gap: 0.75rem;
          opacity: 0;
          transform: translateY(5px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .note-card:hover .note-actions {
          opacity: 1;
          transform: translateY(0);
        }

        .btn-icon {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
          color: var(--charcoal);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-icon:hover {
          background: var(--cream);
          color: var(--sage);
          transform: scale(1.1);
        }

        .btn-icon.delete:hover {
          color: var(--terracotta);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(26, 26, 26, 0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          opacity: 0;
          animation: fadeIn 0.3s ease forwards;
          padding: 1rem;
        }

        @keyframes fadeIn {
          to { opacity: 1; }
        }

        .modal {
          background: white;
          border-radius: 24px;
          padding: 3rem;
          max-width: 600px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          position: relative;
          transform: scale(0.9) translateY(20px);
          animation: modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes modalSlideIn {
          to { transform: scale(1) translateY(0); }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .modal-title {
          font-family: 'Crimson Pro', serif;
          font-size: 2.25rem;
          font-weight: 600;
          color: var(--dark);
        }

        .btn-close {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          color: var(--charcoal);
          transition: all 0.3s ease;
          border-radius: 8px;
        }

        .btn-close:hover {
          background: var(--cream);
          transform: rotate(90deg);
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-label {
          display: block;
          font-weight: 500;
          color: var(--dark);
          margin-bottom: 0.5rem;
          font-size: 0.95rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .form-input,
        .form-textarea {
          width: 100%;
          padding: 0.875rem 1.25rem;
          border: 2px solid #E8E4DE;
          border-radius: 12px;
          font-size: 1rem;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.3s ease;
          background: var(--cream);
        }

        .form-input:focus,
        .form-textarea:focus {
          outline: none;
          border-color: var(--sage);
          background: white;
          box-shadow: 0 0 0 4px rgba(139, 154, 126, 0.1);
        }

        .form-textarea {
          resize: vertical;
          min-height: 180px;
          line-height: 1.7;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .btn-secondary {
          flex: 1;
          padding: 0.875rem;
          border: 2px solid #E8E4DE;
          background: white;
          color: var(--charcoal);
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-secondary:hover {
          background: var(--cream);
          border-color: var(--sage);
        }

        .btn-submit {
          flex: 1;
          padding: 0.875rem;
          background: linear-gradient(135deg, var(--sage) 0%, var(--terracotta) 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(139, 154, 126, 0.3);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .empty-state {
          text-align: center;
          padding: 5rem 2rem;
          animation: fadeInUp 0.8s ease-out 0.6s both;
        }

        .empty-icon {
          width: 120px;
          height: 120px;
          margin: 0 auto 2rem;
          background: linear-gradient(135deg, var(--sage) 0%, var(--terracotta) 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 3rem;
          opacity: 0.7;
        }

        .empty-title {
          font-family: 'Crimson Pro', serif;
          font-size: 2rem;
          color: var(--dark);
          margin-bottom: 0.75rem;
        }

        .empty-text {
          color: var(--charcoal);
          opacity: 0.7;
          font-size: 1.1rem;
        }

        @media (max-width: 768px) {
          .app-container {
            padding: 2rem 1rem;
          }

          .title {
            font-size: 2.5rem;
          }

          .notes-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .modal {
            padding: 2rem;
            margin: 1rem;
          }

          .modal-title {
            font-size: 1.75rem;
          }
        }
      `}</style>

      <div className="header">
        <h1 className="title">Notes</h1>
        <p className="subtitle">Capture your thoughts, organize your ideas</p>
      </div>

      <div className="action-bar">
        <button className="btn-primary" onClick={() => openModal()}>
          <Plus size={20} />
          <span>New Note</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h2 className="empty-title">No notes yet</h2>
          <p className="empty-text">Start by creating your first note</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note, index) => (
            <div 
              key={note.id} 
              className="note-card"
              style={{ '--index': index }}
            >
              <div className="note-header">
                <h3 className="note-title">{note.title}</h3>
              </div>
              <p className="note-content">{note.content}</p>
              <div className="note-actions">
                <button 
                  className="btn-icon"
                  onClick={() => openModal(note)}
                  title="Edit note"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDelete(note.id)}
                  title="Delete note"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingNote ? 'Edit Note' : 'New Note'}
              </h2>
              <button className="btn-close" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter a title..."
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">Content</label>
                <textarea
                  className="form-textarea"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write your thoughts..."
                  required
                />
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-submit"
                  disabled={loading}
                >
                  <Save size={18} />
                  <span>{loading ? 'Saving...' : editingNote ? 'Update' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesApp;
