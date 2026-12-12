import redis from '../../database/connections/redis.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

const TTL_SECONDS = 60

const versionKey = (namespace) => `cache:${namespace}:version`

/**
 * Cache-aside no Redis.
 * Cada listagem tem um "namespace" (doctors, specialties) com um número de versão.
 * Invalidar = incrementar a versão: todas as chaves antigas deixam de ser lidas e expiram pelo TTL.
 */
async function remember(namespace, suffix, loader) {
    try {
        const version = (await redis.get(versionKey(namespace))) ?? '0'
        const key = `cache:${namespace}:v${version}:${suffix}`
        const cached = await redis.get(key)

        if (cached) {
            cacheHits.inc({ cache: namespace })
            return { value: JSON.parse(cached), isHit: true }
        }

        const value = await loader()
        await redis.set(key, JSON.stringify(value), TTL_SECONDS)
        cacheMisses.inc({ cache: namespace })
        return { value, isHit: false }
    } catch (error) {
        // Redis fora do ar não derruba a listagem: vai direto ao Postgres
        console.error(`Cache ${namespace} indisponível:`, error.message)
        cacheMisses.inc({ cache: namespace })
        return { value: await loader(), isHit: false }
    }
}

async function invalidate(...namespaces) {
    await Promise.all(namespaces.map((namespace) => redis.incr(versionKey(namespace))))
}

export default { TTL_SECONDS, remember, invalidate }
