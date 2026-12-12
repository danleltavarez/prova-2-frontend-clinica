/**
 * Command: a unidade de execução do _command.js (roda a pedido do terminal).
 * handle(options): faz o trabalho chamando os Services.
 */
export function createCommand({ name, description = '', options = [], handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }
    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle() válido.`)
    }
    return { name, description, options, handle }
}
