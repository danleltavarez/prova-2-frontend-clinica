import UserService from '../../../Services/UserService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /me: o usuário vem do token, nunca da URL */
export default controller(async (request, response) => {
    return response.json(await UserService.findById(request.userId))
})
