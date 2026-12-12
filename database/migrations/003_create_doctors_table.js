// 1×N: uma especialidade tem muitos médicos (doctors.specialty_id)
export async function up(db) {
    await db.query(`
        CREATE TABLE doctors (
            id SERIAL PRIMARY KEY,
            specialty_id INTEGER REFERENCES specialties(id) ON DELETE SET NULL,
            name VARCHAR(255) NOT NULL,
            crm VARCHAR(30) NOT NULL UNIQUE,
            bio TEXT,
            photo TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE doctors')
}
