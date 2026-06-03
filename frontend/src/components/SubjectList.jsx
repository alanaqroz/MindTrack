import { useState, useEffect, useRef } from 'react'
import { subjectAPI, taskAPI } from '../services/api.js'

const CARD_COLORS = [
  { border: '#40916C', bg: '#F0FAF4' },
  { border: '#4A90C4', bg: '#EEF6FC' },
  { border: '#C48B2A', bg: '#FBF5E6' },
  { border: '#9B59B6', bg: '#F5EEF8' },
  { border: '#D96B51', bg: '#FDF0EC' },
  { border: '#16A085', bg: '#EAF7F4' },
]

export default function SubjectList({ onSelectSubject }) {
  const [subjects, setSubjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const editInputRef = useRef(null)

  const loadData = () => {
    Promise.all([subjectAPI.getAll(), taskAPI.getAll()])
      .then(([s, t]) => { setSubjects(s); setTasks(t) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  useEffect(() => {
    if (editingId && editInputRef.current) editInputRef.current.focus()
  }, [editingId])

  const getProgress = (subjectId) => {
    const subTasks = tasks.filter((t) => t.subject?.id === subjectId)
    if (subTasks.length === 0) return { total: 0, completed: 0, pct: 0 }
    const completed = subTasks.filter((t) => t.completed).length
    return { total: subTasks.length, completed, pct: Math.round((completed / subTasks.length) * 100) }
  }

  const handleCreate = async () => {
    if (!newName.trim()) return
    await subjectAPI.create(newName.trim())
    setNewName('')
    setShowModal(false)
    loadData()
  }

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (window.confirm('Deletar esta matéria e todas as suas tarefas?')) {
      await subjectAPI.delete(id)
      loadData()
    }
  }

  const startEdit = (e, subject) => {
    e.stopPropagation()
    setEditingId(subject.id)
    setEditingName(subject.name)
  }

  const confirmEdit = async (id) => {
    const original = subjects.find((s) => s.id === id)?.name
    if (editingName.trim() && editingName.trim() !== original) {
      await subjectAPI.update(id, editingName.trim())
      loadData()
    }
    setEditingId(null)
  }

  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Minhas Matérias</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Nova matéria
        </button>
      </div>

      {subjects.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <input
            className="input-text"
            placeholder="Buscar matéria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 320 }}
          />
        </div>
      )}

      {filtered.length === 0 && subjects.length > 0 ? (
        <div className="empty-state">
          <p className="empty-state-text">Nenhuma matéria encontrada para "{search}".</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-text">Nenhuma matéria ainda. Adicione a primeira!</p>
        </div>
      ) : (
        <div className="subjects-grid">
          {filtered.map((subject) => {
            const prog = getProgress(subject.id)
            const colorIdx = subjects.findIndex((s) => s.id === subject.id)
            const color = CARD_COLORS[colorIdx % CARD_COLORS.length]
            return (
              <div
                key={subject.id}
                className="subject-card"
                style={{ borderTop: `4px solid ${color.border}`, background: color.bg }}
              >
                <div className="subject-card-header">
                  {editingId === subject.id ? (
                    <input
                      ref={editInputRef}
                      className="input-text subject-edit-input"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') confirmEdit(subject.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      onBlur={() => confirmEdit(subject.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      className="subject-name"
                      title="Clique para editar"
                      onClick={(e) => startEdit(e, subject)}
                      style={{ cursor: 'text' }}
                    >
                      {subject.name}
                    </span>
                  )}
                  <button
                    className="btn-icon"
                    onClick={(e) => handleDelete(e, subject.id)}
                    title="Deletar"
                  >
                    x
                  </button>
                </div>

                <div>
                  <div className="subject-stats">
                    <span>{prog.total} tarefa{prog.total !== 1 ? 's' : ''}</span>
                    <span className="subject-percent" style={{ color: color.border }}>
                      {prog.pct}%
                    </span>
                  </div>
                  <div className="progress-bar-wrap">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${prog.pct}%`, background: color.border }}
                    />
                  </div>
                </div>

                <button
                  className="btn-subject-view"
                  style={{ borderColor: color.border, color: color.border }}
                  onClick={() => onSelectSubject(subject)}
                >
                  Ver tarefas
                </button>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Nova matéria</h2>
            <input
              className="input-text"
              placeholder="Ex: Matemática, Física, Inglês..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
              style={{ width: '100%' }}
            />
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn-primary" onClick={handleCreate}>Criar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
