import { isAxiosError } from "axios"
import type { ApiErrorBody } from "../types/models"

/** Mensagem legível para a tela, a partir de qualquer erro */
export const getErrorMessage = (error: unknown, fallback = "Algo deu errado. Tente de novo."): string => {
    if (isAxiosError<ApiErrorBody>(error)) {
        return error.response?.data?.error ?? (error.response ? `Erro ${error.response.status}` : "Sem resposta do servidor")
    }
    if (error instanceof Error) {
        return error.message
    }
    return fallback
}
