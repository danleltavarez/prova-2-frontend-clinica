import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { useAxios } from "../hooks/useAxios"
import { getMeApi, updateMeApi } from "../api/meApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { UserUpdate } from "../types/models"

/** V3 - Meu perfil: GET /me e PUT /me (API Contextual: o usuário vem do cookie) */
function ProfilePage() {
    const { data: me, setData: setMe, error: loadError, isLoading } = useAxios(getMeApi, [])
    const [form, setForm] = useState({ name: "", email: "", password: "" })
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Chegou o usuário: preenche o formulário e põe o foco no nome
    useEffect(() => {
        if (!me) {
            return
        }
        setForm({ name: me.name, email: me.email, password: "" })
        nameRef.current?.focus()
    }, [me])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSuccess("")
        if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
            setError("Informe nome e e-mail válido")
            nameRef.current?.focus()
            return
        }
        if (form.password && form.password.length < 6) {
            setError("A nova senha precisa ter 6 caracteres ou mais")
            return
        }

        const body: UserUpdate = { name: form.name.trim(), email: form.email.trim(), ...(form.password ? { password: form.password } : {}) }
        setIsSaving(true)
        setError("")
        try {
            setMe(await updateMeApi(body))
            setSuccess("Perfil atualizado.")
        } catch (err) {
            setError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    return (
        <Page title="Meu perfil">
            {isLoading && <Loading />}
            <Alert kind="error" message={loadError} />
            {me && (
                <form className="card form narrow" onSubmit={handleSubmit} noValidate>
                    <label>Nome<input ref={nameRef} name="name" value={form.name} onChange={handleChange} /></label>
                    <label>E-mail<input name="email" type="email" value={form.email} onChange={handleChange} /></label>
                    <label>Nova senha (opcional)<input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" /></label>
                    <Alert kind="error" message={error} />
                    <Alert kind="success" message={success} />
                    <button type="submit" className="btn primary" disabled={isSaving}>{isSaving ? "Salvando…" : "Salvar"}</button>
                </form>
            )}
        </Page>
    )
}

mount(<ProfilePage />)
