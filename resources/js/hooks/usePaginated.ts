import { useState } from "react"
import { useAxios } from "./useAxios"
import type { CacheStatus, CachedPage, Paginated } from "../types/models"

export type UsePaginatedResult<T> = {
    page: number
    result: Paginated<T> | null
    cache: CacheStatus
    error: string
    isLoading: boolean
    hasPrevious: boolean
    hasNext: boolean
    goPrevious: () => void
    goNext: () => void
    refetch: () => void
}

/**
 * Peça genérica do grupo: paginação de QUALQUER listagem que devolva Paginated<T>.
 * O botão "Próxima" depende do campo next da API.
 */
export function usePaginated<T>(
    fetchPage: (page: number, limit: number, signal: AbortSignal) => Promise<CachedPage<T>>,
    limit = 10
): UsePaginatedResult<T> {
    const [page, setPage] = useState(1)
    const { data, error, isLoading, refetch } = useAxios<CachedPage<T>>((signal) => fetchPage(page, limit, signal), [page, limit])

    const result = data?.page ?? null
    const hasNext = result?.next !== null && result?.next !== undefined
    const hasPrevious = page > 1

    const goPrevious = () => setPage((current) => Math.max(1, current - 1))
    const goNext = () => setPage((current) => result?.next ?? current)

    return { page, result, cache: data?.cache ?? null, error, isLoading, hasPrevious, hasNext, goPrevious, goNext, refetch }
}
