import UserService from '../../../Services/UserService.js'
import { controller } from '../../../../utils/controller.js'

/** PUT /me { name?, email?, password? } */
export default controller(async (request, response) => {
    const { name, email, password } = request.body ?? {}
    return response.json(await UserService.update(request.userId, { name, email, password }))
})
