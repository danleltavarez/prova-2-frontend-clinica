import clientApi from "./_clientApi"
import type { Appointment, AppointmentCreate, AppointmentUpdate } from "../types/models"

/** CRUD de /me/appointments: o dono é sempre quem está no cookie */
export const appointmentApi = {
    list: async (signal?: AbortSignal): Promise<Appointment[]> => {
        const { data } = await clientApi.get<Appointment[]>("/me/appointments", { signal })
        return data
    },
    create: async (body: AppointmentCreate): Promise<Appointment> => {
        const { data } = await clientApi.post<Appointment>("/me/appointments", body)
        return data
    },
    update: async (id: number, body: AppointmentUpdate): Promise<Appointment> => {
        const { data } = await clientApi.put<Appointment>(`/me/appointments/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/me/appointments/${id}`)
    }
}
