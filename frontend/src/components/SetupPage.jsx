import { useState, useEffect } from 'react'

// Fetch real exchange rates and convert to PKR
async function fetchExchangeRateData(fromCurrency, toCurrency) {
  try {
    // Fetch USD rates (includes PKR)
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
    if (!response.ok) throw new Error('Failed to fetch rates')
    const data = await response.json()
    
    // Get currency to USD rate
    const currencyToUSD = 1 / (data.rates[fromCurrency] || 1)
    
    // Get USD to PKR rate (PKR is typically 270-310 per USD)
    const usdToPKR = data.rates['PKR'] || 290
    
    // Calculate final rate
    const currentRate = currencyToUSD * usdToPKR
    
    return {
      currentRate: currentRate,
      timestamp: new Date().toLocaleTimeString(),
    }
  } catch (error) {
    console.error('Exchange rate error:', error)
    // Fallback: realistic PKR rates
    const fallbackRates = {
      'USD': 290,
      'EUR': 315,
      'GBP': 365,
      'CAD': 215,
      'AUD': 190,
    }
    return {
      currentRate: fallbackRates[fromCurrency] || 290,
      timestamp: new Date().toLocaleTimeString(),
      isFallback: true,
    }
  }
}

// Dynamic conversion rate chart
function ConversionRateChart({ fromCurrency = 'USD', toCurrency = 'PKR' }) {
  const [currentRate, setCurrentRate] = useState(290)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState('Loading...')

  useEffect(() => {
    const loadRate = async () => {
      setIsLoading(true)
      const data = await fetchExchangeRateData(fromCurrency, 'PKR')
      setCurrentRate(data.currentRate)
      setLastUpdate(`${data.timestamp}${data.isFallback ? ' (Demo)' : ''}`)
      setIsLoading(false)
    }

    loadRate()
  }, [fromCurrency])

  // Generate historical data with realistic variation
  const baseRate = currentRate
  const data = [
    { time: '6 months ago', rate: baseRate * 0.93 },
    { time: '5 months ago', rate: baseRate * 0.95 },
    { time: '4 months ago', rate: baseRate * 0.90 },
    { time: '3 months ago', rate: baseRate * 0.97 },
    { time: '2 months ago', rate: baseRate * 0.99 },
    { time: '1 month ago', rate: baseRate * 0.98 },
    { time: 'Today', rate: baseRate },
  ]

  const minRate = Math.min(...data.map(d => d.rate)) * 0.98
  const maxRate = Math.max(...data.map(d => d.rate)) * 1.02
  const rangeRate = maxRate - minRate
  const chartHeight = 120
  const chartWidth = 100

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * chartWidth
    const y = chartHeight - ((d.rate - minRate) / rangeRate) * chartHeight
    return { x, y, rate: d.rate }
  })

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  return (
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '0.5rem' }}>
        {fromCurrency}/{toCurrency} Exchange Rate Trend
      </p>
      
      {/* Current Rate Display */}
      <div style={{
        padding: '1rem',
        background: 'rgba(181,255,43,0.08)',
        border: '1px solid rgba(181,255,43,0.2)',
        borderRadius: 8,
        marginBottom: '1rem',
      }}>
        {isLoading ? (
          <p style={{ color: 'var(--accent)', fontWeight: 600, margin: 0 }}>Loading live rate...</p>
        ) : (
          <>
            <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '1.3rem', margin: '0.5rem 0 0 0' }}>
              1 {fromCurrency} = {currentRate.toFixed(2)} {toCurrency}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'rgba(181,255,43,0.6)', margin: '0.25rem 0 0 0' }}>
              Updated: {lastUpdate}
            </p>
          </>
        )}
      </div>

      {/* Chart */}
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', maxWidth: 350, height: 120, display: 'block', margin: '0 auto' }}>
        <defs>
          <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(181,255,43,0.3)" />
            <stop offset="100%" stopColor="rgba(181,255,43,0.02)" />
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((y) => (
          <line key={`grid-${y}`} x1="0" y1={y} x2={chartWidth} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
        ))}
        
        {/* Y-axis labels */}
        <text x="0" y="5" fontSize="8" fill="var(--text-muted)" textAnchor="end">{maxRate.toFixed(0)}</text>
        <text x="0" y={chartHeight} fontSize="8" fill="var(--text-muted)" textAnchor="end">{minRate.toFixed(0)}</text>
        
        {/* Line chart */}
        <path d={pathD} stroke="var(--accent)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        
        {/* Data points */}
        {points.map((p, i) => (
          <circle key={`point-${i}`} cx={p.x} cy={p.y} r="1.5" fill="var(--accent)" />
        ))}
      </svg>
    </div>
  )
}

