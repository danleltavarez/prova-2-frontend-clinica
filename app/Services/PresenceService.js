import redis from '../../database/connections/redis.js'

/**
 * Quem está online em cada sala, guardado no Redis (estado efêmero, não é o banco).
 * Fica fora da memória do processo para funcionar com várias réplicas do websocket.
 * Chave: presence:room:<id>  ->  hash { socketId: JSON({ userId, name, seenAt }) }
 * O websocket renova o seenAt de tempos em tempos: se ele cair sem avisar, o registro vence sozinho.
 */
export const HEARTBEAT_MS = 10_000
const EXPIRES_MS = 3 * HEARTBEAT_MS

const key = (roomId) => `presence:room:${roomId}`

async function join(roomId, socketId, { userId, name }) {
    await redis.hSet(key(roomId), socketId, JSON.stringify({ userId, name, seenAt: Date.now() }))
}

async function leave(roomId, socketId) {
    await redis.hDel(key(roomId), socketId)
}

/** Lista sem repetir o usuário (a mesma pessoa pode estar em duas abas) */
async function list(roomId) {
    const entries = Object.values(await redis.hGetAll(key(roomId))).map((value) => JSON.parse(value))
    const active = entries.filter(({ seenAt }) => Date.now() - seenAt < EXPIRES_MS)
    const byUser = new Map(active.map(({ userId, name }) => [userId, { userId, name }]))
    return [...byUser.values()]
}

export default { join, leave, list }
