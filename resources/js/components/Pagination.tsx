type PaginationProps = {
    page: number
    total: number
    hasPrevious: boolean
    hasNext: boolean
    onPrevious: () => void
    onNext: () => void
}

export function Pagination({ page, total, hasPrevious, hasNext, onPrevious, onNext }: PaginationProps) {
    return (
        <div className="pagination">
            <button type="button" className="btn" disabled={!hasPrevious} onClick={onPrevious}>← Anterior</button>
            <span>Página {page} · {total} registro(s)</span>
            <button type="button" className="btn" disabled={!hasNext} onClick={onNext}>Próxima →</button>
        </div>
    )
}
