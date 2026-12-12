import { createCommand } from '../../utils/command.js'
import DoctorService from '../Services/DoctorService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import rabbit from '../../database/connections/rabbit.js'
import sequelize from '../../database/connections/sequelize.js'

/** reindex: despacha um SyncElasticJob por médico. Quem indexa é sempre o worker da fila sync-elastic. */
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob para cada médico do Postgres',
    handle: async () => {
        const ids = await DoctorService.allIds()

        for (const id of ids) {
            await SyncElasticJob.dispatch('sync-elastic', { id })
        }

        console.log(`${ids.length} SyncElasticJob despachados na fila sync-elastic.`)
        await rabbit.close()
        await sequelize.close()
    }
})
