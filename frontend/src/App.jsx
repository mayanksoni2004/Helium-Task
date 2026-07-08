import React, { useState, useEffect } from 'react';

const AVAILABLE_EVENTS = [
  { type: 'view_product', label: '👀 View Product' },
  { type: 'add_to_cart', label: '🛒 Add to Cart' },
  { type: 'visit_sale_page', label: '🏷️ Visit Sale Page' },
  { type: 'sort_low_to_high', label: '📉 Sort: Low to High' },
  { type: 'apply_coupon', label: '🎟️ Apply Coupon' },
  { type: 'purchase', label: '💰 Complete Purchase' }
];

function App() {
  const [sessionEvents, setSessionEvents] = useState([
    { type: 'view_product', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchClassification = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ events: sessionEvents })
        });
        const data = await response.json();
        setResult(data);
      } catch (err) {
        console.error("Error fetching classification:", err);
      }
    };

    if (sessionEvents.length > 0) {
      fetchClassification();
    }
  }, [sessionEvents]);

  const addEvent = (type) => {
    setSessionEvents([...sessionEvents, { type, timestamp: new Date().toLocaleTimeString() }]);
  };

  const clearSession = () => {
    setSessionEvents([]);
    setResult(null);
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '30px', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <h2 style={{ textAlign: 'center', color: '#333' }}>🛒 Ecommerce Personalization Rules Engine</h2>
      <p style={{ textAlign: 'center', color: '#666' }}>Real-time Shopper State Classification Simulator</p>

      <div style={{ display: 'flex', gap: '30px', marginTop: '30px', flexWrap: 'wrap' }}>
        
        <div style={{ flex: 1, background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3>⚡ Event Simulator</h3>
          <p style={{ fontSize: '14px', color: '#777' }}>Click to trigger user actions in the current session:</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
            {AVAILABLE_EVENTS.map(ev => (
              <button 
                key={ev.type} 
                onClick={() => addEvent(ev.type)}
                style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ddd', backgroundColor: '#fff', cursor: 'pointer', transition: '0.2s' }}
              >
                {ev.label}
              </button>
            ))}
          </div>
          <button onClick={clearSession} style={{ width: '100%', padding: '10px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            🗑️ Clear Session Streams
          </button>

          <h4 style={{ marginTop: '20px' }}>Live Event Feed:</h4>
          <div style={{ maxHeight: '200px', overflowY: 'auto', background: '#2c3e50', color: '#fff', padding: '10px', borderRadius: '5px', fontSize: '14px' }}>
            {sessionEvents.length === 0 ? <span style={{ color: '#aaa' }}>No events in current session...</span> : 
              sessionEvents.map((e, idx) => (
                <div key={idx} style={{ margin: '5px 0', borderBottom: '1px solid #34495e', paddingBottom: '3px' }}>
                  [{e.timestamp}] <strong style={{ color: '#f1c40f' }}>{e.type.toUpperCase()}</strong>
                </div>
              ))
            }
          </div>
        </div>

        <div style={{ flex: 1, background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3>🧠 Classification Output</h3>
          {result ? (
            <div>
              <div style={{ padding: '15px', borderRadius: '5px', backgroundColor: '#e8f8f5', borderLeft: '5px solid #2ecc71', marginBottom: '15px' }}>
                <span style={{ fontSize: '14px', color: '#555' }}>Current Shopper State:</span>
                <h2 style={{ margin: '5px 0 0 0', color: '#27ae60' }}>{result.state}</h2>
              </div>

              <p><strong>🎯 Confidence Score:</strong> </p>
              <div style={{ width: '100%', backgroundColor: '#ddd', borderRadius: '10px', height: '20px', overflow: 'hidden', marginBottom: '15px' }}>
                <div style={{ width: `${result.confidence}%`, backgroundColor: '#3498db', height: '100%', textAlign: 'center', color: '#fff', fontSize: '12px', lineHeight: '20px', fontWeight: 'bold' }}>
                  {result.confidence}%
                </div>
              </div>

              <p><strong>📝 Evidence Found:</strong></p>
              <blockquote style={{ margin: '0 0 15px 0', padding: '10px 15px', background: '#f9f9f9', borderLeft: '4px solid #34495e', fontStyle: 'italic' }}>
                {result.evidence}
              </blockquote>

              <p><strong>⚡ Recommended Nudge / Action:</strong></p>
              <div style={{ padding: '12px', background: '#fef9e7', border: '1px solid #f39c12', borderRadius: '5px', fontWeight: 'bold', color: '#d35400' }}>
                {result.nudge}
              </div>
            </div>
          ) : (
            <p style={{ color: '#999' }}>Add events to see real-time classification...</p>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
