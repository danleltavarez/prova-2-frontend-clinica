import pg from 'pg'

const { Pool } = pg

/** Conexão "crua" com o Postgres, usada pelas migrations e pelo seed (SQL puro) */
let pool = null

const connect = () => {
    pool = pool ?? new Pool({
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT ?? 5432),
        database: process.env.POSTGRES_DB,
        user: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD
    })
    return pool
}

export default {
    query: (sql, params = []) => connect().query(sql, params),
    close: async () => {
        if (!pool) {
            return
        }
        await pool.end()
        pool = null
    }
}
