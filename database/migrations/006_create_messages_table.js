// Mensagens do chat: a sala é o médico (doctor_id). Quem grava é o SaveMessageJob (worker save-message).
export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX messages_doctor_sent_idx ON messages (doctor_id, sent_at DESC)')
}

export async function down(db) {
    await db.query('DROP TABLE messages')
}
