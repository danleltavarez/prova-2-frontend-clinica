const MAX_LIMIT = 50

/** Lê ?page= e ?limit= com valores padrão e limites */
export function parsePagination(query = {}) {
    const page = Math.max(1, Number(query.page) || 1)
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || 10))
    return { page, limit, offset: (page - 1) * limit }
}

/** Monta a resposta paginada: { page, limit, total, next, data } */
export function toPaginated({ page, limit }, total, data) {
    const next = page * limit < total ? page + 1 : null
    return { page, limit, total, next, data }
}
