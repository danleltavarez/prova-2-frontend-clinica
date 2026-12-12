import { useState } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Table } from "../components/Table"
import type { Column } from "../components/Table"
import { Pagination } from "../components/Pagination"
import { CacheBadge } from "../components/CacheBadge"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { DoctorForm } from "../components/DoctorForm"
import { usePaginated } from "../hooks/usePaginated"
import { useAxios } from "../hooks/useAxios"
import { doctorApi } from "../api/doctorApi"
import { specialtyApi } from "../api/specialtyApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Doctor, DoctorCreate } from "../types/models"

/** V2 - Lista paginada de médicos (com selo HIT/MISS do cache) e o CRUD de médicos */
function DoctorsPage() {
    const list = usePaginated<Doctor>(doctorApi.list, 5)
    const specialties = useAxios((signal) => specialtyApi.list(1, 50, signal), [])
    const [editing, setEditing] = useState<Doctor | null>(null)
    const [message, setMessage] = useState("")
    const [actionError, setActionError] = useState("")

    const handleSave = async (body: DoctorCreate) => {
        try {
            const saved = editing ? await doctorApi.update(editing.id, body) : await doctorApi.create(body)
            setMessage(`Médico "${saved.name}" salvo.`)
            setEditing(null)
            list.refetch()
        } catch (err) {
            throw new Error(getErrorMessage(err))
        }
    }

    const handleDelete = async (doctor: Doctor) => {
        if (!window.confirm(`Excluir ${doctor.name}?`)) {
            return
        }
        setActionError("")
        try {
            await doctorApi.remove(doctor.id)
            setMessage(`Médico "${doctor.name}" excluído.`)
            list.refetch()
        } catch (err) {
            setActionError(getErrorMessage(err))
        }
    }

    const handleCancelEdit = () => setEditing(null)

    const columns: Column<Doctor>[] = [
        { header: "Nome", render: ({ name }) => name },
        { header: "CRM", render: ({ crm }) => crm },
        { header: "Especialidade", render: ({ specialty }) => specialty?.name ?? "—" },
        { header: "Foto", render: ({ photo }) => (photo ? "✔" : "—") },
        {
            header: "Ações",
            render: (doctor) => (
                <div className="actions">
                    <button type="button" className="btn small" onClick={() => setEditing(doctor)}>Editar</button>
                    <button type="button" className="btn small danger" onClick={() => handleDelete(doctor)}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <Page title="Médicos">
            <div className="toolbar">
                <span className="muted">Lista paginada (GET /api/doctors)</span>
                <CacheBadge cache={list.cache} />
            </div>

            <Alert kind="success" message={message} />
            <Alert kind="error" message={actionError || list.error} />
            {list.isLoading && <Loading />}
            {list.result && !list.isLoading && (
                <>
                    <Table rows={list.result.data} columns={columns} getKey={({ id }) => id} empty="Nenhum médico cadastrado." />
                    <Pagination
                        page={list.page}
                        total={list.result.total}
                        hasPrevious={list.hasPrevious}
                        hasNext={list.hasNext}
                        onPrevious={list.goPrevious}
                        onNext={list.goNext}
                    />
                </>
            )}

            <DoctorForm
                editing={editing}
                specialties={specialties.data?.page.data ?? []}
                onSave={handleSave}
                onCancel={handleCancelEdit}
            />
        </Page>
    )
}

mount(<DoctorsPage />)
