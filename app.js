import React from 'react';
import ReactDOM from 'react-dom';

const { useState, useEffect } = React;

function Greeting ({ name }) {
  return <h2 className="greeting">Welcome back, {name} //</h2>;
}

function Badge ({ label, count }) {
  return (
    <span className="badge">
      {label}: <strong>{count}</strong>
    </span>
  );
}

function AddTodo ({ onAdd }) {
  const [text, setText] = useState('');

  function handleSubmit (e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        className="add-input"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="What needs to be done? (e.g., plan XION 26)"
      />
      <button className="btn btn-primary" type="submit">Add Task</button>
    </form>
  );
}

function TodoItem ({ todo, onToggle, onDelete }) {
  return (
    <li className={'todo-item' + (todo.done ? ' done' : '')}>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />
      <span className="todo-text">{todo.text}</span>
      <button className="btn btn-delete" onClick={() => onDelete(todo.id)}>✕</button>
    </li>
  );
}

function TodoList ({ todos, onToggle, onDelete }) {
  if (todos.length === 0) {
    return <p className="empty">System idle. Add a task above.</p>;
  }
  return (
    <ul className="todo-list">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

function useSavedTodos () {
  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('react-todos')) || [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('react-todos', JSON.stringify(todos));
  }, [todos]);

  return [todos, setTodos];
}

var nextId = 1;

function TodoApp () {
  const [todos, setTodos] = useSavedTodos();
  const [filter, setFilter] = useState('all'); 

  function addTodo (text) {
    setTodos(prev => [...prev, { id: nextId++, text, done: false }]);
  }

  function toggleTodo (id) {
    setTodos(prev =>
      prev.map(t => t.id === id ? { ...t, done: !t.done } : t)
    );
  }

  function deleteTodo (id) {
    setTodos(prev => prev.filter(t => t.id !== id));
  }

  function clearDone () {
    setTodos(prev => prev.filter(t => !t.done));
  }

  const filtered = todos.filter(t =>
    filter === 'all' ? true :
      filter === 'active' ? !t.done :
        t.done
  );

  const remaining = todos.filter(t => !t.done).length;
  const doneCount = todos.length - remaining;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Command Center</h1>
        <Greeting name="Admin" />
        <div className="badges">
          <Badge label="Active" count={remaining} />
          <Badge label="Completed" count={doneCount} />
        </div>
      </header>

      <AddTodo onAdd={addTodo} />

      <div className="filters">
        {['all', 'active', 'done'].map(f => (
          <button
            key={f}
            className={'btn' + (filter === f ? ' active' : '')}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
        {doneCount > 0 && (
          <button className="btn btn-clear" onClick={clearDone}>
            Clear Done
          </button>
        )}
      </div>

      <TodoList todos={filtered} onToggle={toggleTodo} onDelete={deleteTodo} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<TodoApp />);
