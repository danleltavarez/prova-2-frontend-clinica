import UserDoctorService from '../../../Services/UserDoctorService.js'
import { controller } from '../../../../utils/controller.js'

/** POST /me/doctors { doctorIds: number[] }: associa na N×N */
export default controller(async (request, response) => {
    const doctors = await UserDoctorService.attach(request.userId, request.body?.doctorIds)
    return response.status(201).json(doctors)
})
