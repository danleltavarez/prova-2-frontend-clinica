import { register } from '../../../utils/metrics.js'

/** GET /metrics: o texto que o Prometheus coleta (pela data-network) */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
