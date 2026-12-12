import UserDoctorService from '../../../Services/UserDoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** DELETE /me/doctors/:id: desassocia na N×N */
export default controller(async (request, response) => {
    await UserDoctorService.detach(request.userId, Number(request.params.id))
    return response.status(204).end()
})
