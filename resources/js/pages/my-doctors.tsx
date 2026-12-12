import { useEffect, useState } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { useAxios } from "../hooks/useAxios"
import { doctorApi } from "../api/doctorApi"
import { myDoctorsApi } from "../api/myDoctorsApi"
import { getErrorMessage } from "../utils/getErrorMessage"

/** Marca/desmarca um id na lista (sem mutar o array) */
const toggleDoctor = (selectedIds: number[], doctorId: number): number[] => {
    const isSelected = selectedIds.includes(doctorId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== doctorId)
    }
    return [...selectedIds, doctorId]
}

type Loaded = { all: Awaited<ReturnType<typeof doctorApi.list>>; mine: Awaited<ReturnType<typeof myDoctorsApi.list>> }

/** V7 - Relação N×N: caixas de seleção para acompanhar médicos (associa e desassocia) */
function MyDoctorsPage() {
    // Duas chamadas independentes, em paralelo
    const loaded = useAxios<Loaded>(async (signal) => {
        const [all, mine] = await Promise.all([doctorApi.list(1, 50, signal), myDoctorsApi.list(signal)])
        return { all, mine }
    }, [])
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [savedIds, setSavedIds] = useState<number[]>([])
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const ids = loaded.data?.mine.map(({ id }) => id) ?? []
        setSelectedIds(ids)
        setSavedIds(ids)
    }, [loaded.data])

    const handleToggle = (doctorId: number) => {
        setSuccess("")
        setSelectedIds((current) => toggleDoctor(current, doctorId))
    }

    const handleSaveClick = async () => {
        const added = selectedIds.filter((id) => !savedIds.includes(id))
        const removed = savedIds.filter((id) => !selectedIds.includes(id))
        setIsSaving(true)
        setError("")
        try {
            await Promise.all([
                ...(added.length ? [myDoctorsApi.attach(added)] : []),
                ...removed.map((id) => myDoctorsApi.detach(id))
            ])
            setSavedIds(selectedIds)
            setSuccess(`Salvo: ${added.length} associado(s), ${removed.length} removido(s).`)
        } catch (err) {
            setError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    const doctors = loaded.data?.all.page.data ?? []
    const isDirty = selectedIds.length !== savedIds.length || selectedIds.some((id) => !savedIds.includes(id))

    return (
        <Page title="Meus médicos">
            <p className="muted">Os médicos que você acompanha viram as suas salas de chat.</p>
            {loaded.isLoading && <Loading />}
            <Alert kind="error" message={loaded.error || error} />
            <Alert kind="success" message={success} />
            <ul className="checklist">
                {doctors.map(({ id, name, specialty }) => (
                    <li key={id}>
                        <label>
                            <input type="checkbox" checked={selectedIds.includes(id)} onChange={() => handleToggle(id)} />
                            {name} <span className="muted">· {specialty?.name ?? "sem especialidade"}</span>
                        </label>
                    </li>
                ))}
            </ul>
            <button type="button" className="btn primary" disabled={isSaving || !isDirty} onClick={handleSaveClick}>
                {isSaving ? "Salvando…" : "Salvar seleção"}
            </button>
        </Page>
    )
}

mount(<MyDoctorsPage />)
