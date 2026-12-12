import type { ReactNode } from "react"

export type Column<T> = { header: string; render: (row: T) => ReactNode }

type TableProps<T> = {
    rows: T[]
    columns: Column<T>[]
    getKey: (row: T) => number | string
    empty?: string
}

/** Componente genérico: uma tabela tipada para qualquer entidade */
export function Table<T>({ rows, columns, getKey, empty = "Nenhum registro." }: TableProps<T>) {
    if (rows.length === 0) {
        return <p className="muted">{empty}</p>
    }

    return (
        <table className="table">
            <thead>
                <tr>{columns.map(({ header }) => <th key={header}>{header}</th>)}</tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={getKey(row)}>
                        {columns.map(({ header, render }) => <td key={header}>{render(row)}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
