// N×N: usuário <-> médico ("meus médicos"). A sala do chat é o médico: só entra quem tem esta relação.
export async function up(db) {
    await db.query(`
        CREATE TABLE user_doctors (
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, doctor_id)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE user_doctors')
}
