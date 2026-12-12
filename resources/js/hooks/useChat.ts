import { useEffect, useRef, useState } from "react"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import type { ClientToServerEvents, OnlineUser, ServerToClientEvents } from "../types/chat"
import type { ChatMessage } from "../types/models"
import { roomMessagesApi } from "../api/roomApi"
import { goToLogin } from "../utils/auth"
import { getErrorMessage } from "../utils/getErrorMessage"

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const TYPING_SHOW_MS = 2500
const TYPING_THROTTLE_MS = 1000

/**
 * Hook do chat: abre o túnel (o cookie auth_token vai no handshake), entra na sala, carrega o histórico
 * e escuta os eventos. A limpeza desconecta o socket.
 */
export function useChat(roomId: number | null, myUserId: number | null) {
    const socketRef = useRef<ChatSocket | null>(null)
    const lastTypingRef = useRef(0)
    const [isConnected, setIsConnected] = useState(false)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typing, setTyping] = useState<Record<number, string>>({})
    const [error, setError] = useState("")

    // Uma conexão por página
    useEffect(() => {
        const socket: ChatSocket = io({ path: "/socket.io", withCredentials: true, transports: ["websocket"] })
        socketRef.current = socket

        const handleConnect = () => {
            setIsConnected(true)
            setError("")
        }
        const handleDisconnect = () => setIsConnected(false)
        const handleConnectError = (err: Error) => {
            if (err.message.startsWith("Token")) {
                goToLogin()
                return
            }
            setError(`Sem conexão com o chat: ${err.message}`)
        }

        socket.on("connect", handleConnect)
        socket.on("disconnect", handleDisconnect)
        socket.on("connect_error", handleConnectError)
        socket.on("chat:error", ({ message }) => setError(message))

        return () => {
            socket.disconnect()
            socketRef.current = null
        }
    }, [])

    // Entrar na sala (e reentrar quando reconecta)
    useEffect(() => {
        const socket = socketRef.current
        if (!socket || !roomId || !isConnected) {
            return
        }

        const controller = new AbortController()
        setMessages([])
        setOnline([])
        setTyping({})
        socket.emit("chat:join", { roomId })

        const loadHistory = async () => {
            try {
                setMessages(await roomMessagesApi(roomId, controller.signal))
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(getErrorMessage(err))
                }
            }
        }
        loadHistory()

        const timers = new Map<number, number>()

        const handleMessage = (message: ChatMessage) => {
            if (message.roomId !== roomId) {
                return
            }
            setMessages((current) => [...current, message])
            setTyping(({ [message.userId]: _removed, ...rest }) => rest)
        }

        const handlePresence = ({ roomId: id, users }: { roomId: number; users: OnlineUser[] }) => {
            if (id === roomId) {
                setOnline(users)
            }
        }

        const handleTyping = ({ roomId: id, userId, name }: { roomId: number; userId: number; name: string }) => {
            if (id !== roomId || userId === myUserId) {
                return
            }
            setTyping((current) => ({ ...current, [userId]: name }))
            window.clearTimeout(timers.get(userId))
            timers.set(userId, window.setTimeout(() => {
                setTyping(({ [userId]: _removed, ...rest }) => rest)
            }, TYPING_SHOW_MS))
        }

        socket.on("chat:message", handleMessage)
        socket.on("chat:presence", handlePresence)
        socket.on("chat:typing", handleTyping)

        return () => {
            controller.abort()
            timers.forEach((timer) => window.clearTimeout(timer))
            socket.off("chat:message", handleMessage)
            socket.off("chat:presence", handlePresence)
            socket.off("chat:typing", handleTyping)
        }
    }, [roomId, isConnected, myUserId])

    const sendMessage = (text: string) => {
        if (!roomId) {
            return
        }
        socketRef.current?.emit("chat:message", { roomId, text })
    }

    const notifyTyping = () => {
        const now = Date.now()
        if (!roomId || now - lastTypingRef.current < TYPING_THROTTLE_MS) {
            return
        }
        lastTypingRef.current = now
        socketRef.current?.emit("chat:typing", { roomId })
    }

    return { isConnected, messages, online, typingNames: Object.values(typing), error, sendMessage, notifyTyping }
}
