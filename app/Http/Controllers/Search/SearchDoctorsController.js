import SearchService from '../../../Services/SearchService.js'
import { controller } from '../../../../utils/controller.js'
import { parsePagination } from '../../../../utils/paginate.js'

/** GET /search/doctors?q=&page=&limit= : busca no Elasticsearch (multi_match + fuzziness), formato paginado */
export default controller(async (request, response) => {
    return response.json(await SearchService.searchDoctors(request.query.q, parsePagination(request.query)))
})
