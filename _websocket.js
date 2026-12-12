import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import bootstrap from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import parseCookies from './utils/parseCookies.js'
import rabbit from './database/connections/rabbit.js'
import AuthService from './app/Services/AuthService.js'
import PresenceService, { HEARTBEAT_MS } from './app/Services/PresenceService.js'

/**
 * Entrypoint websocket: segura os túneis (Socket.IO) e distribui eventos pelo RabbitMQ.
 * A unidade de execução é o Event (app/Events); este arquivo não conhece nenhum.
 */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
    .name('websocket')
    .option('--exchange <exchange>', 'Exchange fanout que este servidor assina', 'notifications')
    .option('--port <port>', 'Porta do servidor websocket', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()
const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

// O Event só enxerga notify: o exchange fica preso aqui
const notify = (event, payload) => rabbit.notify(exchange, event, payload)

// JWT no handshake, vindo do cookie auth_token: sem token válido a conexão nem abre
io.use((socket, next) => {
    try {
        const { auth_token: token } = parseCookies(socket.handshake.headers.cookie)
        socket.data.userId = AuthService.verify(token)
        return next()
    } catch (error) {
        return next(new Error(error.message))
    }
})

io.on('connection', (socket) => {
    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error.message)
            })
        })
    }

    socket.on('disconnect', async () => {
        const { roomId } = socket.data
        if (!roomId) {
            return
        }
        try {
            await PresenceService.leave(roomId, socket.id)
            await notify('chat:presence', { roomId, users: await PresenceService.list(roomId) })
        } catch (error) {
            console.error('Erro ao atualizar a presença:', error.message)
        }
    })
})

// Volta do exchange: a fila dinâmica DESTE servidor entrega aos clientes DELE que estão na sala
await rabbit.subscribe(exchange, (event, payload) => {
    io.to(`room:${payload.roomId}`).emit(event, payload)
})

// Renova a presença de quem está conectado NESTE servidor
const renewPresence = async () => {
    const inRoom = [...io.sockets.sockets.values()].filter(({ data }) => data.roomId)
    await Promise.all(inRoom.map(({ id, data }) => PresenceService.join(data.roomId, id, data)))
}
setInterval(() => {
    renewPresence().catch((error) => console.error('Erro ao renovar a presença:', error.message))
}, HEARTBEAT_MS)

const shutdown = async () => {
    io.close()
    await rabbit.close()
    process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => {
    console.log(`Websocket na porta ${port}, exchange "${exchange}", Events: ${Object.keys(events).join(', ')}`)
})
