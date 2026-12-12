import SpecialtyService from '../../../Services/SpecialtyService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /specialties { name, description } */
export default controller(async (request, response) => {
    const { name, description } = request.body ?? {}
    return response.status(201).json(await SpecialtyService.create({ name, description }))
})
