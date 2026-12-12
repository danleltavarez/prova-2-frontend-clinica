/**
 * Edição parcial: aplica em "current" só os campos que vieram no corpo.
 * undefined = não veio, mantém o valor atual; null ou "" = veio vazio, substitui.
 */
export function mergeDefined(current, changes) {
    const defined = Object.entries(changes).filter(([, value]) => value !== undefined)
    return { ...current, ...Object.fromEntries(defined) }
}
