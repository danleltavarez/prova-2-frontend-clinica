import { createEvent } from '../../../utils/event.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

const MAX_TEXT = 500

/**
 * chat:message { roomId, text }: publica no exchange (todos da sala veem na hora)
 * e entrega o SaveMessageJob na fila save-message. O Event NÃO grava no banco.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = String(payload?.text ?? '').trim().slice(0, MAX_TEXT)
        const { userId, name } = socket.data

        // Só fala na sala em que entrou pelo chat:join (onde a N×N já foi conferida)
        if (!roomId || !text || socket.data.roomId !== roomId) {
            return
        }

        const message = { roomId, userId, name, text, sentAt: Date.now() }

        await notify('chat:message', message)
        await SaveMessageJob.dispatch('save-message', message)
    }
})
