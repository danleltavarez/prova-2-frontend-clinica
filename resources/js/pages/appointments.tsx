import { useState } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { AppointmentForm } from "../components/AppointmentForm"
import { AppointmentList } from "../components/AppointmentList"
import { useAxios } from "../hooks/useAxios"
import { appointmentApi } from "../api/appointmentApi"
import { doctorApi } from "../api/doctorApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Appointment, AppointmentCreate } from "../types/models"

/** V5 - Minhas consultas: CRUD de /me/appointments (o que pertence ao usuário) */
function AppointmentsPage() {
    const appointments = useAxios(appointmentApi.list, [])
    const doctors = useAxios((signal) => doctorApi.list(1, 50, signal), [])
    const [editing, setEditing] = useState<Appointment | null>(null)
    const [message, setMessage] = useState("")
    const [actionError, setActionError] = useState("")

    const handleSave = async (body: AppointmentCreate) => {
        try {
            if (editing) {
                const updated = await appointmentApi.update(editing.id, body)
                appointments.setData((current) => (current ?? []).map((item) => (item.id === updated.id ? updated : item)))
                setEditing(null)
                setMessage("Consulta atualizada.")
                return
            }
            const created = await appointmentApi.create(body)
            appointments.setData((current) => [...(current ?? []), created])
            setMessage("Consulta marcada.")
        } catch (err) {
            throw new Error(getErrorMessage(err))
        }
    }

    const handleDelete = async (appointment: Appointment) => {
        if (!window.confirm("Excluir esta consulta?")) {
            return
        }
        setActionError("")
        try {
            await appointmentApi.remove(appointment.id)
            appointments.setData((current) => (current ?? []).filter(({ id }) => id !== appointment.id))
            setMessage("Consulta excluída.")
        } catch (err) {
            setActionError(getErrorMessage(err))
        }
    }

    const handleEdit = (appointment: Appointment) => setEditing(appointment)
    const handleCancel = () => setEditing(null)

    return (
        <Page title="Minhas consultas">
            <Alert kind="success" message={message} />
            <Alert kind="error" message={actionError || appointments.error || doctors.error} />
            {appointments.isLoading && <Loading />}
            {appointments.data && <AppointmentList appointments={appointments.data} onEdit={handleEdit} onDelete={handleDelete} />}
            <AppointmentForm editing={editing} doctors={doctors.data?.page.data ?? []} onSave={handleSave} onCancel={handleCancel} />
        </Page>
    )
}

mount(<AppointmentsPage />)
