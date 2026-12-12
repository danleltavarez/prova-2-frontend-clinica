import clientApi from "./_clientApi"
import type { ChatMessage } from "../types/models"

/** GET /rooms/:id/messages: histórico do chat da sala do médico */
export const roomMessagesApi = async (roomId: number, signal?: AbortSignal): Promise<ChatMessage[]> => {
    const { data } = await clientApi.get<ChatMessage[]>(`/rooms/${roomId}/messages`, { signal })
    return data
}
