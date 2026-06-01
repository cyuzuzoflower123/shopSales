import { useState } from 'react'

const API = 'http://localhost:3000'

export default function Reports() {
  const [tab, setTab] = useState('daily')
  const [dailyDate, setDailyDate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchReport = async () => {
    setLoading(true); setData([])
    let url = ''
    if (tab === 'daily') url = `${API}/reports/daily?date=${dailyDate}`
    else if (tab === 'monthly') url = `${API}/reports/monthly?startDate=${startDate}&endDate=${endDate}`
    else url = `${API}/reports/stock`
    const res = await fetch(url, { credentials: 'include' })
    const json = await res.json()
    setData(json); setLoading(false)
  }

  const totalRevenue = tab !== 'stock' ? data.reduce((s, r) => s + Number(r.totalPrice), 0) : 0

  const tabs = [
    { key: 'daily', label: 'Daily Sales' },
    { key: 'monthly', label: 'Monthly Sales' },
    { key: 'stock', label: 'Product Stock' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Reports</h2>

      <div className="flex gap-2 mb-4">
        {tabs.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setData([]) }}
            className={`px-4 py-2 rounded text-sm font-medium ${tab === t.key ? 'bg-blue-700 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border rounded-lg p-4 mb-4">
        {tab === 'daily' && (
          <div className="flex items-end gap-3">
            <div>
              <label className="text-xs text-gray-600">Select Date</label>
              <input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)}
                className="mt-1 block border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <button onClick={fetchReport} className="bg-blue-700 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600">Generate</button>
          </div>
        )}
        {tab === 'monthly' && (
          <div className="flex items-end gap-3">
            <div>
              <label className="text-xs text-gray-600">Start Date</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="mt-1 block border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-xs text-gray-600">End Date</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                className="mt-1 block border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <button onClick={fetchReport} className="bg-blue-700 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600">Generate</button>
          </div>
        )}
        {tab === 'stock' && (
          <button onClick={fetchReport} className="bg-blue-700 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600">Generate Stock Report</button>
        )}
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading...</p>}

      {data.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {tab !== 'stock' && (
            <div className="px-4 py-3 bg-blue-50 border-b flex justify-between items-center">
              <p className="text-sm text-gray-600">{data.length} records found</p>
              <p className="font-semibold text-blue-800">Total Revenue: ${totalRevenue.toFixed(2)}</p>
            </div>
          )}
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              {tab !== 'stock' ? (
                <tr>{['Sale ID','Customer','Product','Qty','Unit Price','Total','Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
                ))}</tr>
              ) : (
                <tr>{['Product ID','Product Name','Category','Available Stock','Sold Stock'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-600 font-medium text-xs uppercase">{h}</th>
                ))}</tr>
              )}
            </thead>
            <tbody>
              {tab !== 'stock' ? data.map(r => (
                <tr key={r.saleID} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{r.saleID}</td>
                  <td className="px-4 py-3">{r.customerName}</td>
                  <td className="px-4 py-3">{r.productName}</td>
                  <td className="px-4 py-3">{r.quantity}</td>
                  <td className="px-4 py-3">${Number(r.unitPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 font-semibold text-green-700">${Number(r.totalPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(r.saleDate).toLocaleString()}</td>
                </tr>
              )) : data.map(r => (
                <tr key={r.productID} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{r.productID}</td>
                  <td className="px-4 py-3 font-medium">{r.productName}</td>
                  <td className="px-4 py-3">{r.category}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${r.availableStock < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{r.availableStock}</span>
                  </td>
                  <td className="px-4 py-3">{r.soldStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && data.length === 0 && (
        <p className="text-gray-400 text-sm text-center py-8">No data. Select filters and click Generate.</p>
      )}
    </div>
  )
}
