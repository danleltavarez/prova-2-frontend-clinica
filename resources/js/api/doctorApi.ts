import clientApi from "./_clientApi"
import { createCrudApi } from "./createCrudApi"
import type { Doctor, DoctorCreate, DoctorUpdate } from "../types/models"

export const doctorApi = {
    ...createCrudApi<Doctor, DoctorCreate, DoctorUpdate>("doctors"),

    /** POST /doctors/:id/photo (multipart/form-data) */
    uploadPhoto: async (id: number, file: File): Promise<Doctor> => {
        const form = new FormData()
        form.append("image", file)
        const { data } = await clientApi.post<Doctor>(`/doctors/${id}/photo`, form)
        return data
    },

    /** GET /doctors/:id/photo como blob: <img src> não manda o cookie por esse caminho protegido */
    getPhoto: async (id: number, signal?: AbortSignal): Promise<Blob> => {
        const { data } = await clientApi.get<Blob>(`/doctors/${id}/photo`, { responseType: "blob", signal })
        return data
    }
}
