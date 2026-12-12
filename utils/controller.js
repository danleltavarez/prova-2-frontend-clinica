import { sendError } from './httpError.js'

/** Envolve um Controller: qualquer erro lançado pelo Service vira a resposta de erro padrão */
export const controller = (handler) => async (request, response) => {
    try {
        return await handler(request, response)
    } catch (error) {
        return sendError(response, error)
    }
}
