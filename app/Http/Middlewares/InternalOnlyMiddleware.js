/**
 * /metrics é só para o Prometheus, pela data-network.
 * Tudo que passa pelo Nginx chega com X-Forwarded-For: de fora, 404 (o Nginx já bloqueia; aqui é a segunda trava).
 */
export default function InternalOnlyMiddleware(request, response, next) {
    if (request.headers['x-forwarded-for']) {
        return response.status(404).json({ error: 'Não encontrado' })
    }
    return next()
}
