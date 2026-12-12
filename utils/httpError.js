/** Erro de regra de negócio com status HTTP: o Service lança, o Controller responde */
export class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

/** Resposta padrão de erro para os Controllers */
export function sendError(response, error) {
    if (error instanceof HttpError) {
        return response.status(error.status).json({ error: error.message })
    }
    console.error(error)
    return response.status(500).json({ error: 'Erro interno do servidor' })
}
