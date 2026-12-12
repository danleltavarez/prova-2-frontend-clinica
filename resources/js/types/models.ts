/**
 * Models: um tipo por entidade, com o que a API REALMENTE devolve.
 * Campo que pode ser null é T | null; relação carregada é tipada.
 * Os corpos de criação e edição são DERIVADOS daqui (Omit, Pick, Partial), nunca reescritos.
 */
export type Timestamps = { created_at: string; updated_at: string }

export type User = { id: number; name: string; email: string } & Timestamps

export type Specialty = { id: number; name: string; description: string | null } & Timestamps

export type SpecialtySummary = Pick<Specialty, "id" | "name">

export type Doctor = {
    id: number
    name: string
    crm: string
    bio: string | null
    photo: string | null
    specialty_id: number | null
    specialty: SpecialtySummary | null
} & Timestamps

export type DoctorSummary = Pick<Doctor, "id" | "name" | "crm"> & { specialty: SpecialtySummary | null }

export type Appointment = {
    id: number
    user_id: number
    doctor_id: number
    scheduled_at: string
    notes: string | null
    doctor: DoctorSummary
} & Timestamps

export type ChatMessage = { id?: number; roomId: number; userId: number; name: string; text: string; sentAt: number }

// ---------- tipos derivados (entrada da API) ----------
export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Partial<Pick<User, "name" | "email">> & { password?: string }
export type LoginBody = Pick<User, "email"> & { password: string }

export type SpecialtyCreate = Omit<Specialty, "id" | keyof Timestamps>
export type SpecialtyUpdate = Partial<SpecialtyCreate>

export type DoctorCreate = Omit<Doctor, "id" | "photo" | "specialty" | keyof Timestamps>
export type DoctorUpdate = Partial<DoctorCreate>

export type AppointmentCreate = Pick<Appointment, "doctor_id" | "scheduled_at" | "notes">
export type AppointmentUpdate = Partial<AppointmentCreate>

// ---------- respostas ----------
export type Paginated<T> = { page: number; limit: number; total: number; next: number | null; data: T[] }

export type CacheStatus = "HIT" | "MISS" | null

export type CachedPage<T> = { page: Paginated<T>; cache: CacheStatus }

export type LoginResponse = { token: string; expiresIn: number }

export type ApiErrorBody = { error: string }
