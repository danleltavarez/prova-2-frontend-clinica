import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Lê as mensagens mais recentes do chat da sala de um médico (cada sala é um médico, identificado pelo id do médico). ' +
        'Use quando perguntarem o que foi conversado na sala de um médico ou quem falou por último. ' +
        'Se você só tem o nome do médico, primeiro descubra o id com buscar_medicos. ' +
        'Devolve autor, texto e horário, em ordem cronológica. Nunca devolve e-mail nem senha.',
    input: {
        sala: z.number().int().min(1).describe('Id do médico dono da sala.'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantas mensagens devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ sala, limite }) => {
        const medico = await MessageService.roomName(sala)
        if (!medico) {
            return { erro: `Não existe médico com id ${sala}` }
        }
        const mensagens = await MessageService.latest(sala, limite)
        return {
            sala: medico,
            mensagens: mensagens.map(({ name, text, sentAt }) => ({ autor: name, texto: text, horario: new Date(sentAt).toISOString() }))
        }
    }
})
