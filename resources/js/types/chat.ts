import type { ChatMessage } from "./models"

export type OnlineUser = { userId: number; name: string }

/** O que o navegador emite: os 3 Events do websocket. Nunca vai userId: quem é o usuário vem do cookie. */
export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void
    "chat:message": (payload: { roomId: number; text: string }) => void
    "chat:typing": (payload: { roomId: number }) => void
}

/** O que o servidor entrega */
export interface ServerToClientEvents {
    "chat:joined": (payload: { roomId: number }) => void
    "chat:presence": (payload: { roomId: number; users: OnlineUser[] }) => void
    "chat:message": (payload: ChatMessage) => void
    "chat:typing": (payload: { roomId: number; userId: number; name: string }) => void
    "chat:error": (payload: { message: string }) => void
}
