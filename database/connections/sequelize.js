import dotenv from 'dotenv'
import { Sequelize } from 'sequelize'

dotenv.config({ quiet: true })

/** Conexão do ORM: os Models usam esta instância */
export default new Sequelize(
    process.env.POSTGRES_DB,
    process.env.POSTGRES_USER,
    process.env.POSTGRES_PASSWORD,
    {
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT ?? 5432),
        dialect: 'postgres',
        logging: false
    }
)
