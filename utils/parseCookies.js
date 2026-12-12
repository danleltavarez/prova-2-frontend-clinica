/** Transforma o cabeçalho Cookie ("a=1; b=2") num objeto { a: '1', b: '2' }. Usado pela API e pelo websocket. */
export default function parseCookies(header = '') {
    return Object.fromEntries(
        header
            .split(';')
            .map((part) => part.trim())
            .filter((part) => part.includes('='))
            .map((part) => {
                const index = part.indexOf('=')
                return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))]
            })
    )
}
