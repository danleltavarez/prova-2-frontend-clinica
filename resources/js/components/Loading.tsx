type LoadingProps = { label?: string }

export function Loading({ label = "Carregando…" }: LoadingProps) {
    return <p className="loading">⏳ {label}</p>
}
