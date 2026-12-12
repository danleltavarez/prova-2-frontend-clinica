import elastic from '../../database/connections/elastic.js'
import DoctorModel from '../Models/DoctorModel.js'
import SpecialtyModel from '../Models/SpecialtyModel.js'

/**
 * Índice "doctors" no Elasticsearch. O Postgres é a fonte da verdade; o índice guarda só o que a busca precisa.
 * Escrever (sync) é trabalho EXCLUSIVO do SyncElasticJob; buscar (search) atende o Controller e a Tool.
 */
const INDEX = 'doctors'
const SEARCH_FIELDS = ['name^3', 'specialty^2', 'bio', 'crm']

const toDocument = (doctor) => ({
    name: doctor.name,
    crm: doctor.crm,
    bio: doctor.bio,
    specialty: doctor.specialty?.name ?? null
})

/** Espelha o estado ATUAL do médico: existe -> index; não existe mais -> delete */
async function sync(id) {
    const doctor = await DoctorModel.findByPk(id, { include: [{ model: SpecialtyModel, as: 'specialty' }] })

    if (!doctor) {
        const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, {
            params: { refresh: 'true' },
            validateStatus: (status) => status === 200 || status === 404
        })
        return data.result ?? 'not_found'
    }

    const { data } = await elastic.put(`/${INDEX}/_doc/${doctor.id}`, toDocument(doctor), { params: { refresh: 'true' } })
    return data.result
}

/** Busca com multi_match: tolera erro de digitação (fuzziness) e palavra incompleta (bool_prefix). Devolve só ids e total. */
async function searchIds(q, { page, limit }) {
    const text = String(q ?? '').trim()
    const query = text
        ? {
            bool: {
                should: [
                    { multi_match: { query: text, fields: SEARCH_FIELDS, fuzziness: 'AUTO' } },      // "cardiolgia"
                    { multi_match: { query: text, fields: SEARCH_FIELDS, type: 'bool_prefix' } }     // "cardio"
                ],
                minimum_should_match: 1
            }
        }
        : { match_all: {} }

    const response = await elastic.post(`/${INDEX}/_search`, {
        _source: false,
        from: (page - 1) * limit,
        size: limit,
        track_total_hits: true,
        query
    }, { validateStatus: (status) => status === 200 || status === 404 })

    // Índice ainda não existe (nada indexado): busca vazia, não erro
    if (response.status === 404) {
        return { total: 0, ids: [] }
    }

    return {
        total: response.data.hits.total.value,
        ids: response.data.hits.hits.map((hit) => Number(hit._id))
    }
}

export default { INDEX, toDocument, sync, searchIds }
