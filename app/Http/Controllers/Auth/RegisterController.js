import UserService from '../../../Services/UserService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /users (público): cadastro com senha em bcrypt */
export default controller(async (request, response) => {
    const user = await UserService.create(request.body ?? {})
    return response.status(201).json(user)
})
