import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import SearchService from '../Services/SearchService.js'

export default createTool({
    name: 'buscar_medicos',
    description:
        'Busca médicos da clínica por texto livre (nome, especialidade, CRM ou trecho da biografia), com tolerância a erro de digitação. ' +
        'Use quando perguntarem "tem algum cardiologista?", "quem é o Dr. Fulano?" ou procurarem um médico por assunto. ' +
        'NÃO use para listar as especialidades existentes (use listar_especialidades) nem para ler o chat (use ultimas_mensagens_da_sala). ' +
        'Devolve id, nome, CRM, especialidade e bio.',
    input: {
        termo: z.string().min(1).describe('O que procurar, por exemplo "cardio", "Ana" ou "pediatria".'),
        limite: z.number().int().min(1).max(20).default(5).describe('Quantos médicos devolver (1 a 20). Padrão: 5.')
    },
    handle: async ({ termo, limite }) => {
        const result = await SearchService.searchDoctors(termo, { page: 1, limit: limite, offset: 0 })
        return {
            total: result.total,
            medicos: result.data.map(({ id, name, crm, bio, specialty }) => ({ id, name, crm, bio, specialty: specialty?.name ?? null }))
        }
    }
})
