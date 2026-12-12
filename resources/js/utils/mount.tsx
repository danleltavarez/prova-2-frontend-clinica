import { StrictMode } from "react"
import type { ReactNode } from "react"
import { createRoot } from "react-dom/client"
import "../../css/app.css"

/** Monta a página React em #root */
export const mount = (node: ReactNode): void => {
    const root = document.getElementById("root")
    if (!root) {
        return
    }
    createRoot(root).render(<StrictMode>{node}</StrictMode>)
}
