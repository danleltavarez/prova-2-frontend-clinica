import clientApi from "./_clientApi"
import type { CacheStatus, CachedPage, Paginated } from "../types/models"

const readCache = (value: unknown): CacheStatus => (value === "HIT" || value === "MISS" ? value : null)

/**
 * Fábrica genérica de CRUD: o mesmo código tipado atende qualquer entidade.
 * T = o Model; TCreate = corpo de criação; TUpdate = corpo de edição (por padrão Partial<TCreate>).
 */
export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page = 1, limit = 10, signal?: AbortSignal): Promise<CachedPage<T>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        return { page: response.data, cache: readCache(response.headers["x-cache"]) }
    },
    get: async (id: number, signal?: AbortSignal): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`, { signal })
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
