import { useEffect, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import type { Appointment, AppointmentCreate, Doctor } from "../types/models"
import { toDateTimeLocal } from "../utils/format"
import { Alert } from "./Alert"

type AppointmentFormProps = {
    editing: Appointment | null
    doctors: Doctor[]
    onSave: (body: AppointmentCreate) => Promise<void>
    onCancel: () => void
}

type FormState = { doctor_id: string; scheduled_at: string; notes: string }

const EMPTY: FormState = { doctor_id: "", scheduled_at: "", notes: "" }

const fromAppointment = (appointment: Appointment | null): FormState => {
    if (!appointment) {
        return EMPTY
    }
    return { doctor_id: String(appointment.doctor_id), scheduled_at: toDateTimeLocal(appointment.scheduled_at), notes: appointment.notes ?? "" }
}

export function AppointmentForm({ editing, doctors, onSave, onCancel }: AppointmentFormProps) {
    const [form, setForm] = useState<FormState>(fromAppointment(editing))
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        setForm(fromAppointment(editing))
        setError("")
    }, [editing])

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!form.doctor_id || !form.scheduled_at) {
            setError("Escolha o médico e a data")
            return
        }
        setIsSaving(true)
        setError("")
        try {
            await onSave({
                doctor_id: Number(form.doctor_id),
                scheduled_at: new Date(form.scheduled_at).toISOString(),
                notes: form.notes.trim() || null
            })
            setForm(EMPTY)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao salvar")
        }
        setIsSaving(false)
    }

    return (
        <form className="card form" onSubmit={handleSubmit} noValidate>
            <h2>{editing ? "Editar consulta" : "Nova consulta"}</h2>
            <div className="grid2">
                <label>Médico
                    <select name="doctor_id" value={form.doctor_id} onChange={handleChange}>
                        <option value="">Escolha…</option>
                        {doctors.map(({ id, name, specialty }) => <option key={id} value={id}>{name} ({specialty?.name ?? "sem especialidade"})</option>)}
                    </select>
                </label>
                <label>Data e hora<input type="datetime-local" name="scheduled_at" value={form.scheduled_at} onChange={handleChange} /></label>
            </div>
            <label>Observações<textarea name="notes" value={form.notes} onChange={handleChange} rows={2} /></label>
            <Alert kind="error" message={error} />
            <div className="actions">
                <button type="submit" className="btn primary" disabled={isSaving}>{isSaving ? "Salvando…" : "Salvar"}</button>
                {editing && <button type="button" className="btn" onClick={onCancel}>Cancelar</button>}
            </div>
        </form>
    )
}
