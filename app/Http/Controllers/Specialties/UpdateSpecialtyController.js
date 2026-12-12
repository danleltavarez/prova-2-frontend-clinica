import SpecialtyService from '../../../Services/SpecialtyService.js'
import { controller } from '../../../../utils/controller.js'

/** PUT /specialties/:id */
export default controller(async (request, response) => {
    const { name, description } = request.body ?? {}
    return response.json(await SpecialtyService.update(Number(request.params.id), { name, description }))
})
