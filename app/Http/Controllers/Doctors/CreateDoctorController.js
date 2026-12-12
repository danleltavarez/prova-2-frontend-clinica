import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /doctors { name, crm, bio, specialty_id }: responde na hora; o índice é atualizado pelo SyncElasticJob */
export default controller(async (request, response) => {
    const { name, crm, bio, specialty_id } = request.body ?? {}
    return response.status(201).json(await DoctorService.create({ name, crm, bio, specialty_id }))
})
