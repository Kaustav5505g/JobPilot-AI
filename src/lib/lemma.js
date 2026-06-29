const POD_ID = import.meta.env.VITE_LEMMA_POD_ID || '019f065c-eefb-778f-8294-cda4b482ee16'
const BASE = `https://lemma.work/api/v1/pods/${POD_ID}`

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${import.meta.env.VITE_LEMMA_TOKEN || ''}`,
})

// Records (table rows)
export const getRecords = async (table) => {
  const res = await fetch(`${BASE}/tables/${table}/records`, { headers: headers() })
  const data = await res.json()
  return data.items || data.records || data || []
}

export const createRecord = async (table, fields) => {
  const res = await fetch(`${BASE}/tables/${table}/records`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(fields),
  })
  return res.json()
}

export const updateRecord = async (table, id, fields) => {
  const res = await fetch(`${BASE}/tables/${table}/records/${id}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(fields),
  })
  return res.json()
}

export const deleteRecord = async (table, id) => {
  const res = await fetch(`${BASE}/tables/${table}/records/${id}`, {
    method: 'DELETE',
    headers: headers(),
  })
  return res.ok
}

// Run an agent
export const runAgent = async (agentSlug, message) => {
  const res = await fetch(`${BASE}/agents/${agentSlug}/run`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ message }),
  })
  const data = await res.json()
  return data.output || data.result || data.message || ''
}

export const askAI = async (prompt) => {
  try {
    const key = import.meta.env.VITE_OPENROUTER_API_KEY
    if (!key) return null
    
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'JobPilot AI',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1500,
      }),
    })
    const text = await res.text()
    const data = JSON.parse(text)
    return data.choices?.[0]?.message?.content || ''
  } catch(e) {
    console.error('AI error:', e)
    return null
  }
}