import clientApi from "./_clientApi"
import type { Doctor, Paginated } from "../types/models"

/** GET /search/doctors?q= (Elasticsearch) */
export const searchDoctorsApi = async (q: string, page = 1, signal?: AbortSignal): Promise<Paginated<Doctor>> => {
    const { data } = await clientApi.get<Paginated<Doctor>>("/search/doctors", { params: { q, page, limit: 10 }, signal })
    return data
}
