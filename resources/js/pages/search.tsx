import { useState } from "react"
import type { ChangeEvent } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { useAxios } from "../hooks/useAxios"
import { useDebounce } from "../hooks/useDebounce"
import { searchDoctorsApi } from "../api/searchApi"

/** V8 - Busca no Elasticsearch, com debounce de 300 ms depois da última tecla */
function SearchPage() {
    const [query, setQuery] = useState("")
    const debounced = useDebounce(query.trim(), 300)
    const { data, error, isLoading } = useAxios(
        debounced ? (signal) => searchDoctorsApi(debounced, 1, signal) : null,
        [debounced]
    )

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)

    return (
        <Page title="Busca de médicos">
            <input className="search" value={query} onChange={handleChange} placeholder="Nome, especialidade, CRM… (aceita erro de digitação: “cardiolgia”)" autoFocus />
            {isLoading && <Loading label="Buscando…" />}
            <Alert kind="error" message={error} />
            {data && !isLoading && (
                <>
                    <p className="muted">{data.total} resultado(s) para “{debounced}”</p>
                    <ul className="cards">
                        {data.data.map(({ id, name, crm, bio, specialty }) => (
                            <li key={id} className="card">
                                <strong>{name}</strong> <span className="muted">{crm}</span>
                                <div>{specialty?.name ?? "sem especialidade"}</div>
                                {bio && <small className="muted">{bio}</small>}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </Page>
    )
}

mount(<SearchPage />)
