import type { ReactNode } from "react"
import { Header } from "./Header"
import { goToLogin, isLoggedIn } from "../utils/auth"

type PageProps = { title: string; children: ReactNode }

/** Sem token, sem tela: toda página (menos o login) passa por aqui */
export function Page({ title, children }: PageProps) {
    if (!isLoggedIn()) {
        goToLogin()
        return null
    }

    return (
        <>
            <Header />
            <main className="container">
                <h1>{title}</h1>
                {children}
            </main>
        </>
    )
}
