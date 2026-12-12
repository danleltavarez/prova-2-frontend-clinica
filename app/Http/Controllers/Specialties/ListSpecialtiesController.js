import SpecialtyService from '../../../Services/SpecialtyService.js'
import { controller } from '../../../../utils/controller.js'
import { parsePagination } from '../../../../utils/paginate.js'

/** GET /specialties?page=&limit= : paginado, com cache-aside (X-Cache) */
export default controller(async (request, response) => {
    const { value, isHit } = await SpecialtyService.list(parsePagination(request.query))
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(value)
})
