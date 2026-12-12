import AppointmentService from '../../../Services/AppointmentService.js'
import { controller } from '../../../../utils/controller.js'

/** DELETE /me/appointments/:id */
export default controller(async (request, response) => {
    await AppointmentService.remove(request.userId, Number(request.params.id))
    return response.status(204).end()
})
