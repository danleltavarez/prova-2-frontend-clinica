import { createEvent } from '../../../utils/event.js'

/** chat:typing { roomId }: efêmero, não grava nada; quem digita vem do token, não do payload */
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { userId, name } = socket.data

        if (!roomId || socket.data.roomId !== roomId) {
            return
        }

        await notify('chat:typing', { roomId, userId, name })
    }
})
