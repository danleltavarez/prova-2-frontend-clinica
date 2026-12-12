import { httpDuration, httpRequests } from '../../../utils/metrics.js'

/** Mede cada requisição (método, rota e status). A rota é o padrão (/doctors/:id), nunca a URL com ids. */
export default function MetricsMiddleware(request, response, next) {
    const stopTimer = httpDuration.startTimer()

    response.on('finish', () => {
        const route = request.route ? `${request.baseUrl}${request.route.path}` : 'nao_encontrada'
        const labels = { method: request.method, route, status: response.statusCode }
        stopTimer(labels)
        httpRequests.inc(labels)
    })

    return next()
}
