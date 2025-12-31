import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Check, X, Plus, Clock, Calendar, Sparkles } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:8000/api';

// Floating particles component
const FloatingParticles = () => {
  return (
    <div className="particles">
      {[...Array(20)].map((_, i) => (
        <div key={i} className={`particle particle-${i % 3}`} />
      ))}
    </div>
  );
};

export default function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState({ title: '', description: '', deadline: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', deadline: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch(`${API_URL}/todos`);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
      setError(null);
    } catch (err) {
      setError('Unable to connect to backend. Make sure FastAPI server is running on port 8000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createTodo = async () => {
    if (!newTodo.title.trim()) {
      showToast('Title is required', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      });
      if (!response.ok) throw new Error('Failed to create todo');
      const data = await response.json();
      setTodos([...todos, data]);
      setNewTodo({ title: '', description: '', deadline: '' });
      setError(null);
      showToast('✨ Todo created successfully!', 'success');
    } catch (err) {
      setError('Failed to create todo');
      showToast('Failed to create todo', 'error');
      console.error(err);
    }
  };

  const toggleComplete = async (id, completed) => {
    try {
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      });
      if (!response.ok) throw new Error('Failed to update todo');
      const data = await response.json();
      setTodos(todos.map(t => t.id === id ? data : t));
      showToast(completed ? 'Todo unmarked' : '🎉 Todo completed!', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditForm({ title: todo.title, description: todo.description || '', deadline: todo.deadline || '' });
  };

  const saveEdit = async (id) => {
    try {
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      if (!response.ok) throw new Error('Failed to update todo');
      const data = await response.json();
      setTodos(todos.map(t => t.id === id ? data : t));
      setEditingId(null);
      showToast('Todo updated!', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete todo');
      setTodos(todos.filter(t => t.id !== id));
      showToast('Todo deleted', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="app-root">
        <FloatingParticles />
        <div className="spinner">
          <Sparkles className="animate-spin" size={24} />
          <span style={{marginLeft: '0.5rem'}}>Loading your todos...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-root">
      <FloatingParticles />
      
      <header className="app-header">
        <div className="container">
          <h1 className="brand">📅 Daily Todos</h1>
          <p className="tag">A magical way to manage your daily tasks</p>
        </div>
      </header>

      <main className="container">
        {toast && (
          <div className={`toast ${toast.type}`}>
            {toast.message}
          </div>
        )}
        
        <section className="hero">
          <div className="hero-card">
            <h2 className="hero-title">Plan your perfect day</h2>
            <p className="hero-sub">Turn your daily goals into reality with beautiful, organized tasks.</p>

            {error && (
              <div className="alert error">{error}</div>
            )}

            <div className="create-card">
              <input
                type="text"
                placeholder="What will you accomplish today?"
                value={newTodo.title}
                onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                className="input"
              />

              <textarea
                placeholder="Add details to make it happen..."
                value={newTodo.description}
                onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                className="textarea"
                rows="2"
              />

              <label className="small-label">
                <Calendar size={14} />
                <input
                  type="datetime-local"
                  value={newTodo.deadline}
                  onChange={(e) => setNewTodo({ ...newTodo, deadline: e.target.value })}
                  className="input datetime"
                />
              </label>

              <div className="actions">
                <button onClick={createTodo} className="btn primary" disabled={!newTodo.title.trim()}>
                  <Plus size={16} />
                  Add Task
                </button>
                <button onClick={() => setNewTodo({ title: '', description: '', deadline: '' })} className="btn ghost">
                  <X size={16} />
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orb" />
          </div>
        </section>

        <section className="todos">
          {todos.length === 0 ? (
            <div className="empty">
              <Sparkles size={32} style={{marginBottom: '1rem'}} />
              <div>Your daily planner awaits — add your first task! 📅</div>
            </div>
          ) : (
            <div className="cards">
              {todos.map(todo => (
                <article key={todo.id} className={`todo-card ${todo.completed ? 'done' : ''}`}>
                  <div className="todo-left">
                    <input 
                      type="checkbox" 
                      checked={todo.completed} 
                      onChange={() => toggleComplete(todo.id, todo.completed)} 
                    />
                  </div>
                  
                  <div className="todo-body">
                    <div className="title-row">
                      <h3 className="title">{todo.title}</h3>
                      {todo.deadline && (
                        <time className={`deadline ${new Date(todo.deadline) < new Date() && !todo.completed ? 'overdue' : ''}`}>
                          <Clock size={14} />
                          {new Date(todo.deadline).toLocaleString()}
                        </time>
                      )}
                    </div>

                    {editingId === todo.id ? (
                      <div className="edit-form">
                        <input 
                          type="text" 
                          value={editForm.title} 
                          onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} 
                          className="input" 
                        />
                        <textarea 
                          value={editForm.description} 
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} 
                          className="textarea" 
                          rows={2} 
                        />
                        <div className="edit-actions">
                          <button onClick={() => saveEdit(todo.id)} className="btn success">
                            <Check size={14} /> Save
                          </button>
                          <button onClick={() => setEditingId(null)} className="btn ghost">
                            <X size={14} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {todo.description && <p className="desc">{todo.description}</p>}
                        <p className="created">Created: {new Date(todo.created_at).toLocaleString()}</p>
                      </div>
                    )}
                  </div>

                  <div className="todo-actions">
                    <button onClick={() => startEdit(todo)} className="icon-btn">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteTodo(todo.id)} className="icon-btn danger">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="stats">
            <Sparkles size={16} style={{display: 'inline', marginRight: '0.5rem'}} />
            Total: {todos.length} • Completed: {todos.filter(t => t.completed).length} • 
            Progress: {todos.length > 0 ? Math.round((todos.filter(t => t.completed).length / todos.length) * 100) : 0}%
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          Built with ❤️ for productive days 📅
        </div>
      </footer>
    </div>
  );
}