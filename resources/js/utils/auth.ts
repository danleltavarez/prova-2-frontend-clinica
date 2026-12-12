/** O token vive SÓ no cookie auth_token: nunca no armazenamento do navegador nem em variável global. */
const COOKIE = "auth_token"

export const getToken = (): string | null => {
    const entry = document.cookie.split("; ").find((part) => part.startsWith(`${COOKIE}=`))
    return entry?.slice(COOKIE.length + 1) ?? null
}

export const saveToken = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${COOKIE}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearToken = (): void => {
    document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Strict`
}

type JwtPayload = { id: number; exp: number }

const decode = (token: string): JwtPayload | null => {
    try {
        const [, payload = ""] = token.split(".")
        const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        return JSON.parse(json) as JwtPayload
    } catch {
        return null
    }
}

/** Existe token e ainda não expirou? (a validação de verdade é no servidor) */
export const isLoggedIn = (): boolean => {
    const token = getToken()
    const payload = token ? decode(token) : null
    return (payload?.exp ?? 0) * 1000 > Date.now()
}

export const goToLogin = (): void => {
    clearToken()
    window.location.href = "/login"
}

export const logout = goToLogin
