import postgres from '../../database/connections/postgres.js'
import { createCommand } from '../../utils/command.js'
import seed from '../../database/seeds/clinicSeed.js'

/** seed: apaga e popula todas as entidades (inclusive a N×N). Usuário de teste: teste@exemplo.com / 123456 */
export default createCommand({
    name: 'seed',
    description: 'Popula o banco com dados de teste (apaga os dados atuais)',
    handle: async () => {
        await postgres.query('BEGIN')
        try {
            await seed(postgres)
            await postgres.query('COMMIT')
            console.log('Seed concluído. Login: teste@exemplo.com / 123456')
            console.log('Agora rode o reindex para popular o Elasticsearch.')
        } catch (error) {
            await postgres.query('ROLLBACK')
            throw error
        } finally {
            await postgres.close()
        }
    }
})
