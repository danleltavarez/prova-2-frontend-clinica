import { createJob } from '../../utils/job.js'
import DoctorElasticService from '../Services/DoctorElasticService.js'

/**
 * Fila sync-elastic. O ÚNICO lugar que escreve no índice do Elasticsearch.
 * Payload: só o id. O Service lê o estado atual no Postgres e espelha no índice (cria, atualiza ou remove).
 */
export default createJob({
    name: 'SyncElasticJob',
    handle: async ({ id }) => {
        const result = await DoctorElasticService.sync(id)
        console.log(`SyncElasticJob: médico ${id} -> ${result}`)
    }
})
