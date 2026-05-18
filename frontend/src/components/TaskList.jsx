import { useState, useEffect } from 'react'
import { taskAPI, noteAPI } from '../services/api.js'

const PRIORITY_OPTIONS = [
  { value: 'ALTA', label: 'Alta' },
  { value: 'MEDIA', label: 'Média' },
  { value: 'BAIXA', label: 'Baixa' },
]

const priorityStyle = {
  ALTA:  { background: '#FFE0E0', color: '#C0392B', label: 'Alta' },
  MEDIA: { background: '#FFF4CC', color: '#B07D00', label: 'Média' },
  BAIXA: { background: '#D8F3DC', color: '#2D6A4F', label: 'Baixa' },
}

function formatDate(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function TaskList({ subject, onBack }) {
  const [activeTab, setActiveTab] = useState('tasks')

  // Tasks state
  const [tasks, setTasks] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [priority, setPriority] = useState('MEDIA')
  const [loadingTasks, setLoadingTasks] = useState(true)

  // Notes state
  const [notes, setNotes] = useState([])
  const [newNote, setNewNote] = useState('')
  const [loadingNotes, setLoadingNotes] = useState(true)

  const loadTasks = () => {
    taskAPI.getAll().then((all) => {
      setTasks(all.filter((t) => t.subject?.id === subject.id))
      setLoadingTasks(false)
    })
  }

  const loadNotes = () => {
    noteAPI.getBySubject(subject.id).then((data) => {
      setNotes(data)
      setLoadingNotes(false)
    })
  }

  useEffect(() => {
    loadTasks()
    loadNotes()
  }, [subject.id])

  // Task handlers
  const handleAddTask = async () => {
    const title = newTitle.trim()
    if (!title) return
    await taskAPI.create(title, subject.id, priority)
    setNewTitle('')
    setPriority('MEDIA')
    loadTasks()
  }

  const handleComplete = async (task) => {
    if (task.completed) return
    await taskAPI.complete(task.id)
    loadTasks()
  }

  const handleDeleteTask = async (id) => {
    await taskAPI.delete(id)
    loadTasks()
  }

  // Note handlers
  const handleAddNote = async () => {
    const content = newNote.trim()
    if (!content) return
    await noteAPI.create(content, subject.id)
    setNewNote('')
    loadNotes()
  }

  const handleDeleteNote = async (id) => {
    await noteAPI.delete(id)
    loadNotes()
  }

  const completed = tasks.filter((t) => t.completed).length
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0

  return (
    <div>
      {/* Header */}
      <div className="task-list-header">
        <button className="back-btn" onClick={onBack}>
          &larr; Voltar
        </button>
        <div className="task-header-info">
          <h1 className="task-subject-name">{subject.name}</h1>
          <p className="task-subject-progress-text">
            {completed} de {tasks.length} tarefas concluídas
          </p>
        </div>
        <span className="tag-green">{pct}% concluído</span>
      </div>

      {/* Progress bar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="progress-bar-wrap" style={{ height: 10 }}>
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Tabs */}
      <div className="subject-tabs">
        <button
          className={`subject-tab${activeTab === 'tasks' ? ' active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Tarefas
          <span className="tab-badge">{tasks.length}</span>
        </button>
        <button
          className={`subject-tab${activeTab === 'notes' ? ' active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Anotações
          <span className="tab-badge">{notes.length}</span>
        </button>
      </div>

      {/* Tasks tab */}
      {activeTab === 'tasks' && (
        <div>
          <div className="task-add-form">
            <input
              className="input-text"
              placeholder="Adicionar nova tarefa..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
            />
            <select
              className="input-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button className="btn-primary" onClick={handleAddTask}>
              + Adicionar
            </button>
          </div>

          {loadingTasks ? (
            <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-text">Nenhuma tarefa ainda. Adicione a primeira!</p>
            </div>
          ) : (
            <div className="task-items">
              {tasks.map((task) => {
                const ps = priorityStyle[task.priority] || priorityStyle.MEDIA
                return (
                  <div
                    key={task.id}
                    className={`task-item${task.completed ? ' done' : ''}`}
                  >
                    <div
                      className={`task-checkbox${task.completed ? ' checked' : ''}`}
                      onClick={() => handleComplete(task)}
                      title={task.completed ? 'Concluída' : 'Marcar como concluída'}
                    >
                      {task.completed && '✓'}
                    </div>
                    <span className="task-title">{task.title}</span>
                    <span
                      className="priority-tag"
                      style={{ background: ps.background, color: ps.color }}
                    >
                      {ps.label}
                    </span>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteTask(task.id)}
                      title="Deletar"
                    >
                      x
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Notes tab */}
      {activeTab === 'notes' && (
        <div>
          <div className="note-add-form">
            <textarea
              className="input-textarea"
              placeholder="Escreva uma anotação..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={3}
            />
            <button className="btn-primary" onClick={handleAddNote}>
              + Salvar
            </button>
          </div>

          {loadingNotes ? (
            <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
          ) : notes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-text">Nenhuma anotação ainda. Escreva a primeira!</p>
            </div>
          ) : (
            <div className="notes-list">
              {notes.map((note) => (
                <div key={note.id} className="note-card">
                  <p className="note-content">{note.content}</p>
                  <div className="note-footer">
                    <span className="note-date">{formatDate(note.createdAt)}</span>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteNote(note.id)}
                      title="Deletar"
                    >
                      x
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
