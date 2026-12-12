import SpecialtyService from '../../../Services/SpecialtyService.js'
import { controller } from '../../../../utils/controller.js'

/** DELETE /specialties/:id */
export default controller(async (request, response) => {
    await SpecialtyService.remove(Number(request.params.id))
    return response.status(204).end()
})
