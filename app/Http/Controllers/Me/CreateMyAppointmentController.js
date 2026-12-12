import AppointmentService from '../../../Services/AppointmentService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /me/appointments { doctor_id, scheduled_at, notes }: o dono vem do token, nunca do corpo */
export default controller(async (request, response) => {
    const { doctor_id, scheduled_at, notes } = request.body ?? {}
    const appointment = await AppointmentService.create(request.userId, { doctor_id, scheduled_at, notes })
    return response.status(201).json(appointment)
})
