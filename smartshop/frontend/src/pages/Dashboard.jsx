import { useEffect, useState } from 'react'

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, customers: 0, sales: 0, revenue: 0 })

  useEffect(() => {
    const fetchAll = async () => {
      const [p, c, s] = await Promise.all([
        fetch('http://localhost:3000/products', { credentials: 'include' }).then(r => r.json()),
        fetch('http://localhost:3000/customers', { credentials: 'include' }).then(r => r.json()),
        fetch('http://localhost:3000/sales', { credentials: 'include' }).then(r => r.json()),
      ])
      const revenue = Array.isArray(s) ? s.reduce((sum, sale) => sum + Number(sale.totalPrice), 0) : 0
      setStats({
        products: Array.isArray(p) ? p.length : 0,
        customers: Array.isArray(c) ? c.length : 0,
        sales: Array.isArray(s) ? s.length : 0,
        revenue,
      })
    }
    fetchAll()
  }, [])

  const cards = [
    { label: 'Total Products', value: stats.products, color: 'bg-blue-600' },
    { label: 'Total Customers', value: stats.customers, color: 'bg-green-600' },
    { label: 'Total Sales', value: stats.sales, color: 'bg-orange-500' },
    { label: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, color: 'bg-purple-600' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className={`${c.color} text-white rounded-lg p-5`}>
            <p className="text-sm opacity-80">{c.label}</p>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
