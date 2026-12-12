import DoctorElasticService from './DoctorElasticService.js'
import DoctorService from './DoctorService.js'
import { toPaginated } from '../../utils/paginate.js'

/**
 * Busca de médicos em duas etapas: o Elasticsearch decide QUEM aparece (e a ordem);
 * o Postgres entrega os dados (fonte da verdade). Usado pelo Controller e pela Tool do MCP.
 */
async function searchDoctors(q, pagination) {
    const { total, ids } = await DoctorElasticService.searchIds(q, pagination)
    const data = ids.length ? await DoctorService.findByIds(ids) : []
    return toPaginated(pagination, total, data)
}

export default { searchDoctors }
