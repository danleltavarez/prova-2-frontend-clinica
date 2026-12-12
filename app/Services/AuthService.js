import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UserModel from '../Models/UserModel.js'
import { HttpError } from '../../utils/httpError.js'

/** Validade do JWT (e do cookie auth_token) em segundos */
export const TOKEN_TTL_SECONDS = 60 * 60

async function login(email, password) {
    if (!email || !password) {
        throw new HttpError(400, 'Informe e-mail e senha')
    }

    const user = await UserModel.scope('withPassword').findOne({ where: { email: String(email).trim().toLowerCase() } })
    const isValid = user ? await bcrypt.compare(String(password), user.password) : false

    if (!isValid) {
        throw new HttpError(401, 'E-mail ou senha inválidos')
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS })
    return { token, expiresIn: TOKEN_TTL_SECONDS }
}

/** Valida o JWT e devolve o id do usuário. Distingue token ausente, expirado e inválido (sempre 401). */
function verify(token) {
    if (!token) {
        throw new HttpError(401, 'Token ausente')
    }
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        return Number(id)
    } catch (error) {
        const message = error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
        throw new HttpError(401, message)
    }
}

export default { login, verify }
