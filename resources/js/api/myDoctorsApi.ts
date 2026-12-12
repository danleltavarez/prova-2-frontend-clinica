import clientApi from "./_clientApi"
import type { Doctor } from "../types/models"

/** N×N: os médicos que eu acompanho (também são as minhas salas de chat) */
export const myDoctorsApi = {
    list: async (signal?: AbortSignal): Promise<Doctor[]> => {
        const { data } = await clientApi.get<Doctor[]>("/me/doctors", { signal })
        return data
    },
    attach: async (doctorIds: number[]): Promise<Doctor[]> => {
        const { data } = await clientApi.post<Doctor[]>("/me/doctors", { doctorIds })
        return data
    },
    detach: async (doctorId: number): Promise<void> => {
        await clientApi.delete(`/me/doctors/${doctorId}`)
    }
}
