import { useState } from 'react'
import API from '../utils/api'

const TaskCard = ({ task, onUpdate }) => {
  const [progress, setProgress] = useState(task.progressPercentage)
  const [saving, setSaving] = useState(false)

  const handleUpdate = async () => {
    setSaving(true)
    const status = progress === 100 ? 'completed' : progress > 0 ? 'in-progress' : 'pending'
    await API.put('/tasks/' + task._id, { progressPercentage: progress, status })
    setSaving(false)
    onUpdate()
  }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '14px', padding: '16px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span style={{ color: 'white', fontWeight: '600' }}>{task.taskName}</span>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{progress}%</span>
      </div>
      <input type="range" min="0" max="100" value={progress}
        onChange={e => setProgress(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#f59e0b' }} />
      <button onClick={handleUpdate} disabled={saving} style={{
        marginTop: '10px', width: '100%', padding: '8px',
        background: saving ? 'rgba(245,158,11,0.4)' : 'linear-gradient(135deg, #f59e0b, #ef4444)',
        border: 'none', borderRadius: '8px',
        color: 'white', fontSize: '13px',
        fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer'
      }}>
        {saving ? 'Saving...' : 'Update Progress'}
      </button>
    </div>
  )
}

export default TaskCard