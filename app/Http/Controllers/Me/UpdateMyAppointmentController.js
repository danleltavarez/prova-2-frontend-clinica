import AppointmentService from '../../../Services/AppointmentService.js'
import { controller } from '../../../../utils/controller.js'

/** PUT /me/appointments/:id */
export default controller(async (request, response) => {
    const { doctor_id, scheduled_at, notes } = request.body ?? {}
    const appointment = await AppointmentService.update(request.userId, Number(request.params.id), { doctor_id, scheduled_at, notes })
    return response.json(appointment)
})
