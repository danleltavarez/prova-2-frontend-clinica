import AuthService from '../../../Services/AuthService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /login { email, password } -> { token, expiresIn }. O frontend grava o token no cookie auth_token. */
export default controller(async (request, response) => {
    const { email, password } = request.body ?? {}
    const result = await AuthService.login(email, password)
    return response.json(result)
})
