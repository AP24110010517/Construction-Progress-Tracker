import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API from '../utils/api'
import { useAuth } from '../context/AuthContext'

const ProjectDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [expenses, setExpenses] = useState([])
  const [newTask, setNewTask] = useState({ taskName: '', deadline: '', priority: 'medium' })
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', category: 'other' })
  const [activeTab, setActiveTab] = useState('tasks')
  const [editingTask, setEditingTask] = useState(null)
  const [editingExpense, setEditingExpense] = useState(null)

  const fetchAll = async () => {
    const [p, t, e] = await Promise.all([
      API.get('/projects/' + id),
      API.get('/tasks/project/' + id),
      API.get('/expenses/project/' + id),
    ])
    setProject(p.data)
    setTasks(t.data)
    setExpenses(e.data)
  }

  useEffect(() => { fetchAll() }, [id])

  const addTask = async (e) => {
    e.preventDefault()
    await API.post('/tasks', { ...newTask, projectId: id })
    setNewTask({ taskName: '', deadline: '', priority: 'medium' })
    fetchAll()
  }

  const updateTask = async (e) => {
    e.preventDefault()
    await API.put('/tasks/' + editingTask._id, editingTask)
    setEditingTask(null)
    fetchAll()
  }

  const deleteTask = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      await API.delete('/tasks/' + taskId)
      fetchAll()
    }
  }

  const addExpense = async (e) => {
    e.preventDefault()
    await API.post('/expenses', { ...newExpense, projectId: id })
    setNewExpense({ description: '', amount: '', category: 'other' })
    fetchAll()
  }

  const updateExpense = async (e) => {
    e.preventDefault()
    await API.put('/expenses/' + editingExpense._id, editingExpense)
    setEditingExpense(null)
    fetchAll()
  }

  const deleteExpense = async (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      await API.delete('/expenses/' + expenseId)
      fetchAll()
    }
  }

  const updateProgress = async (taskId, val) => {
    const status = val == 100 ? 'completed' : val > 0 ? 'in-progress' : 'pending'
    await API.put('/tasks/' + taskId, { progressPercentage: Number(val), status })
    fetchAll()
  }

  if (!project) return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontSize: '18px', fontFamily: "'Segoe UI', sans-serif"
    }}>Loading project...</div>
  )

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0)
  const budgetPercent = Math.min(Math.round((totalSpent / project.budget) * 100), 100)

  const priorityColors = {
    high:   { bg: 'rgba(239,68,68,0.2)',  color: '#f87171' },
    medium: { bg: 'rgba(245,158,11,0.2)', color: '#fbbf24' },
    low:    { bg: 'rgba(16,185,129,0.2)', color: '#34d399' },
  }

  const statusColors = {
    'pending':     { bg: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' },
    'in-progress': { bg: 'rgba(59,130,246,0.2)',  color: '#60a5fa' },
    'completed':   { bg: 'rgba(16,185,129,0.2)',  color: '#34d399' },
  }

  const inputStyle = {
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '10px', color: 'white',
    fontSize: '13px', outline: 'none', boxSizing: 'border-box'
  }

  const modalStyle = {
    position: 'fixed', top: 0, left: 0,
    width: '100%', height: '100%',
    background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', zIndex: 1000
  }

  const modalCardStyle = {
    background: 'linear-gradient(135deg, #1a1a2e, #302b63)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '20px', padding: '32px',
    width: '100%', maxWidth: '480px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.6)'
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      fontFamily: "'Segoe UI', sans-serif"
    }}>

      {editingTask && (
        <div style={modalStyle}>
          <div style={modalCardStyle}>
            <h3 style={{ color: 'white', fontSize: '18px', fontWeight: '700', marginBottom: '24px' }}>✏️ Edit Task</h3>
            <form onSubmit={updateTask}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Task Name</label>
                <input value={editingTask.taskName}
                  onChange={e => setEditingTask({ ...editingTask, taskName: e.target.value })}
                  required style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Deadline</label>
                <input type="date"
                  value={editingTask.deadline ? editingTask.deadline.split('T')[0] : ''}
                  onChange={e => setEditingTask({ ...editingTask, deadline: e.target.value })}
                  style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Priority</label>
                <select value={editingTask.priority}
                  onChange={e => setEditingTask({ ...editingTask, priority: e.target.value })}
                  style={{ ...inputStyle, width: '100%' }}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                  Progress: {editingTask.progressPercentage}%
                </label>
                <input type="range" min="0" max="100"
                  value={editingTask.progressPercentage}
                  onChange={e => setEditingTask({ ...editingTask, progressPercentage: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#f59e0b' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{
                  flex: 1, padding: '12px',
                  background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                  border: 'none', borderRadius: '10px',
                  color: 'white', fontWeight: '600', cursor: 'pointer'
                }}>Save Changes</button>
                <button type="button" onClick={() => setEditingTask(null)} style={{
                  flex: 1, padding: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '10px', color: 'white', cursor: 'pointer'
                }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingExpense && (
        <div style={modalStyle}>
          <div style={modalCardStyle}>
            <h3 style={{ color: 'white', fontSize: '18px', fontWeight: '700', marginBottom: '24px' }}>✏️ Edit Expense</h3>
            <form onSubmit={updateExpense}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Description</label>
                <input value={editingExpense.description}
                  onChange={e => setEditingExpense({ ...editingExpense, description: e.target.value })}
                  required style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Amount (Rs.)</label>
                <input type="number" value={editingExpense.amount}
                  onChange={e => setEditingExpense({ ...editingExpense, amount: e.target.value })}
                  required style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Category</label>
                <select value={editingExpense.category}
                  onChange={e => setEditingExpense({ ...editingExpense, category: e.target.value })}
                  style={{ ...inputStyle, width: '100%' }}>
                  <option value="materials">Materials</option>
                  <option value="labor">Labor</option>
                  <option value="equipment">Equipment</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{
                  flex: 1, padding: '12px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none', borderRadius: '10px',
                  color: 'white', fontWeight: '600', cursor: 'pointer'
                }}>Save Changes</button>
                <button type="button" onClick={() => setEditingExpense(null)} style={{
                  flex: 1, padding: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '10px', color: 'white', cursor: 'pointer'
                }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <nav style={{
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        padding: '0 32px', height: '70px',
        display: 'flex', alignItems: 'center', gap: '16px',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <button onClick={() => navigate('/')} style={{
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '10px', color: 'rgba(255,255,255,0.7)',
          padding: '8px 14px', fontSize: '13px', cursor: 'pointer'
        }}>← Dashboard</button>
        <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.15)' }}/>
        <div style={{ flex: 1 }}>
          <div style={{ color: 'white', fontSize: '17px', fontWeight: '700' }}>{project.projectName}</div>
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Project Details</div>
        </div>
        <div style={{
          background: 'rgba(16,185,129,0.15)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: '20px', padding: '6px 14px',
          color: '#34d399', fontSize: '13px', fontWeight: '600'
        }}>{project.completion}% Complete</div>
      </nav>

      <main style={{ padding: '32px', maxWidth: '1100px', margin: '0 auto' }}>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Overall Progress', value: project.completion + '%', icon: '📊' },
            { label: 'Total Budget', value: 'Rs.' + project.budget?.toLocaleString(), icon: '💰' },
            { label: 'Amount Spent', value: 'Rs.' + totalSpent.toLocaleString(), icon: '💸' },
            { label: 'Remaining', value: 'Rs.' + (project.budget - totalSpent).toLocaleString(), icon: '🏦' },
          ].map((stat, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px', padding: '20px'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.icon}</div>
              <div style={{ color: 'white', fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>{stat.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '16px', padding: '24px', marginBottom: '32px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Project Completion</span>
            <span style={{ color: 'white', fontWeight: '600' }}>{project.completion}%</span>
          </div>
          <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{
              height: '100%', borderRadius: '5px',
              background: 'linear-gradient(90deg, #6366f1, #3b82f6)',
              width: project.completion + '%', transition: 'width 0.5s'
            }}/>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Budget Usage</span>
            <span style={{ color: budgetPercent > 80 ? '#f87171' : 'white', fontWeight: '600' }}>{budgetPercent}%</span>
          </div>
          <div style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '5px',
              background: budgetPercent > 80
                ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                : 'linear-gradient(90deg, #f59e0b, #ef4444)',
              width: budgetPercent + '%', transition: 'width 0.5s'
            }}/>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {[
            { id: 'tasks', label: '📋 Tasks', count: tasks.length },
            { id: 'expenses', label: '💰 Expenses', count: expenses.length },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: '10px 20px',
              background: activeTab === tab.id
                ? 'linear-gradient(135deg, #f59e0b, #ef4444)'
                : 'rgba(255,255,255,0.07)',
              border: activeTab === tab.id
                ? '1px solid #f59e0b'
                : '1px solid rgba(255,255,255,0.15)',
              borderRadius: '10px', color: 'white',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '400',
              cursor: 'pointer'
            }}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {activeTab === 'tasks' && (
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            {user?.role === 'manager' && (
              <form onSubmit={addTask} style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <input placeholder="Task name..."
                  value={newTask.taskName}
                  onChange={e => setNewTask({ ...newTask, taskName: e.target.value })}
                  required style={{ ...inputStyle, flex: 1, minWidth: '200px' }} />
                <input type="date" value={newTask.deadline}
                  onChange={e => setNewTask({ ...newTask, deadline: e.target.value })}
                  style={{ ...inputStyle, width: '160px' }} />
                <select value={newTask.priority}
                  onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                  style={{ ...inputStyle, width: '130px' }}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button type="submit" style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                  border: 'none', borderRadius: '10px',
                  color: 'white', fontSize: '13px',
                  fontWeight: '600', cursor: 'pointer'
                }}>+ Add Task</button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasks.length === 0 && (
                <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '40px' }}>
                  No tasks yet. Add one above!
                </p>
              )}
              {tasks.map(t => {
                const pc = priorityColors[t.priority] || priorityColors.medium
                const sc = statusColors[t.status] || statusColors.pending
                return (
                  <div key={t._id} style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px', padding: '18px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ color: 'white', fontWeight: '600', fontSize: '15px' }}>{t.taskName}</span>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ background: pc.bg, color: pc.color, padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' }}>{t.priority}</span>
                        <span style={{ background: sc.bg, color: sc.color, padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' }}>{t.status}</span>
                        {user?.role === 'manager' && (
                          <>
                            <button onClick={() => setEditingTask(t)} style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', borderRadius: '8px', color: '#818cf8', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✏️ Edit</button>
                            <button onClick={() => deleteTask(t._id)} style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '8px', color: '#f87171', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>🗑️ Delete</button>
                          </>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>
                        {t.assignedTo ? '👤 ' + t.assignedTo.name : 'Unassigned'}
                        {t.deadline ? ' · 📅 ' + new Date(t.deadline).toLocaleDateString() : ''}
                      </span>
                      <span style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>{t.progressPercentage}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginBottom: '10px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: '3px',
                        background: t.progressPercentage === 100
                          ? 'linear-gradient(90deg, #10b981, #34d399)'
                          : 'linear-gradient(90deg, #6366f1, #3b82f6)',
                        width: t.progressPercentage + '%', transition: 'width 0.3s'
                      }}/>
                    </div>
                    <input type="range" min="0" max="100"
                      defaultValue={t.progressPercentage}
                      onMouseUp={e => updateProgress(t._id, e.target.value)}
                      style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }} />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            {user?.role === 'manager' && (
              <form onSubmit={addExpense} style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <input placeholder="Description..."
                  value={newExpense.description}
                  onChange={e => setNewExpense({ ...newExpense, description: e.target.value })}
                  required style={{ ...inputStyle, flex: 1, minWidth: '200px' }} />
                <input type="number" placeholder="Amount"
                  value={newExpense.amount}
                  onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
                  required style={{ ...inputStyle, width: '140px' }} />
                <select value={newExpense.category}
                  onChange={e => setNewExpense({ ...newExpense, category: e.target.value })}
                  style={{ ...inputStyle, width: '140px' }}>
                  <option value="materials">Materials</option>
                  <option value="labor">Labor</option>
                  <option value="equipment">Equipment</option>
                  <option value="other">Other</option>
                </select>
                <button type="submit" style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none', borderRadius: '10px',
                  color: 'white', fontSize: '13px',
                  fontWeight: '600', cursor: 'pointer'
                }}>+ Add Expense</button>
              </form>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {expenses.length === 0 && (
                <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '40px' }}>
                  No expenses recorded yet.
                </p>
              )}
              {expenses.map(e => (
                <div key={e._id} style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px', padding: '16px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <div style={{ color: 'white', fontWeight: '500', fontSize: '14px', marginBottom: '4px' }}>{e.description}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>
                      📅 {new Date(e.date).toLocaleDateString()} · 🏷️ {e.category}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ color: '#f87171', fontWeight: '700', fontSize: '16px' }}>Rs.{e.amount.toLocaleString()}</div>
                    {user?.role === 'manager' && (
                      <>
                        <button onClick={() => setEditingExpense(e)} style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', borderRadius: '8px', color: '#818cf8', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✏️ Edit</button>
                        <button onClick={() => deleteExpense(e._id)} style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '8px', color: '#f87171', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>🗑️ Delete</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ProjectDetail