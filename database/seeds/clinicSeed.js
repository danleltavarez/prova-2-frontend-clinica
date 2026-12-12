import bcrypt from 'bcrypt'

const SPECIALTIES = [
    ['Cardiologia', 'Coração e sistema circulatório'],
    ['Dermatologia', 'Pele, cabelo e unhas'],
    ['Pediatria', 'Saúde de crianças e adolescentes'],
    ['Ortopedia', 'Ossos, músculos e articulações'],
    ['Neurologia', 'Sistema nervoso'],
    ['Clínica Geral', 'Atendimento geral e encaminhamentos']
]

// [nome, CRM, índice da especialidade (1-based), bio]
const DOCTORS = [
    ['Ana Beatriz Souza', 'CRM-SP 101010', 1, 'Cardiologista com foco em prevenção e hipertensão.'],
    ['Carlos Eduardo Lima', 'CRM-SP 202020', 1, 'Arritmias e exames de esforço.'],
    ['Fernanda Rocha', 'CRM-SP 303030', 2, 'Dermatologia clínica e tratamento de acne.'],
    ['Gustavo Martins', 'CRM-SP 404040', 3, 'Pediatra, acompanha o desenvolvimento infantil.'],
    ['Juliana Alves', 'CRM-SP 505050', 3, 'Pediatria e alergias na infância.'],
    ['Marcelo Pereira', 'CRM-SP 606060', 4, 'Ortopedista do esporte, joelho e ombro.'],
    ['Patrícia Gomes', 'CRM-SP 707070', 5, 'Neurologista: enxaqueca e distúrbios do sono.'],
    ['Ricardo Nunes', 'CRM-SP 808080', 6, 'Clínico geral, check-up e encaminhamentos.']
]

const USERS = [
    ['Usuário de Teste', 'teste@exemplo.com'],
    ['Maria da Silva', 'maria@exemplo.com'],
    ['João Souza', 'joao@exemplo.com']
]

/** Seed da clínica: apaga tudo e recria. Senha de todos os usuários: 123456 (com bcrypt) */
export default async function clinicSeed(db) {
    await db.query('TRUNCATE messages, appointments, user_doctors, doctors, specialties, users RESTART IDENTITY CASCADE')

    const password = await bcrypt.hash('123456', 10)

    for (const [name, email] of USERS) {
        await db.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3)', [name, email, password])
    }
    console.log(`✓ ${USERS.length} usuários`)

    for (const [name, description] of SPECIALTIES) {
        await db.query('INSERT INTO specialties (name, description) VALUES ($1, $2)', [name, description])
    }
    console.log(`✓ ${SPECIALTIES.length} especialidades`)

    for (const [name, crm, specialtyId, bio] of DOCTORS) {
        await db.query('INSERT INTO doctors (name, crm, specialty_id, bio) VALUES ($1, $2, $3, $4)', [name, crm, specialtyId, bio])
    }
    console.log(`✓ ${DOCTORS.length} médicos`)

    // N×N: os três usuários acompanham a Dra. Ana (sala 1), para o chat ter gente
    const links = [[1, 1], [1, 4], [1, 7], [2, 1], [2, 3], [3, 1], [3, 6]]
    for (const [userId, doctorId] of links) {
        await db.query('INSERT INTO user_doctors (user_id, doctor_id) VALUES ($1, $2)', [userId, doctorId])
    }
    console.log(`✓ ${links.length} associações usuário <-> médico`)

    const appointments = [
        [1, 1, "NOW() + INTERVAL '3 days'", 'Retorno com exames'],
        [1, 7, "NOW() + INTERVAL '10 days'", 'Primeira consulta'],
        [2, 3, "NOW() + INTERVAL '5 days'", null]
    ]
    for (const [userId, doctorId, when, notes] of appointments) {
        await db.query(`INSERT INTO appointments (user_id, doctor_id, scheduled_at, notes) VALUES ($1, $2, ${when}, $3)`, [userId, doctorId, notes])
    }
    console.log(`✓ ${appointments.length} consultas`)

    const messages = [
        [1, 2, 'Bom dia! Alguém já fez o exame de esforço com a Dra. Ana?'],
        [1, 3, 'Eu fiz semana passada, foi tranquilo.'],
        [1, 1, 'Obrigado pelas dicas!']
    ]
    // Um minuto entre uma mensagem e outra, para o histórico aparecer na ordem da conversa
    for (const [index, [doctorId, userId, text]] of messages.entries()) {
        const sentAt = new Date(Date.now() - (messages.length - index) * 60_000)
        await db.query('INSERT INTO messages (doctor_id, user_id, text, sent_at) VALUES ($1, $2, $3, $4)', [doctorId, userId, text, sentAt])
    }
    console.log(`✓ ${messages.length} mensagens`)
}
