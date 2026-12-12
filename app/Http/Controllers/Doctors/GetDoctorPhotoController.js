import DoctorService from '../../../Services/DoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** GET /doctors/:id/photo: devolve o arquivo da imagem (a view baixa com Axios, responseType "blob") */
export default controller(async (request, response) => {
    const filePath = await DoctorService.photoPath(Number(request.params.id))
    response.set('Cache-Control', 'private, no-store')
    return response.sendFile(filePath)
})
