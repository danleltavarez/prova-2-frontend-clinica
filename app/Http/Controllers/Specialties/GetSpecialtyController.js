import SpecialtyService from '../../../Services/SpecialtyService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /specialties/:id */
export default controller(async (request, response) => {
    return response.json(await SpecialtyService.findById(Number(request.params.id)))
})
