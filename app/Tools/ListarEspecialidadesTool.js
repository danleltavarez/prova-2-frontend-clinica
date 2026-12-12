import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import SpecialtyService from '../Services/SpecialtyService.js'

export default createTool({
    name: 'listar_especialidades',
    description:
        'Lista as especialidades médicas cadastradas na clínica (id, nome e descrição), em ordem alfabética e paginadas. ' +
        'Use quando perguntarem quais especialidades a clínica atende ou quantas existem. ' +
        'NÃO use para procurar um médico específico (use buscar_medicos).',
    input: {
        pagina: z.number().int().min(1).default(1).describe('Número da página (começa em 1).'),
        limite: z.number().int().min(1).max(50).default(20).describe('Itens por página (1 a 50). Padrão: 20.')
    },
    handle: async ({ pagina, limite }) => {
        const { value } = await SpecialtyService.list({ page: pagina, limit: limite, offset: (pagina - 1) * limite })
        return value
    }
})
