import { doctorApi } from "../api/doctorApi"
import { useAxios } from "../hooks/useAxios"
import { useObjectUrl } from "../hooks/useObjectUrl"

type DoctorPhotoProps = { doctorId: number; photo: string | null; size?: number }

/** Baixa a foto com Axios (blob, cookie vai junto) e mostra com URL.createObjectURL */
export function DoctorPhoto({ doctorId, photo, size = 120 }: DoctorPhotoProps) {
    const { data: blob, isLoading, error } = useAxios<Blob>(
        photo ? (signal) => doctorApi.getPhoto(doctorId, signal) : null,
        [doctorId, photo]
    )
    const url = useObjectUrl(blob)

    if (!photo) {
        return <div className="avatar empty" style={{ width: size, height: size }}>sem foto</div>
    }
    if (isLoading) {
        return <div className="avatar empty" style={{ width: size, height: size }}>…</div>
    }
    if (error || !url) {
        return <div className="avatar empty" style={{ width: size, height: size }}>erro</div>
    }
    return <img className="avatar" src={url} alt="Foto do médico" style={{ width: size, height: size }} />
}
