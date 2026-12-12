import AppointmentService from '../../../Services/AppointmentService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /me/appointments */
export default controller(async (request, response) => {
    return response.json(await AppointmentService.listForUser(request.userId))
})
