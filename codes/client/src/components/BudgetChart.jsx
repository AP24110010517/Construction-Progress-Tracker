import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B']

const BudgetChart = ({ budget, expenses }) => {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const remaining = Math.max(budget - totalSpent, 0)

  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount
    return acc
  }, {})

  const data = [
    ...Object.entries(byCategory).map(([k, v]) => ({ name: k, value: v })),
    { name: 'Remaining', value: remaining },
  ]

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '16px', padding: '20px'
    }}>
      <h3 style={{ color: 'white', fontWeight: '600', marginBottom: '4px' }}>Budget Overview</h3>
      <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginBottom: '16px' }}>
        Spent: Rs.{totalSpent.toLocaleString()} / Rs.{budget?.toLocaleString()}
      </p>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v) => 'Rs.' + v.toLocaleString()} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default BudgetChart