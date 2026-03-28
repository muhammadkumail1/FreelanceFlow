import { useState } from 'react'

export default function LandingPage({ onStart }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0e0f',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Animated background elements */}
      <div style={{
        position: 'absolute',
        top: '-40%',
        left: '-20%',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(181,255,43,0.15) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(80px)',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-30%',
        right: '-15%',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(181,255,43,0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(80px)',
      }} />

      {/* Main Content */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        textAlign: 'center',
        maxWidth: 800,
        paddingTop: '2rem',
      }}>
        {/* Logo/Branding */}
        <div style={{ marginBottom: '2rem' }}>
          <p style={{
            fontSize: '0.9rem',
            textTransform: 'uppercase',
            letterSpacing: 2,
            color: 'rgba(181,255,43,0.7)',
            fontWeight: 600,
            margin: 0,
          }}>
            Optimize Your Withdrawals
          </p>
        </div>

        {/* Hero Headline - NFT.io style with glowing effect */}
        <h1 style={{
          fontSize: '4rem',
          fontWeight: 900,
          lineHeight: 1.1,
          marginBottom: '1.5rem',
          marginTop: 0,
          textShadow: '0 0 30px rgba(181,255,43,0.4)',
          background: 'linear-gradient(135deg, #b5ff2b 0%, #7fff6f 100%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          MASTER YOUR<br />
          <span style={{ color: '#fff', WebkitTextFillColor: '#fff' }}>WITHDRAWAL</span><br />
          <span style={{ color: '#fff', WebkitTextFillColor: '#fff' }}>STRATEGY</span>
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: '1.2rem',
          color: 'rgba(255,255,255,0.7)',
          marginBottom: '3rem',
          lineHeight: 1.8,
          fontWeight: 300,
        }}>
          AI-powered insights for optimal withdrawal timing, fee optimization, and tax compliance across global payment platforms.
        </p>

        {/* Stats Section */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem',
          marginBottom: '3rem',
          padding: '2rem',
          background: 'rgba(181,255,43,0.03)',
          borderTop: '1px solid rgba(181,255,43,0.1)',
          borderBottom: '1px solid rgba(181,255,43,0.1)',
        }}>
          {[
            { value: '6', label: 'AI Agents' },
            { value: 'Real-Time', label: 'Exchange Rates' },
            { value: '5', label: 'Currencies' },
          ].map((stat, i) => (
            <div key={i}>
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 800,
                color: '#b5ff2b',
                textShadow: '0 0 20px rgba(181,255,43,0.5)',
              }}>
                {stat.value}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', margin: '0.5rem 0 0 0', textTransform: 'uppercase', letterSpacing: 1 }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Feature Highlights Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '1.5rem',
          marginBottom: '2.5rem',
        }}>
          {[
            { title: 'Live Exchange Rates', desc: 'Real-time PKR conversion for USD, EUR, CAD, GBP' },
            { title: 'Fee Optimization', desc: 'Compare platform fees and find best option' },
            { title: 'Tax Compliance', desc: 'FBR WHT rules applied to your withdrawals' },
            { title: 'Multi-Agent Analysis', desc: '6-stage pipeline for withdrawal decisions' },
          ].map((feature, i) => (
            <div
              key={i}
              style={{
                padding: '1.5rem',
                background: 'rgba(181,255,43,0.05)',
                border: '1px solid rgba(181,255,43,0.2)',
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(181,255,43,0.08)'
                e.currentTarget.style.borderColor = 'rgba(181,255,43,0.4)'
                e.currentTarget.style.boxShadow = '0 0 20px rgba(181,255,43,0.15)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(181,255,43,0.05)'
                e.currentTarget.style.borderColor = 'rgba(181,255,43,0.2)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#b5ff2b', margin: '0 0 0.5rem 0' }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button
          style={{
            padding: '18px 56px',
            fontSize: '1.1rem',
            fontWeight: 700,
            background: '#b5ff2b',
            color: '#000',
            border: 'none',
            borderRadius: 12,
            cursor: 'pointer',
            fontFamily: 'inherit',
            letterSpacing: 0.5,
            transition: 'all 0.3s ease',
            boxShadow: '0 0 30px rgba(181,255,43,0.4)',
            marginBottom: '2rem',
          }}
          onMouseEnter={e => {
            e.target.style.transform = 'translateY(-4px)'
            e.target.style.boxShadow = '0 8px 40px rgba(181,255,43,0.5)'
          }}
          onMouseLeave={e => {
            e.target.style.transform = 'translateY(0)'
            e.target.style.boxShadow = '0 0 30px rgba(181,255,43,0.4)'
          }}
          onClick={onStart}
        >
          Start Optimizing
        </button>
      </div>
    </div>
  )
}
