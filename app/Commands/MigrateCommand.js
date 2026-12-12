import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import { createCommand } from '../../utils/command.js'

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'database', 'migrations')

/** migrate: executa as migrations pendentes (todas as tabelas, inclusive a pivô e a de mensagens) */
export default createCommand({
    name: 'migrate',
    description: 'Executa as migrations pendentes',
    handle: async () => {
        await postgres.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `)

        const { rows } = await postgres.query('SELECT name FROM migrations')
        const executed = new Set(rows.map(({ name }) => name))
        const files = (await fs.readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.js')).sort()
        const pending = files.filter((file) => !executed.has(file))

        for (const file of pending) {
            const migration = await import(pathToFileURL(path.join(MIGRATIONS_DIR, file)).href)

            await postgres.query('BEGIN')
            try {
                await migration.up(postgres)
                await postgres.query('INSERT INTO migrations (name) VALUES ($1)', [file])
                await postgres.query('COMMIT')
                console.log(`✓ ${file}`)
            } catch (error) {
                await postgres.query('ROLLBACK')
                throw error
            }
        }

        console.log(pending.length ? 'Migrations finalizadas.' : 'Nenhuma migration pendente.')
        await postgres.close()
    }
})
