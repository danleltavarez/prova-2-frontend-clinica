import { logout } from "../utils/auth"

const LINKS = [
    { href: "/doctors", label: "Médicos" },
    { href: "/specialties", label: "Especialidades" },
    { href: "/search", label: "Busca" },
    { href: "/my-doctors", label: "Meus médicos" },
    { href: "/appointments", label: "Consultas" },
    { href: "/photo", label: "Foto" },
    { href: "/chat", label: "Chat" },
    { href: "/profile", label: "Perfil" }
]

/** Menu comum a todas as páginas, com o botão de sair */
export function Header() {
    const current = window.location.pathname

    const handleLogoutClick = () => {
        logout()
    }

    return (
        <header className="header">
            <a className="brand" href="/doctors">🩺 Clínica</a>
            <nav>
                {LINKS.map(({ href, label }) => (
                    <a key={href} href={href} className={current === href ? "active" : ""}>{label}</a>
                ))}
            </nav>
            <button type="button" className="btn ghost" onClick={handleLogoutClick}>Sair</button>
        </header>
    )
}
