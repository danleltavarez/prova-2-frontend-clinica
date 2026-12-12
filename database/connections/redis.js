import dotenv from 'dotenv'
import { createClient } from 'redis'

dotenv.config({ quiet: true })

const client = createClient({
    url: `redis://${process.env.REDIS_HOST ?? 'redis_host'}:${process.env.REDIS_PORT ?? 6379}`
})

client.on('error', (error) => console.error('Redis:', error.message))

// Conecta no primeiro uso; quem chega depois reaproveita a mesma promessa
let connecting = null

const connect = () => {
    connecting = connecting ?? client.connect().catch((error) => {
        connecting = null
        throw error
    })
    return connecting
}

export default {
    get: async (key) => {
        await connect()
        return client.get(key)
    },
    set: async (key, value, ttlSeconds) => {
        await connect()
        return client.set(key, value, { expiration: { type: 'EX', value: ttlSeconds } })
    },
    incr: async (key) => {
        await connect()
        return client.incr(key)
    },
    hSet: async (key, field, value) => {
        await connect()
        return client.hSet(key, field, value)
    },
    hDel: async (key, field) => {
        await connect()
        return client.hDel(key, field)
    },
    hGetAll: async (key) => {
        await connect()
        return client.hGetAll(key)
    }
}
