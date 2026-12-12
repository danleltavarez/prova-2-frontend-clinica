import axios, { isAxiosError } from "axios"
import { goToLogin } from "../utils/auth"

/**
 * O ÚNICO cliente Axios. baseURL /api (o Nginx remove o prefixo) e withCredentials:
 * o navegador manda o cookie auth_token sozinho, sem cabeçalho Authorization montado à mão.
 */
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

// Todo 401 (fora do login) apaga o cookie e volta para o login
clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = isAxiosError(error) && error.response?.status === 401
        const isLoginCall = isAxiosError(error) && error.config?.url === "/login"
        if (isUnauthorized && !isLoginCall) {
            goToLogin()
        }
        return Promise.reject(error)
    }
)

export default clientApi
