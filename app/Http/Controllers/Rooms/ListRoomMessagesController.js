import UserDoctorService from '../../../Services/UserDoctorService.js'
import MessageService from '../../../Services/MessageService.js'
import { controller } from '../../../../utils/controller.js'
import { HttpError } from '../../../../utils/httpError.js'

/** GET /rooms/:id/messages : histórico da sala, só para quem tem a N×N com o médico */
export default controller(async (request, response) => {
    const roomId = Number(request.params.id)
    if (!(await UserDoctorService.isLinked(request.userId, roomId))) {
        throw new HttpError(403, 'Você não acompanha esse médico')
    }
    return response.json(await MessageService.latest(roomId, 50))
})
