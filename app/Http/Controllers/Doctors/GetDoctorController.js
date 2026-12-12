import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /doctors/:id */
export default controller(async (request, response) => {
    return response.json(await DoctorService.findById(Number(request.params.id)))
})
