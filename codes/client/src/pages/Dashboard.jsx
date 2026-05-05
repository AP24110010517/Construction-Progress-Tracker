import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, LineChart, Line
} from 'recharts'

const Dashboard = () => {
  const [projects, setProjects] = useState([])
  const [expenses, setExpenses] = useState([])
  const [tasks, setTasks] = useState([])
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const projectRes = await API.get('/projects')
      setProjects(projectRes.data)

      // fetch all expenses and tasks for all projects
      const allExpenses = []
      const allTasks = []
      for (const p of projectRes.data) {
        const [eRes, tRes] = await Promise.all([
          API.get('/expenses/project/' + p._id),
          API.get('/tasks/project/' + p._id)
        ])
        allExpenses.push(...eRes.data)
        allTasks.push(...tRes.data)
      }
      setExpenses(allExpenses)
      setTasks(allTasks)
    } catch (err) {
      console.error(err)
    }
  }

  const statusColors = {
    'planning':    { bg: 'rgba(251,191,36,0.2)',  color: '#fbbf24' },
    'in-progress': { bg: 'rgba(59,130,246,0.2)',  color: '#60a5fa' },
    'completed':   { bg: 'rgba(16,185,129,0.2)',  color: '#34d399' },
    'on-hold':     { bg: 'rgba(239,68,68,0.2)',   color: '#f87171' },
  }

  const deleteProject = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      await API.delete('/projects/' + projectId)
      fetchData()
    }
  }

  // Chart data
  const statusPieData = [
    { name: 'Planning', value: projects.filter(p => p.status === 'planning').length, color: '#fbbf24' },
    { name: 'In Progress', value: projects.filter(p => p.status === 'in-progress').length, color: '#60a5fa' },
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length, color: '#34d399' },
    { name: 'On Hold', value: projects.filter(p => p.status === 'on-hold').length, color: '#f87171' },
  ].filter(d => d.value > 0)

  const budgetBarData = projects.map(p => {
    const projectExpenses = expenses.filter(e => e.projectId === p._id || String(e.projectId) === String(p._id))
    const spent = projectExpenses.reduce((s, e) => s + e.amount, 0)
    return {
      name: p.projectName.length > 10 ? p.projectName.substring(0, 10) + '...' : p.projectName,
      Budget: p.budget,
      Spent: spent,
      Remaining: Math.max(p.budget - spent, 0)
    }
  })

  const taskStatusData = [
    { name: 'Pending', value: tasks.filter(t => t.status === 'pending').length, color: '#94a3b8' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, color: '#60a5fa' },
    { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#34d399' },
  ].filter(d => d.value > 0)

  const priorityData = [
    { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: '#f87171' },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: '#fbbf24' },
    { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: '#34d399' },
  ].filter(d => d.value > 0)

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0)
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0)
  const completedTasks = tasks.filter(t => t.status === 'completed').length
  const avgProgress = tasks.length > 0
    ? Math.round(tasks.reduce((s, t) => s + t.progressPercentage, 0) / tasks.length)
    : 0

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      fontFamily: "'Segoe UI', sans-serif"
    }}>

      {/* Navbar */}
      <nav style={{
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        padding: '0 32px',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px', position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            borderRadius: '10px', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>🏗️</div>
          <span style={{ color: 'white', fontSize: '18px', fontWeight: '700' }}>
            Construction Tracker
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '6px 14px',
            color: 'rgba(255,255,255,0.7)', fontSize: '13px'
          }}>
            👤 {user?.name} ·{' '}
            <span style={{ color: '#fbbf24', textTransform: 'capitalize' }}>
              {user?.role}
            </span>
          </div>

          {user?.role === 'manager' && (
            <button onClick={() => navigate('/create-project')} style={{
              background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
              border: 'none', borderRadius: '10px',
              color: 'white', padding: '8px 18px',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer'
            }}>+ New Project</button>
          )}

          <button onClick={logout} style={{
            background: 'rgba(239,68,68,0.15)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px', color: '#f87171',
            padding: '8px 16px', fontSize: '13px', cursor: 'pointer'
          }}>Logout</button>
        </div>
      </nav>

      <main style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>

        {/* Top Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px', marginBottom: '32px'
        }}>
          {[
            { label: 'Total Projects', value: projects.length, icon: '📁', color: '#6366f1', sub: 'All projects' },
            { label: 'Total Budget', value: 'Rs.' + totalBudget.toLocaleString(), icon: '💰', color: '#f59e0b', sub: 'Allocated funds' },
            { label: 'Total Spent', value: 'Rs.' + totalSpent.toLocaleString(), icon: '💸', color: '#ef4444', sub: 'Expenses recorded' },
            { label: 'Avg Progress', value: avgProgress + '%', icon: '📊', color: '#10b981', sub: 'Across all tasks' },
          ].map((stat, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px', padding: '24px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginBottom: '8px' }}>{stat.label}</div>
                  <div style={{ color: 'white', fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>{stat.value}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>{stat.sub}</div>
                </div>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px',
                  background: stat.color + '22',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '20px'
                }}>{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Second Stats Row */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px', marginBottom: '32px'
        }}>
          {[
            { label: 'In Progress', value: projects.filter(p => p.status === 'in-progress').length, icon: '⚡', color: '#3b82f6' },
            { label: 'Completed', value: projects.filter(p => p.status === 'completed').length, icon: '✅', color: '#10b981' },
            { label: 'Total Tasks', value: tasks.length, icon: '📋', color: '#8b5cf6' },
            { label: 'Tasks Done', value: completedTasks, icon: '🎯', color: '#06b6d4' },
          ].map((stat, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px', padding: '20px',
              display: 'flex', alignItems: 'center', gap: '14px'
            }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: stat.color + '22',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '20px', flexShrink: 0
              }}>{stat.icon}</div>
              <div>
                <div style={{ color: 'white', fontSize: '24px', fontWeight: '700' }}>{stat.value}</div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>

          {/* Project Status Pie Chart */}
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
              📊 Project Status Distribution
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '20px' }}>
              Overview of all project statuses
            </p>
            {statusPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%" cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                    labelLine={false}
                  >
                    {statusPieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                No projects yet
              </div>
            )}
          </div>

          {/* Task Status Pie Chart */}
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
              📋 Task Status Overview
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '20px' }}>
              Breakdown of all tasks across projects
            </p>
            {taskStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%" cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {taskStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                No tasks yet
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '32px' }}>

          {/* Budget vs Spent Bar Chart */}
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
              💰 Budget vs Spent per Project
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '20px' }}>
              Financial overview across all projects
            </p>
            {budgetBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={budgetBarData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                    formatter={(v) => 'Rs.' + v.toLocaleString()}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{value}</span>}
                  />
                  <Bar dataKey="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Remaining" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                No budget data yet
              </div>
            )}
          </div>

          {/* Task Priority Chart */}
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '24px'
          }}>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
              🎯 Task Priority
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginBottom: '20px' }}>
              Distribution by priority level
            </p>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%" cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {priorityData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                  />
                  <Legend
                    formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                No tasks yet
              </div>
            )}
          </div>
        </div>

        {/* Projects Section */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: '20px'
        }}>
          <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '700', margin: 0 }}>
            All Projects
          </h2>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </span>
        </div>

        {projects.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏗️</div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px' }}>
              No projects yet. Create one to get started!
            </p>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '20px'
        }}>
          {projects.map(p => {
            const sc = statusColors[p.status] || statusColors['planning']
            const projectExpenses = expenses.filter(e => String(e.projectId) === String(p._id))
            const spent = projectExpenses.reduce((s, e) => s + e.amount, 0)
            const spentPercent = p.budget > 0 ? Math.min(Math.round((spent / p.budget) * 100), 100) : 0

            return (
              <div key={p._id} style={{
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '20px', padding: '24px',
                cursor: 'pointer', transition: 'all 0.2s',
                position: 'relative', overflow: 'hidden'
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.border = '1px solid rgba(245,158,11,0.4)'
                  e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.border = '1px solid rgba(255,255,255,0.1)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                  background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                  borderRadius: '20px 20px 0 0'
                }}/>

                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'flex-start', marginBottom: '10px'
                }}>
                  <h3 style={{
                    color: 'white', fontSize: '16px', fontWeight: '600',
                    margin: 0, flex: 1, paddingRight: '10px'
                  }}>{p.projectName}</h3>
                  <span style={{
                    background: sc.bg, color: sc.color,
                    padding: '4px 10px', borderRadius: '20px',
                    fontSize: '11px', fontWeight: '600',
                    whiteSpace: 'nowrap', textTransform: 'capitalize'
                  }}>● {p.status}</span>
                </div>

                <p style={{
                  color: 'rgba(255,255,255,0.4)', fontSize: '12px',
                  marginBottom: '16px', lineHeight: '1.5'
                }}>
                  {p.description || 'No description provided'}
                </p>

                {/* Budget Progress Bar */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>Budget Used</span>
                    <span style={{ color: spentPercent > 80 ? '#f87171' : '#34d399', fontSize: '11px', fontWeight: '600' }}>{spentPercent}%</span>
                  </div>
                  <div style={{ height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      background: spentPercent > 80 ? '#ef4444' : '#10b981',
                      width: spentPercent + '%', borderRadius: '3px',
                      transition: 'width 0.5s'
                    }}/>
                  </div>
                </div>

                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: '8px', marginBottom: '16px'
                }}>
                  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '8px 12px' }}>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', marginBottom: '3px' }}>Budget</div>
                    <div style={{ color: '#fbbf24', fontSize: '13px', fontWeight: '600' }}>Rs.{p.budget?.toLocaleString()}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '8px 12px' }}>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', marginBottom: '3px' }}>Due Date</div>
                    <div style={{ color: '#60a5fa', fontSize: '13px', fontWeight: '600' }}>{new Date(p.endDate).toLocaleDateString()}</div>
                  </div>
                </div>

                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '12px'
                }}>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>
                    👤 {p.manager?.name || 'No manager'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {user?.role === 'manager' && (
                      <>
                        <button onClick={e => { e.stopPropagation(); navigate('/edit-project/' + p._id) }} style={{
                          background: 'rgba(99,102,241,0.2)',
                          border: '1px solid rgba(99,102,241,0.4)',
                          borderRadius: '8px', color: '#818cf8',
                          padding: '4px 10px', fontSize: '11px', cursor: 'pointer'
                        }}>✏️ Edit</button>
                        <button onClick={e => { e.stopPropagation(); deleteProject(p._id) }} style={{
                          background: 'rgba(239,68,68,0.2)',
                          border: '1px solid rgba(239,68,68,0.4)',
                          borderRadius: '8px', color: '#f87171',
                          padding: '4px 10px', fontSize: '11px', cursor: 'pointer'
                        }}>🗑️ Delete</button>
                      </>
                    )}
                    <button onClick={e => { e.stopPropagation(); navigate('/project/' + p._id) }} style={{
                      background: 'rgba(245,158,11,0.2)',
                      border: '1px solid rgba(245,158,11,0.4)',
                      borderRadius: '8px', color: '#fbbf24',
                      padding: '4px 10px', fontSize: '11px', cursor: 'pointer'
                    }}>View →</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default Dashboard