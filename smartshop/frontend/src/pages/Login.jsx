import { useState } from 'react'

export default function Login({ setUser }) {
  const [form, setForm] = useState({ userName: '', password: '' })
  const [mode, setMode] = useState('login') // login | register
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async () => {
    setError(''); setMsg('')
    const url = mode === 'login' ? '/login' : '/register'
    const res = await fetch(`http://localhost:3000${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error || 'Something went wrong')
    if (mode === 'register') {
      setMsg('Account created! Please login.')
      setMode('login')
    } else {
      setUser(data.user)
    }
  }

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold text-blue-800 mb-1">SmartShop</h2>
        <p className="text-sm text-gray-500 mb-6">{mode === 'login' ? 'Sign in to your account' : 'Create an account'}</p>

        {error && <p className="text-red-600 text-sm mb-3 bg-red-50 p-2 rounded">{error}</p>}
        {msg && <p className="text-green-600 text-sm mb-3 bg-green-50 p-2 rounded">{msg}</p>}

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Username</label>
            <input name="userName" value={form.userName} onChange={handle}
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input name="password" type="password" value={form.password} onChange={handle}
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={submit} className="w-full bg-blue-700 text-white py-2 rounded hover:bg-blue-600 text-sm font-medium">
            {mode === 'login' ? 'Login' : 'Register'}
          </button>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setMsg('') }}
            className="text-blue-700 hover:underline">
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  )
}
