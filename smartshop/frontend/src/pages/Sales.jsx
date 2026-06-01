import { useEffect, useState } from 'react'

const API = 'http://localhost:3000'

export default function Sales() {
  const [sales, setSales] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ customerID: '', productID: '', quantity: '' })
  const [showForm, setShowForm] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const load = () => fetch(`${API}/sales`, { credentials: 'include' }).then(r => r.json()).then(setSales)

  useEffect(() => {
    load()
    fetch(`${API}/customers`, { credentials: 'include' }).then(r => r.json()).then(setCustomers)
    fetch(`${API}/products`, { credentials: 'include' }).then(r => r.json()).then(setProducts)
  }, [])

  const selectedProduct = products.find(p => p.productID == form.productID)
  const total = selectedProduct && form.quantity ? (selectedProduct.price * form.quantity).toFixed(2) : '0.00'

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const save = async () => {
    setError('')
    const res = await fetch(`${API}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error || 'Error')
    setMsg(`Sale recorded! Total: $${data.totalPrice}`)
    setForm({ customerID: '', productID: '', quantity: '' })
    setShowForm(false); load()
    setTimeout(() => setMsg(''), 4000)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Sales</h2>
        <button onClick={() => setShowForm(true)} className="bg-blue-700 text-white px-4 py-2 rounded text-sm hover:bg-blue-600">+ Record Sale</button>
      </div>

      {msg && <p className="mb-3 text-sm text-green-700 bg-green-50 p-2 rounded">{msg}</p>}
      {error && <p className="mb-3 text-sm text-red-700 bg-red-50 p-2 rounded">{error}</p>}

      {showForm && (
        <div className="bg-white border rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-700 mb-3">Record New Sale</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600">Select Customer</label>
              <select name="customerID" value={form.customerID} onChange={handle}
                className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="">-- Select Customer --</option>
                {customers.map(c => <option key={c.customerID} value={c.customerID}>{c.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600">Select Product</label>
              <select name="productID" value={form.productID} onChange={handle}
                className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="">-- Select Product --</option>
                {products.map(p => <option key={p.productID} value={p.productID}>{p.productName} (${p.price}) - Stock: {p.quantity}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600">Quantity Sold</label>
              <input name="quantity" type="number" min="1" value={form.quantity} onChange={handle}
                className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-xs text-gray-600">Total (Auto-calculated)</label>
              <div className="mt-1 w-full border border-gray-200 bg-gray-50 rounded px-2 py-1.5 text-sm font-semibold text-blue-700">
                ${total}
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={save} className="bg-blue-700 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600">Record Sale</button>
            <button onClick={() => { setShowForm(false); setError('') }} className="bg-gray-200 px-4 py-1.5 rounded text-sm hover:bg-gray-300">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Sale ID','Customer','Product','Qty','Unit Price','Total','Date'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.saleID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{s.saleID}</td>
                <td className="px-4 py-3">{s.customerName}</td>
                <td className="px-4 py-3">{s.productName}</td>
                <td className="px-4 py-3">{s.quantity}</td>
                <td className="px-4 py-3">${Number(s.unitPrice).toFixed(2)}</td>
                <td className="px-4 py-3 font-semibold text-green-700">${Number(s.totalPrice).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(s.saleDate).toLocaleString()}</td>
              </tr>
            ))}
            {!sales.length && <tr><td colSpan="7" className="text-center py-6 text-gray-400">No sales recorded yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
