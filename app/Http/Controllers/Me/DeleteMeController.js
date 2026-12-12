import UserService from '../../../Services/UserService.js'
import { controller } from '../../../../utils/controller.js'

/** DELETE /me: exclui a própria conta */
export default controller(async (request, response) => {
    await UserService.remove(request.userId)
    return response.status(204).end()
})
