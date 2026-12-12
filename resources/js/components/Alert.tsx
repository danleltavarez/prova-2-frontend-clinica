type AlertProps = { kind: "error" | "success" | "info"; message: string }

export function Alert({ kind, message }: AlertProps) {
    if (!message) {
        return null
    }
    return <div className={`alert ${kind}`} role={kind === "error" ? "alert" : "status"}>{message}</div>
}
