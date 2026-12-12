import AuthService from '../../Services/AuthService.js'
import { sendError } from '../../../utils/httpError.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token; ausente, inválido ou expirado = 401 (com mensagens diferentes).
 * O id do usuário vem SÓ do token e fica em request.userId.
 */
export default function AuthMiddleware(request, response, next) {
    try {
        request.userId = AuthService.verify(request.cookies?.auth_token)
        return next()
    } catch (error) {
        return sendError(response, error)
    }
}
