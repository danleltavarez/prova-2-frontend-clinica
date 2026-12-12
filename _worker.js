import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

/** Entrypoint worker: consome UMA fila e executa os Jobs (app/Jobs). Não conhece nenhum Job. */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
    .name('worker')
    .option('--queue <queue>', 'Fila do RabbitMQ que este worker consome', 'default')
    .parse(process.argv)

const { queue } = program.opts()
const jobs = await loadJobs(path.join(__dirname, 'app', 'Jobs'))

const shutdown = async () => {
    await rabbit.close()
    process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

const readMessage = (msg) => {
    try {
        return JSON.parse(msg.content.toString())
    } catch {
        return {}
    }
}

await rabbit.consume(queue, async (msg) => {
    const { job, payload } = readMessage(msg)
    const handle = jobs[job]

    if (!handle) {
        console.error(`Job desconhecido na fila ${queue}: ${job}`)
        return
    }

    try {
        await handle(payload)
    } catch (error) {
        console.error(`Erro no ${job}:`, error.message)
    }
})

console.log(`Worker pronto na fila "${queue}" com os Jobs: ${Object.keys(jobs).join(', ')}`)
