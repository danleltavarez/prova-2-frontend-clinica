export const formatDateTime = (value: string | number): string =>
    new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })

export const formatTime = (value: number): string =>
    new Date(value).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })

/** Data ISO -> valor de <input type="datetime-local"> (horário local) */
export const toDateTimeLocal = (value: string): string => {
    const date = new Date(value)
    const offset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}
