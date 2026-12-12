import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mount } from "../utils/mount"
import { Page } from "../components/Page"
import { Alert } from "../components/Alert"
import { Loading } from "../components/Loading"
import { useAxios } from "../hooks/useAxios"
import { useChat } from "../hooks/useChat"
import { myDoctorsApi } from "../api/myDoctorsApi"
import { getMeApi } from "../api/meApi"
import { formatTime } from "../utils/format"

/** V9 - Chat da sala do médico (só as salas dos médicos que eu acompanho) */
function ChatPage() {
    const rooms = useAxios(myDoctorsApi.list, [])
    const me = useAxios(getMeApi, [])
    const [roomId, setRoomId] = useState<number | null>(null)
    const [text, setText] = useState("")
    const chat = useChat(roomId, me.data?.id ?? null)
    const endRef = useRef<HTMLDivElement>(null)

    // Rolagem automática para a última mensagem
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [chat.messages])

    const handleRoomChange = (event: ChangeEvent<HTMLSelectElement>) => setRoomId(Number(event.target.value) || null)

    const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)
        chat.notifyTyping()
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const clean = text.trim()
        if (!clean) {
            return
        }
        chat.sendMessage(clean)
        setText("")
    }

    const roomName = rooms.data?.find(({ id }) => id === roomId)?.name

    return (
        <Page title="Chat da sala">
            {(rooms.isLoading || me.isLoading) && <Loading />}
            <Alert kind="error" message={rooms.error || me.error || chat.error} />

            <div className="toolbar">
                <select value={roomId ?? ""} onChange={handleRoomChange}>
                    <option value="">Escolha uma sala…</option>
                    {(rooms.data ?? []).map(({ id, name }) => <option key={id} value={id}>Sala de {name}</option>)}
                </select>
                <span className={`badge ${chat.isConnected ? "hit" : "miss"}`}>{chat.isConnected ? "conectado" : "desconectado"}</span>
            </div>
            {rooms.data?.length === 0 && <p className="muted">Você não acompanha nenhum médico. Vá em <a href="/my-doctors">Meus médicos</a>.</p>}

            {roomId && (
                <div className="chat">
                    <aside className="card">
                        <h3>Online ({chat.online.length})</h3>
                        <ul>{chat.online.map(({ userId, name }) => <li key={userId}>🟢 {name}</li>)}</ul>
                    </aside>
                    <section className="card chat-box">
                        <h3>Sala de {roomName}</h3>
                        <div className="messages">
                            {chat.messages.map((message, index) => (
                                <div key={message.id ?? `${message.sentAt}-${index}`} className={`message ${message.userId === me.data?.id ? "mine" : ""}`}>
                                    <small>{message.name} · {formatTime(message.sentAt)}</small>
                                    <p>{message.text}</p>
                                </div>
                            ))}
                            <div ref={endRef} />
                        </div>
                        <p className="typing">{chat.typingNames.length > 0 ? `${chat.typingNames.join(", ")} está digitando…` : " "}</p>
                        <form className="chat-form" onSubmit={handleSubmit}>
                            <input value={text} onChange={handleTextChange} placeholder="Escreva uma mensagem" maxLength={500} />
                            <button type="submit" className="btn primary" disabled={!chat.isConnected}>Enviar</button>
                        </form>
                    </section>
                </div>
            )}
        </Page>
    )
}

mount(<ChatPage />)
