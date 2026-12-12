import { Registry, Histogram, Counter, collectDefaultMetrics } from 'prom-client'

/** Métricas do nodeweb (GET /metrics). Quem coleta é o Prometheus; quem desenha é o Grafana. */
export const register = new Registry()

collectDefaultMetrics({ register })

export const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Requisições HTTP por método, rota e status',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras da listagem servidas pelo Redis',
    labelNames: ['cache'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras da listagem que foram ao Postgres',
    labelNames: ['cache'],
    registers: [register]
})

export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs entregues ao RabbitMQ, por Job',
    labelNames: ['job'],
    registers: [register]
})

// Métrica extra (criatividade): uploads de foto aceitos
export const photosUploaded = new Counter({
    name: 'doctor_photos_uploaded_total',
    help: 'Fotos de médico enviadas com sucesso',
    registers: [register]
})
