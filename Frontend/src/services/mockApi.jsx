// ============================================================
// MOCK API — simulates the backend for frontend-only testing
// To enable:  set VITE_USE_MOCK=true in a .env.local file
// To disable: remove that file or set VITE_USE_MOCK=false
// ============================================================

const delay = (ms = 200) => new Promise(res => setTimeout(res, ms))

// ---- Seed mock data ----------------------------------------

const GROUPS = {
  'Group A': [['MEX','Mexico'],['RSA','South Africa'],['KOR','South Korea'],['CZE','Czechia']],
  'Group B': [['CAN','Canada'],['BIH','Bosnia & Herzegovina'],['QAT','Qatar'],['SUI','Switzerland']],
  'Group C': [['BRA','Brazil'],['MAR','Morocco'],['HAI','Haiti'],['SCO','Scotland']],
  'Group D': [['USA','USA'],['PAR','Paraguay'],['AUS','Australia'],['TUR','Türkiye']],
  'Group E': [['GER','Germany'],['CUW','Curaçao'],['CIV','Côte d\'Ivoire'],['ECU','Ecuador']],
  'Group F': [['NED','Netherlands'],['JPN','Japan'],['SWE','Sweden'],['TUN','Tunisia']],
  'Group G': [['BEL','Belgium'],['EGY','Egypt'],['IRN','IR Iran'],['NZL','New Zealand']],
  'Group H': [['ESP','Spain'],['CPV','Cabo Verde'],['KSA','Saudi Arabia'],['URU','Uruguay']],
  'Group I': [['FRA','France'],['SEN','Senegal'],['IRQ','Iraq'],['NOR','Norway']],
  'Group J': [['ARG','Argentina'],['ALG','Algeria'],['AUT','Austria'],['JOR','Jordan']],
  'Group K': [['POR','Portugal'],['COD','Congo DR'],['UZB','Uzbekistan'],['COL','Colombia']],
  'Group L': [['ENG','England'],['CRO','Croatia'],['GHA','Ghana'],['PAN','Panama']],
}

function buildStickers() {
  const stickers = []
  let id = 1
  for (const [group, nations] of Object.entries(GROUPS)) {
    for (const [code, name] of nations) {
      for (let n = 1; n <= 20; n++) {
        stickers.push({ id: id++, code: `${code}${n}`, section: code, number: n, sectionName: name, groupName: group })
      }
    }
  }
  for (let n = 1; n <= 19; n++) stickers.push({ id: id++, code: `FWC${n}`, section: 'FWC', number: n, sectionName: 'FIFA World Cup History', groupName: 'Special' })
  stickers.push({ id: id++, code: 'PANINI1', section: 'PANINI', number: 1, sectionName: 'Panini', groupName: 'Special' })
  for (let n = 1; n <= 12; n++) stickers.push({ id: id++, code: `CC${n}`, section: 'CC', number: n, sectionName: 'Coca-Cola', groupName: 'Special' })
  return stickers
}

const ALL_STICKERS = buildStickers()

// Persist collected state in localStorage for a realistic testing experience
function getCollected() {
  try { return new Set(JSON.parse(localStorage.getItem('mock_collected') || '[]')) }
  catch { return new Set() }
}
function saveCollected(set) {
  localStorage.setItem('mock_collected', JSON.stringify([...set]))
}

// Mock users
const MOCK_USERS = [
  { id: 1, username: 'admin',   displayName: 'Admin',       role: 'Admin', isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 2, username: 'robin',   displayName: 'Robin',       role: 'User',  isActive: true, createdAt: '2026-01-02T00:00:00Z' },
  { id: 3, username: 'testuser', displayName: 'Test User',  role: 'User',  isActive: true, createdAt: '2026-01-03T00:00:00Z' },
]

// ---- Mock handlers -----------------------------------------

export const mockAuth = {
  login: async (username, password) => {
    await delay()
    const user = MOCK_USERS.find(u => u.username.toLowerCase() === username.toLowerCase())
    if (!user || password !== 'Admin123!') throw { response: { data: { message: 'Invalid username or password' } } }
    return { data: { token: 'mock-jwt-token', ...user } }
  },
  me: async () => {
    await delay()
    return { data: MOCK_USERS[0] }
  },
  changePassword: async () => {
    await delay()
    return { data: { message: 'Password changed successfully' } }
  },
}

export const mockStickers = {
  getAll: async () => {
    await delay(400)
    const collected = getCollected()
    return { data: ALL_STICKERS.map(s => ({ ...s, collected: collected.has(s.code) })) }
  },
  toggle: async (code) => {
    await delay(100)
    const collected = getCollected()
    collected.has(code) ? collected.delete(code) : collected.add(code)
    saveCollected(collected)
    return { data: { message: 'Toggled' } }
  },
  getStats: async () => {
    await delay(300)
    const collected = getCollected()
    const total = ALL_STICKERS.length
    const totalCollected = ALL_STICKERS.filter(s => collected.has(s.code)).length

    const sectionMap = {}
    for (const s of ALL_STICKERS) {
      if (!sectionMap[s.section]) sectionMap[s.section] = { section: s.section, sectionName: s.sectionName, groupName: s.groupName, total: 0, collected: 0 }
      sectionMap[s.section].total++
      if (collected.has(s.code)) sectionMap[s.section].collected++
    }

    const sectionStats = Object.values(sectionMap).map(s => ({
      ...s,
      percentage: s.total ? Math.round((s.collected / s.total) * 1000) / 10 : 0
    }))

    return {
      data: {
        userId: 1, username: 'admin', displayName: 'Admin',
        totalCollected, totalStickers: total,
        overallPercentage: total ? Math.round((totalCollected / total) * 1000) / 10 : 0,
        sectionStats
      }
    }
  },
  getLeaderboard: async () => {
    await delay(300)
    const collected = getCollected()
    const total = ALL_STICKERS.length
    // Give mock users some fake progress
    const mockCounts = [collected.size, Math.floor(total * 0.42), Math.floor(total * 0.18)]
    return {
      data: MOCK_USERS.map((u, i) => ({
        rank: i + 1,
        username: u.username,
        displayName: u.displayName,
        totalCollected: mockCounts[i] ?? 0,
        totalStickers: total,
        overallPercentage: Math.round((mockCounts[i] / total) * 1000) / 10
      }))
    }
  },
}

export const mockUsers = {
  getAll: async () => { await delay(); return { data: MOCK_USERS } },
  create: async (data) => {
    await delay()
    const newUser = { id: Date.now(), ...data, isActive: true, createdAt: new Date().toISOString() }
    MOCK_USERS.push(newUser)
    return { data: newUser }
  },
  update: async (id, data) => { await delay(); return { data: { id, ...data } } },
  resetPassword: async () => { await delay(); return { data: { message: 'Password reset' } } },
  deactivate: async () => { await delay(); return { data: { message: 'Deactivated' } } },
  getUserStats: async () => mockStickers.getStats(),
}
