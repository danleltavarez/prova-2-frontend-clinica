import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

/**
 * Fila save-message. Disparado pelo Event chat:message: o websocket só distribui;
 * gravar no Postgres é trabalho deste Job, num worker.
 */
export default createJob({
    name: 'SaveMessageJob',
    handle: async ({ roomId, userId, text, sentAt }) => {
        const message = await MessageService.save({ roomId, userId, text, sentAt })
        console.log(`SaveMessageJob: mensagem ${message.id} do usuário ${userId} gravada na sala ${roomId}`)
    }
})
