import { useEffect, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import type { Doctor, DoctorCreate, Specialty } from "../types/models"
import { Alert } from "./Alert"

type DoctorFormProps = {
    editing: Doctor | null
    specialties: Specialty[]
    onSave: (body: DoctorCreate) => Promise<void>
    onCancel: () => void
}

type FormState = { name: string; crm: string; bio: string; specialty_id: string }

const EMPTY: FormState = { name: "", crm: "", bio: "", specialty_id: "" }

const fromDoctor = (doctor: Doctor | null): FormState => {
    if (!doctor) {
        return EMPTY
    }
    return { name: doctor.name, crm: doctor.crm, bio: doctor.bio ?? "", specialty_id: String(doctor.specialty_id ?? "") }
}

/** Formulário controlado de criação/edição de médico */
export function DoctorForm({ editing, specialties, onSave, onCancel }: DoctorFormProps) {
    const [form, setForm] = useState<FormState>(fromDoctor(editing))
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        setForm(fromDoctor(editing))
        setError("")
    }, [editing])

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!form.name.trim() || !form.crm.trim()) {
            setError("Nome e CRM são obrigatórios")
            return
        }
        setIsSaving(true)
        setError("")
        try {
            await onSave({
                name: form.name.trim(),
                crm: form.crm.trim(),
                bio: form.bio.trim() || null,
                specialty_id: form.specialty_id ? Number(form.specialty_id) : null
            })
            setForm(EMPTY)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao salvar")
        }
        setIsSaving(false)
    }

    return (
        <form className="card form" onSubmit={handleSubmit} noValidate>
            <h2>{editing ? `Editar ${editing.name}` : "Novo médico"}</h2>
            <div className="grid2">
                <label>Nome<input name="name" value={form.name} onChange={handleChange} /></label>
                <label>CRM<input name="crm" value={form.crm} onChange={handleChange} placeholder="CRM-SP 123456" /></label>
            </div>
            <label>Especialidade
                <select name="specialty_id" value={form.specialty_id} onChange={handleChange}>
                    <option value="">(nenhuma)</option>
                    {specialties.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
            </label>
            <label>Bio<textarea name="bio" value={form.bio} onChange={handleChange} rows={2} /></label>
            <Alert kind="error" message={error} />
            <div className="actions">
                <button type="submit" className="btn primary" disabled={isSaving}>{isSaving ? "Salvando…" : "Salvar"}</button>
                {editing && <button type="button" className="btn" onClick={onCancel}>Cancelar</button>}
            </div>
        </form>
    )
}
