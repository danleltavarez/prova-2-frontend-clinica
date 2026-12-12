/**
 * Tool: a unidade de execução do _mcp.js.
 * description é o "prompt" da Tool: a IA lê para decidir QUANDO usar e quando NÃO usar.
 * input: schema zod dos argumentos (cada um com .describe()). handle(args) devolve um objeto.
 */
export function createTool({ name, description, input = {}, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Tool precisa receber um name válido.')
    }
    if (!description || typeof description !== 'string') {
        throw new Error(`Tool ${name} precisa de uma description.`)
    }
    if (typeof handle !== 'function') {
        throw new Error(`Tool ${name} precisa receber um handle(args) válido.`)
    }
    return { name, description, input, handle }
}
