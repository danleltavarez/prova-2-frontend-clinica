import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** DELETE /doctors/:id */
export default controller(async (request, response) => {
    await DoctorService.remove(Number(request.params.id))
    return response.status(204).end()
})
