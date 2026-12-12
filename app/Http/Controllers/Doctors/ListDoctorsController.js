import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'
import { parsePagination } from '../../../../utils/paginate.js'

/** GET /doctors?page=&limit= : paginado, com cache-aside (cabeçalho X-Cache: HIT ou MISS) */
export default controller(async (request, response) => {
    const { value, isHit } = await DoctorService.list(parsePagination(request.query))
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(value)
})
