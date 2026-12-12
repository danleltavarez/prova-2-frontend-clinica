import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Job: a unidade de execução do _worker.js.
 * handle(payload): o Job só enxerga o payload (só dados) e chama um Service.
 * dispatch(queue, payload): entrega o Job na fila; quem executa é o worker daquela fila.
 */
export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }
    if (typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }

    const dispatch = async (queue, payload = {}) => {
        if (!queue) {
            throw new Error(`dispatch do ${name} precisa da fila.`)
        }
        await rabbit.publish(queue, { job: name, payload })
        jobsDispatched.inc({ job: name })
    }

    return { name, handle, dispatch }
}
