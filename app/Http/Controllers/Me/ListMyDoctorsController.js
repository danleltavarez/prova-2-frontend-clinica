import UserDoctorService from '../../../Services/UserDoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /me/doctors: os médicos que o usuário acompanha (N×N) = as salas de chat dele */
export default controller(async (request, response) => {
    return response.json(await UserDoctorService.listDoctors(request.userId))
})
