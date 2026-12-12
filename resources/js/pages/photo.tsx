import { useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { DoctorPhoto } from "../components/DoctorPhoto"
import { useAxios } from "../hooks/useAxios"
import { useObjectUrl } from "../hooks/useObjectUrl"
import { doctorApi } from "../api/doctorApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Doctor } from "../types/models"

const ALLOWED = ["jpg", "jpeg", "png", "gif", "webp"]

const extensionOf = (fileName: string): string => fileName.split(".").pop()?.toLowerCase() ?? ""

/** V4 - Upload de imagem: foto do médico, com preview antes de enviar */
function PhotoPage() {
    const doctors = useAxios((signal) => doctorApi.list(1, 50, signal), [])
    const [doctorId, setDoctorId] = useState<number | null>(null)
    const [file, setFile] = useState<File | null>(null)
    const [current, setCurrent] = useState<Doctor | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSending, setIsSending] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)
    const preview = useObjectUrl(file)

    const list = doctors.data?.page.data ?? []

    const resetFile = () => {
        setFile(null)
        if (fileRef.current) {
            fileRef.current.value = ""
        }
    }

    const handleDoctorChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const id = Number(event.target.value) || null
        setDoctorId(id)
        setCurrent(list.find((doctor) => doctor.id === id) ?? null)
        setSuccess("")
        setError("")
        resetFile()
    }

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const chosen = event.target.files?.[0] ?? null
        setSuccess("")
        if (chosen && !ALLOWED.includes(extensionOf(chosen.name))) {
            setError(`Extensão inválida. Use: ${ALLOWED.join(", ")}`)
            resetFile()
            return
        }
        setError("")
        setFile(chosen)
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!doctorId || !file) {
            setError("Escolha o médico e a imagem")
            return
        }
        setIsSending(true)
        setError("")
        try {
            const updated = await doctorApi.uploadPhoto(doctorId, file)
            setCurrent(updated)
            setSuccess("Foto enviada!")
            resetFile()
        } catch (err) {
            setError(getErrorMessage(err))
        }
        setIsSending(false)
    }

    return (
        <Page title="Foto do médico">
            {doctors.isLoading && <Loading />}
            <Alert kind="error" message={doctors.error} />
            <form className="card form narrow" onSubmit={handleSubmit}>
                <label>Médico
                    <select value={doctorId ?? ""} onChange={handleDoctorChange}>
                        <option value="">Escolha…</option>
                        {list.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </select>
                </label>

                {current && (
                    <div className="photo-row">
                        <div>
                            <p className="muted">Foto atual</p>
                            <DoctorPhoto doctorId={current.id} photo={current.photo} />
                        </div>
                        <div>
                            <p className="muted">Preview</p>
                            {preview ? <img className="avatar" src={preview} alt="Preview" width={120} height={120} /> : <div className="avatar empty">—</div>}
                        </div>
                    </div>
                )}

                <label>Imagem (jpg, jpeg, png, gif, webp)
                    <input ref={fileRef} type="file" accept={ALLOWED.map((ext) => `.${ext}`).join(",")} onChange={handleFileChange} disabled={!doctorId} />
                </label>

                <Alert kind="error" message={error} />
                <Alert kind="success" message={success} />
                <button type="submit" className="btn primary" disabled={isSending || !file}>{isSending ? "Enviando…" : "Enviar foto"}</button>
            </form>
        </Page>
    )
}

mount(<PhotoPage />)
