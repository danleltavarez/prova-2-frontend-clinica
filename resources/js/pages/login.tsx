import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mount } from "../utils/mount"
import { loginApi, registerApi } from "../api/authApi"
import { isLoggedIn, saveToken } from "../utils/auth"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "../components/Alert"

/** V1 - Login e cadastro */
function LoginPage() {
    const [isRegister, setIsRegister] = useState(false)
    const [form, setForm] = useState({ name: "", email: "teste@exemplo.com", password: "" })
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    if (isLoggedIn()) {
        window.location.replace("/doctors")
        return null
    }

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const validate = (): string => {
        if (isRegister && form.name.trim().length < 2) {
            return "Informe seu nome"
        }
        if (!/^\S+@\S+\.\S+$/.test(form.email)) {
            return "Informe um e-mail válido"
        }
        if (form.password.length < 6) {
            return "A senha tem pelo menos 6 caracteres"
        }
        return ""
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const problem = validate()
        setError(problem)
        if (problem) {
            return
        }

        setIsLoading(true)
        try {
            const { name, email, password } = form
            if (isRegister) {
                await registerApi({ name, email, password })
            }
            const { token, expiresIn } = await loginApi({ email, password })
            saveToken(token, expiresIn)
            window.location.href = "/doctors"
        } catch (err) {
            setError(getErrorMessage(err))
            setIsLoading(false)
        }
    }

    const handleToggleModeClick = () => {
        setIsRegister((current) => !current)
        setError("")
    }

    return (
        <main className="login">
            <form className="card" onSubmit={handleSubmit} noValidate>
                <h1>🩺 Clínica</h1>
                <p className="muted">{isRegister ? "Crie sua conta" : "Entre com seu e-mail e senha"}</p>

                {isRegister && (
                    <label>Nome
                        <input name="name" value={form.name} onChange={handleChange} autoComplete="name" />
                    </label>
                )}
                <label>E-mail
                    <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
                </label>
                <label>Senha
                    <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete={isRegister ? "new-password" : "current-password"} />
                </label>

                <Alert kind="error" message={error} />

                <button type="submit" className="btn primary" disabled={isLoading}>
                    {isLoading ? "Aguarde…" : (isRegister ? "Criar conta e entrar" : "Entrar")}
                </button>
                <button type="button" className="btn link" onClick={handleToggleModeClick}>
                    {isRegister ? "Já tenho conta" : "Criar uma conta"}
                </button>
            </form>
        </main>
    )
}

mount(<LoginPage />)
