import type { Appointment } from "../types/models"
import { formatDateTime } from "../utils/format"

type AppointmentListProps = {
    appointments: Appointment[]
    onEdit: (appointment: Appointment) => void
    onDelete: (appointment: Appointment) => void
}

/** Lista aninhada: consulta -> médico -> especialidade. O estado fica no pai (estado levantado). */
export function AppointmentList({ appointments, onEdit, onDelete }: AppointmentListProps) {
    if (appointments.length === 0) {
        return <p className="muted">Você ainda não tem consultas.</p>
    }

    return (
        <ul className="cards">
            {appointments.map((appointment) => (
                <li key={appointment.id} className="card">
                    <strong>{formatDateTime(appointment.scheduled_at)}</strong>
                    <ul className="nested">
                        <li>Médico: {appointment.doctor.name} ({appointment.doctor.crm})</li>
                        <li>Especialidade: {appointment.doctor.specialty?.name ?? "—"}</li>
                        {appointment.notes && <li>Obs.: {appointment.notes}</li>}
                    </ul>
                    <div className="actions">
                        <button type="button" className="btn small" onClick={() => onEdit(appointment)}>Editar</button>
                        <button type="button" className="btn small danger" onClick={() => onDelete(appointment)}>Excluir</button>
                    </div>
                </li>
            ))}
        </ul>
    )
}
