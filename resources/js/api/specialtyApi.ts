import { createCrudApi } from "./createCrudApi"
import type { Specialty, SpecialtyCreate, SpecialtyUpdate } from "../types/models"

export const specialtyApi = createCrudApi<Specialty, SpecialtyCreate, SpecialtyUpdate>("specialties")
