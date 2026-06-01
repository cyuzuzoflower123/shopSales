import { useEffect, useState } from 'react'

const API = 'http://localhost:3000'
const empty = { productName: '', category: '', quantity: '', price: '' }

export default function Products() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => fetch(`${API}/products`, { credentials: 'include' }).then(r => r.json()).then(setProducts)
  useEffect(() => { load() }, [])

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const save = async () => {
    const method = editing ? 'PUT' : 'POST'
    const url = editing ? `${API}/products/${editing}` : `${API}/products`
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form) })
    const data = await res.json()
    setMsg(data.message || data.error)
    setForm(empty); setEditing(null); setShowForm(false); load()
    setTimeout(() => setMsg(''), 3000)
  }

  const del = async (id) => {
    if (!confirm('Delete this product?')) return
    await fetch(`${API}/products/${id}`, { method: 'DELETE', credentials: 'include' })
    load()
  }

  const startEdit = (p) => {
    setForm({ productName: p.productName, category: p.category, quantity: p.quantity, price: p.price })
    setEditing(p.productID); setShowForm(true)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Products</h2>
        <button onClick={() => { setForm(empty); setEditing(null); setShowForm(true) }}
          className="bg-blue-700 text-white px-4 py-2 rounded text-sm hover:bg-blue-600">+ Add Product</button>
      </div>

      {msg && <p className="mb-3 text-sm text-green-700 bg-green-50 p-2 rounded">{msg}</p>}

      {showForm && (
        <div className="bg-white border rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-700 mb-3">{editing ? 'Edit Product' : 'New Product'}</h3>
          <div className="grid grid-cols-2 gap-3">
            {[['productName','Product Name'],['category','Category'],['quantity','Quantity'],['price','Price']].map(([name, label]) => (
              <div key={name}>
                <label className="text-xs text-gray-600">{label}</label>
                <input name={name} value={form[name]} onChange={handle}
                  className="mt-1 w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={save} className="bg-blue-700 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600">Save</button>
            <button onClick={() => setShowForm(false)} className="bg-gray-200 px-4 py-1.5 rounded text-sm hover:bg-gray-300">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['ID','Product Name','Category','Quantity','Price','Created','Actions'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.productID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{p.productID}</td>
                <td className="px-4 py-3 font-medium">{p.productName}</td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${p.quantity < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{p.quantity}</span>
                </td>
                <td className="px-4 py-3">${Number(p.price).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(p.createdDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => startEdit(p)} className="text-blue-600 hover:underline mr-3 text-xs">Edit</button>
                  <button onClick={() => del(p.productID)} className="text-red-600 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!products.length && <tr><td colSpan="7" className="text-center py-6 text-gray-400">No products found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
