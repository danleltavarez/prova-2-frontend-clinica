import { useEffect, useRef, useState } from "react"
import type { DependencyList, Dispatch, SetStateAction } from "react"
import { isCancel } from "axios"
import { getErrorMessage } from "../utils/getErrorMessage"

export type UseAxiosResult<T> = {
    data: T | null
    setData: Dispatch<SetStateAction<T | null>>
    error: string
    isLoading: boolean
    refetch: () => void
}

/**
 * Hook genérico (Aula 09): roda uma função de resources/js/api e guarda os 3 estados (carregando, erro, dado).
 * request === null: fica parado. A limpeza do efeito cancela a requisição anterior (AbortController).
 */
export function useAxios<T>(request: ((signal: AbortSignal) => Promise<T>) | null, deps: DependencyList): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(request !== null)
    const [attempt, setAttempt] = useState(0)
    const requestRef = useRef(request)

    useEffect(() => {
        requestRef.current = request
    })

    useEffect(() => {
        const run = requestRef.current
        if (!run) {
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")
            try {
                setData(await run(controller.signal))
                setIsLoading(false)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Erro ao carregar os dados"))
                setIsLoading(false)
            }
        }

        load()

        return () => controller.abort()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, attempt])

    const refetch = () => setAttempt((current) => current + 1)

    return { data, setData, error, isLoading, refetch }
}
