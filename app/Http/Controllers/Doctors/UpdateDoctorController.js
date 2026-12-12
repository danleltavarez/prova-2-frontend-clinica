import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** PUT /doctors/:id */
export default controller(async (request, response) => {
    const { name, crm, bio, specialty_id } = request.body ?? {}
    return response.json(await DoctorService.update(Number(request.params.id), { name, crm, bio, specialty_id }))
})
