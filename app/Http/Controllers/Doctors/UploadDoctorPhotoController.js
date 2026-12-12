import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'
import { photosUploaded } from '../../../../utils/metrics.js'

/** POST /doctors/:id/photo (multipart/form-data, campo "image") */
export default controller(async (request, response) => {
    const doctor = await DoctorService.setPhoto(Number(request.params.id), request.files?.image)
    photosUploaded.inc()
    return response.json(doctor)
})
