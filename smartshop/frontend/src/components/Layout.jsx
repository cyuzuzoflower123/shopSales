import { Outlet, NavLink, useNavigate } from 'react-router-dom'

export default function Layout({ user, setUser }) {
  const navigate = useNavigate()

  const logout = async () => {
    await fetch('http://localhost:3000/logout', { method: 'POST', credentials: 'include' })
    setUser(null)
    navigate('/login')
  }

  const links = [
    { to: '/', label: 'Dashboard', exact: true },
    { to: '/products', label: 'Products' },
    { to: '/customers', label: 'Customers' },
    { to: '/sales', label: 'Sales' },
    { to: '/reports', label: 'Reports' },
  ]

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-56 bg-blue-800 text-white flex flex-col">
        <div className="p-4 border-b border-blue-700">
          <h1 className="text-lg font-bold">SmartShop</h1>
          <p className="text-xs text-blue-300">Sales Management</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map(({ to, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `block px-3 py-2 rounded text-sm ${isActive ? 'bg-blue-600 font-semibold' : 'hover:bg-blue-700'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-blue-700">
          <p className="text-xs text-blue-300 mb-2">Logged in as: {user.userName}</p>
          <button onClick={logout} className="w-full text-sm bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded">
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