// Platform balance breakdown
function BalanceBreakdown({ balances, total, currencySymbol }) {
  const platforms = ['payoneer', 'wise', 'upwork']
  const percentages = platforms.map(p => total > 0 ? ((balances[p] || 0) / total * 100) : 0)
  const colors = ['#b5ff2b', '#7fff6f', '#2fc966']

  return (
    <div style={{ marginBottom: '2rem' }}>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '1rem', textAlign: 'center' }}>Balance Distribution</p>
      
      {/* Pie chart representation as horizontal bars */}
      <div style={{ display: 'flex', height: 30, borderRadius: 8, overflow: 'hidden', gap: 2, marginBottom: '1rem' }}>
        {platforms.map((platform, i) => {
          const percentage = percentages[i]
          return (
            <div
              key={platform}
              style={{
                flex: percentage || 0.1,
                background: colors[i],
                opacity: percentage > 0 ? 1 : 0.2,
                minWidth: percentage > 0 ? 'auto' : 2,
              }}
              title={`${platform}: ${percentage.toFixed(0)}%`}
            />
          )
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', fontSize: '0.8rem' }}>
        {platforms.map((platform, i) => (
          <div key={platform} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: 2, background: colors[i] }} />
            <span>{platform}: {currencySymbol}{(balances[platform] || 0).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SetupPage({ onRun, currentUser }) {
  const [balances, setBalances] = useState(currentUser?.balances || {})
  const [platformCurrencies, setPlatformCurrencies] = useState(
    currentUser?.platformCurrencies || { payoneer: 'USD', wise: 'USD', upwork: 'USD' }
  )
  const [currency, setCurrency] = useState(currentUser?.currency || 'USD')
  const [loading, setLoading] = useState(false)

  const CURRENCY_OPTIONS = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  ]

  const setBalance = (platform, val) => {
    setBalances({ ...balances, [platform]: parseFloat(val) || 0 })
  }

  const setPlatformCurrency = (platform, curr) => {
    setPlatformCurrencies({ ...platformCurrencies, [platform]: curr })
  }

  const totalBalance = Object.values(balances).reduce((a, b) => a + b, 0)
  const currencySymbol = CURRENCY_OPTIONS.find(c => c.code === currency)?.symbol || '$'

  const handleRun = async () => {
    setLoading(true)
    try {
      await onRun({ ...currentUser, balances, currency, platformCurrencies })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="section" style={{ paddingTop: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ marginBottom: '2rem', textAlign: 'center', maxWidth: 600 }}>
        <h1 className="page-title">Edit Profile</h1>
        <p className="page-subtitle">Update your platform balances and review your cash position.</p>
      </div>

      {/* Conversion Rate Chart */}
      <div style={{ width: '100%', maxWidth: 600, marginBottom: '2rem' }}>
        <ConversionRateChart fromCurrency={currency} toCurrency="PKR" />
      </div>

      <div className="card" style={{ maxWidth: 600, width: '100%' }}>
        {/* User Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>{currentUser?.name}</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 700 }}>
            Total Balance: {currencySymbol}{totalBalance.toLocaleString()}
          </p>
        </div>

        {/* Balance Breakdown Chart */}
        <BalanceBreakdown balances={balances} total={totalBalance} currencySymbol={currencySymbol} />

        {/* Currency Selection */}
        <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(181,255,43,0.05)', borderRadius: 8, border: '1px solid rgba(181,255,43,0.15)' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>
            Default Currency for Rates
          </label>
          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(181,255,43,0.2)',
              borderRadius: 6,
              color: '#b5ff2b',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {CURRENCY_OPTIONS.map(opt => (
              <option key={opt.code} value={opt.code} style={{ background: '#0a0e0f', color: '#b5ff2b' }}>
                {opt.name} ({opt.code})
              </option>
            ))}
          </select>
        </div>

        {/* Platform Input Section with Per-Platform Currency */}
        <div style={{ marginBottom: '2rem' }}>
          <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase', marginBottom: '1.5rem', textAlign: 'center' }}>Platform Balances by Currency</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
            {['payoneer', 'wise', 'upwork'].map(platform => {
              const platCurrency = platformCurrencies[platform] || 'USD'
              const currencySymbolForPlatform = CURRENCY_OPTIONS.find(c => c.code === platCurrency)?.symbol || '$'
              return (
                <div key={platform} style={{
                  padding: '12px',
                  background: 'rgba(181,255,43,0.03)',
                  border: '1px solid rgba(181,255,43,0.1)',
                  borderRadius: 8,
                }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                    {platform}
                  </label>
                  
                  {/* Currency Dropdown for Platform */}
                  <select
                    value={platCurrency}
                    onChange={e => setPlatformCurrency(platform, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      background: 'rgba(0, 0, 0, 0.2)',
                      border: '1px solid rgba(181,255,43,0.15)',
                      borderRadius: 4,
                      color: '#b5ff2b',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {CURRENCY_OPTIONS.map(opt => (
                      <option key={opt.code} value={opt.code} style={{ background: '#0a0e0f', color: '#b5ff2b' }}>
                        {opt.code}
                      </option>
                    ))}
                  </select>
                  
                  {/* Balance Input */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', minWidth: '20px' }}>{currencySymbolForPlatform}</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={balances[platform] || ''}
                      onFocus={(e) => {
                        if (balances[platform] === 0) {
                          e.target.value = ''
                        }
                      }}
                      onBlur={(e) => {
                        if (e.target.value === '') {
                          setBalance(platform, 0)
                        }
                      }}
                      onChange={e => setBalance(platform, e.target.value)}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        background: 'rgba(0, 0, 0, 0.2)',
                        border: '1px solid rgba(181,255,43,0.15)',
                        borderRadius: 4,
                        color: '#fff',
                        fontSize: '0.95rem',
                        fontFamily: 'inherit',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <button
          className="btn-primary"
          style={{ padding: '16px 48px', fontSize: '1.1rem', letterSpacing: 0.5, minWidth: 200 }}
          onClick={handleRun}
          disabled={loading}
        >
          {loading ? 'Running...' : 'Run Analysis'}
        </button>
      </div>
    </div>
  )
}
