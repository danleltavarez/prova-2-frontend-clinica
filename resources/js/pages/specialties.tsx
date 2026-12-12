import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Table } from "../components/Table"
import type { Column } from "../components/Table"
import { Pagination } from "../components/Pagination"
import { CacheBadge } from "../components/CacheBadge"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { usePaginated } from "../hooks/usePaginated"
import { specialtyApi } from "../api/specialtyApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Specialty } from "../types/models"

const EMPTY = { name: "", description: "" }

/** V6 - Especialidades: CRUD completo da terceira entidade, com o mesmo hook e os mesmos componentes da V2 */
function SpecialtiesPage() {
    const list = usePaginated<Specialty>(specialtyApi.list, 5)
    const [form, setForm] = useState(EMPTY)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleEdit = (specialty: Specialty) => {
        setEditingId(specialty.id)
        setForm({ name: specialty.name, description: specialty.description ?? "" })
    }

    const handleCancel = () => {
        setEditingId(null)
        setForm(EMPTY)
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!form.name.trim()) {
            setError("Informe o nome")
            return
        }
        const body = { name: form.name.trim(), description: form.description.trim() || null }
        setIsSaving(true)
        setError("")
        try {
            const saved = editingId ? await specialtyApi.update(editingId, body) : await specialtyApi.create(body)
            setMessage(`Especialidade "${saved.name}" salva.`)
            handleCancel()
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    const handleDelete = async (specialty: Specialty) => {
        if (!window.confirm(`Excluir ${specialty.name}? Os médicos dela ficam sem especialidade.`)) {
            return
        }
        try {
            await specialtyApi.remove(specialty.id)
            setMessage(`Especialidade "${specialty.name}" excluída.`)
            list.refetch()
        } catch (err) {
            setError(getErrorMessage(err))
        }
    }

    const columns: Column<Specialty>[] = [
        { header: "Nome", render: ({ name }) => name },
        { header: "Descrição", render: ({ description }) => description ?? "—" },
        {
            header: "Ações",
            render: (specialty) => (
                <div className="actions">
                    <button type="button" className="btn small" onClick={() => handleEdit(specialty)}>Editar</button>
                    <button type="button" className="btn small danger" onClick={() => handleDelete(specialty)}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <Page title="Especialidades">
            <div className="toolbar"><CacheBadge cache={list.cache} /></div>
            <Alert kind="success" message={message} />
            <Alert kind="error" message={list.error} />
            {list.isLoading && <Loading />}
            {list.result && !list.isLoading && (
                <>
                    <Table rows={list.result.data} columns={columns} getKey={({ id }) => id} />
                    <Pagination page={list.page} total={list.result.total} hasPrevious={list.hasPrevious} hasNext={list.hasNext} onPrevious={list.goPrevious} onNext={list.goNext} />
                </>
            )}

            <form className="card form" onSubmit={handleSubmit} noValidate>
                <h2>{editingId ? "Editar especialidade" : "Nova especialidade"}</h2>
                <div className="grid2">
                    <label>Nome<input name="name" value={form.name} onChange={handleChange} /></label>
                    <label>Descrição<input name="description" value={form.description} onChange={handleChange} /></label>
                </div>
                <Alert kind="error" message={error} />
                <div className="actions">
                    <button type="submit" className="btn primary" disabled={isSaving}>{isSaving ? "Salvando…" : "Salvar"}</button>
                    {editingId && <button type="button" className="btn" onClick={handleCancel}>Cancelar</button>}
                </div>
            </form>
        </Page>
    )
}

mount(<SpecialtiesPage />)
