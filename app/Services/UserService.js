import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import { HttpError } from '../../utils/httpError.js'

const SALT_ROUNDS = 10
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const normalizeEmail = (email) => String(email ?? '').trim().toLowerCase()

async function ensureEmailIsFree(email, exceptId = 0) {
    const owner = await UserModel.findOne({ where: { email } })
    if (owner && owner.id !== exceptId) {
        throw new HttpError(409, 'E-mail já cadastrado')
    }
}

async function create({ name, email, password }) {
    const cleanName = String(name ?? '').trim()
    const cleanEmail = normalizeEmail(email)

    if (!cleanName || !EMAIL.test(cleanEmail) || String(password ?? '').length < 6) {
        throw new HttpError(422, 'Informe nome, e-mail válido e senha com 6 caracteres ou mais')
    }
    await ensureEmailIsFree(cleanEmail)

    const hash = await bcrypt.hash(String(password), SALT_ROUNDS)
    const user = await UserModel.create({ name: cleanName, email: cleanEmail, password: hash })
    return findById(user.id)
}

async function findById(id) {
    const user = await UserModel.findByPk(id)
    if (!user) {
        throw new HttpError(404, 'Usuário não encontrado')
    }
    return user
}

async function update(id, { name, email, password }) {
    const user = await findById(id)
    const changes = {}

    if (name !== undefined) {
        const cleanName = String(name).trim()
        if (!cleanName) {
            throw new HttpError(422, 'O nome não pode ficar vazio')
        }
        changes.name = cleanName
    }

    if (email !== undefined) {
        const cleanEmail = normalizeEmail(email)
        if (!EMAIL.test(cleanEmail)) {
            throw new HttpError(422, 'E-mail inválido')
        }
        await ensureEmailIsFree(cleanEmail, user.id)
        changes.email = cleanEmail
    }

    if (password) {
        if (String(password).length < 6) {
            throw new HttpError(422, 'A senha precisa ter 6 caracteres ou mais')
        }
        changes.password = await bcrypt.hash(String(password), SALT_ROUNDS)
    }

    await UserModel.update(changes, { where: { id: user.id } })
    return findById(user.id)
}

async function remove(id) {
    const user = await findById(id)
    await user.destroy()
}

export default { create, findById, update, remove }
