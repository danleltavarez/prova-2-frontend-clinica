import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'
import DoctorModel from '../Models/DoctorModel.js'

const MAX_TEXT = 500

/** Grava uma mensagem do chat: quem chama é o SaveMessageJob (worker save-message) */
function save({ roomId, userId, text, sentAt }) {
    return MessageModel.create({
        doctor_id: roomId,
        user_id: userId,
        text: String(text).slice(0, MAX_TEXT),
        sent_at: new Date(sentAt)
    })
}

/** Últimas mensagens de uma sala, em ordem cronológica, com o nome do autor */
async function latest(roomId, limit = 30) {
    const messages = await MessageModel.findAll({
        where: { doctor_id: roomId },
        include: [{ model: UserModel, as: 'user', attributes: ['id', 'name'] }],
        order: [['sent_at', 'DESC']],
        limit
    })

    return messages.reverse().map((message) => ({
        id: message.id,
        roomId: message.doctor_id,
        userId: message.user_id,
        name: message.user?.name ?? 'desconhecido',
        text: message.text,
        sentAt: new Date(message.sent_at).getTime()
    }))
}

async function roomName(roomId) {
    const doctor = await DoctorModel.findByPk(roomId, { attributes: ['name'] })
    return doctor?.name ?? null
}

export default { MAX_TEXT, save, latest, roomName }
