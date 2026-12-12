import type { CacheStatus } from "../types/models"

type CacheBadgeProps = { cache: CacheStatus }

/** Selo HIT/MISS do cabeçalho X-Cache */
export function CacheBadge({ cache }: CacheBadgeProps) {
    if (!cache) {
        return null
    }
    return <span className={`badge ${cache === "HIT" ? "hit" : "miss"}`} title="Cabeçalho X-Cache da API">cache {cache}</span>
}
