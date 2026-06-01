import { useEffect, useState } from 'react'

const API = 'http://localhost:3000'
const empty = { fullName: '', phoneNumber: '', email: '', address: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [msg, setMsg] = useState('')

  const load = (q = '') => {
    const url = q ? `${API}/customers?search=${encodeURIComponent(q)}` : `${API}/customers`
    fetch(url, { credentials: 'include' }).then(r => r.json()).then(setCustomers)
  }

  useEffect(() => { load() }, [])

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const save = async () => {
    const method = editing ? 'PUT' : 'POST'
    const url = editing ? `${API}/customers/${editing}` : `${API}/customers`
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form) })
    const data = await res.json()
    setMsg(data.message || data.error)
    setForm(empty); setEditing(null); setShowForm(false); load(search)
    setTimeout(() => setMsg(''), 3000)
  }

  const del = async (id) => {
    if (!confirm('Delete this customer?')) return
    await fetch(`${API}/customers/${id}`, { method: 'DELETE', credentials: 'include' })
    load(search)
  }

  const startEdit = (c) => {
    setForm({ fullName: c.fullName, phoneNumber: c.phoneNumber, email: c.email, address: c.address })
    setEditing(c.customerID); setShowForm(true)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Customers</h2>
        <button onClick={() => { setForm(empty); setEditing(null); setShowForm(true) }}
          className="bg-blue-700 text-white px-4 py-2 rounded text-sm hover:bg-blue-600">+ Add Customer</button>
      </div>

      {msg && <p className="mb-3 text-sm text-green-700 bg-green-50 p-2 rounded">{msg}</p>}

      <div className="mb-4">
        <input value={search} onChange={e => { setSearch(e.target.value); load(e.target.value) }}
          placeholder="Search by name, email, or phone..."
          className="w-full max-w-sm border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
      </div>

      {showForm && (
        <div className="bg-white border rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-700 mb-3">{editing ? 'Edit Customer' : 'New Customer'}</h3>
          <div className="grid grid-cols-2 gap-3">
            {[['fullName','Full Name'],['phoneNumber','Phone Number'],['email','Email'],['address','Address']].map(([name, label]) => (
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
            <tr>{['ID','Full Name','Phone','Email','Address','Registered','Actions'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.customerID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{c.customerID}</td>
                <td className="px-4 py-3 font-medium">{c.fullName}</td>
                <td className="px-4 py-3">{c.phoneNumber}</td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.address}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(c.registrationDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => startEdit(c)} className="text-blue-600 hover:underline mr-3 text-xs">Edit</button>
                  <button onClick={() => del(c.customerID)} className="text-red-600 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!customers.length && <tr><td colSpan="7" className="text-center py-6 text-gray-400">No customers found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
