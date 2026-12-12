import { isLoggedIn } from "../utils/auth"

// Raiz do site: logado vai para a lista, senão para o login
window.location.replace(isLoggedIn() ? "/doctors" : "/login")
