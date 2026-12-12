import { createEvent } from '../../../utils/event.js'
import UserDoctorService from '../../Services/UserDoctorService.js'
import UserService from '../../Services/UserService.js'
import PresenceService from '../../Services/PresenceService.js'

/**
 * chat:join { roomId }: entra na sala de um médico.
 * Quem é o usuário vem do token (socket.data.userId), nunca do payload.
 * Só entra quem tem a relação N×N com o médico (conferida pelo Service).
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { userId } = socket.data

        if (!roomId) {
            return
        }

        const isLinked = await UserDoctorService.isLinked(userId, roomId)
        if (!isLinked) {
            socket.emit('chat:error', { message: 'Você só entra na sala de um médico que acompanha' })
            return
        }

        const user = await UserService.findById(userId)
        const previousRoom = socket.data.roomId

        if (previousRoom && previousRoom !== roomId) {
            socket.leave(`room:${previousRoom}`)
            await PresenceService.leave(previousRoom, socket.id)
            await notify('chat:presence', { roomId: previousRoom, users: await PresenceService.list(previousRoom) })
        }

        socket.data.roomId = roomId
        socket.data.name = user.name
        socket.join(`room:${roomId}`)
        socket.emit('chat:joined', { roomId })

        await PresenceService.join(roomId, socket.id, { userId, name: user.name })
        await notify('chat:presence', { roomId, users: await PresenceService.list(roomId) })
    }
})
