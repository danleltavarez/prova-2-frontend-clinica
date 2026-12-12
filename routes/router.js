import express, { Router } from 'express'
import fileUpload from 'express-fileupload'

import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import InternalOnlyMiddleware from '../app/Http/Middlewares/InternalOnlyMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'

import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import RegisterController from '../app/Http/Controllers/Auth/RegisterController.js'
import GetMeController from '../app/Http/Controllers/Me/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/Me/UpdateMeController.js'
import DeleteMeController from '../app/Http/Controllers/Me/DeleteMeController.js'
import ListMyAppointmentsController from '../app/Http/Controllers/Me/ListMyAppointmentsController.js'
import CreateMyAppointmentController from '../app/Http/Controllers/Me/CreateMyAppointmentController.js'
import UpdateMyAppointmentController from '../app/Http/Controllers/Me/UpdateMyAppointmentController.js'
import DeleteMyAppointmentController from '../app/Http/Controllers/Me/DeleteMyAppointmentController.js'
import ListMyDoctorsController from '../app/Http/Controllers/Me/ListMyDoctorsController.js'
import AttachMyDoctorsController from '../app/Http/Controllers/Me/AttachMyDoctorsController.js'
import DetachMyDoctorController from '../app/Http/Controllers/Me/DetachMyDoctorController.js'
import ListDoctorsController from '../app/Http/Controllers/Doctors/ListDoctorsController.js'
import GetDoctorController from '../app/Http/Controllers/Doctors/GetDoctorController.js'
import CreateDoctorController from '../app/Http/Controllers/Doctors/CreateDoctorController.js'
import UpdateDoctorController from '../app/Http/Controllers/Doctors/UpdateDoctorController.js'
import DeleteDoctorController from '../app/Http/Controllers/Doctors/DeleteDoctorController.js'
import UploadDoctorPhotoController from '../app/Http/Controllers/Doctors/UploadDoctorPhotoController.js'
import GetDoctorPhotoController from '../app/Http/Controllers/Doctors/GetDoctorPhotoController.js'
import ListSpecialtiesController from '../app/Http/Controllers/Specialties/ListSpecialtiesController.js'
import GetSpecialtyController from '../app/Http/Controllers/Specialties/GetSpecialtyController.js'
import CreateSpecialtyController from '../app/Http/Controllers/Specialties/CreateSpecialtyController.js'
import UpdateSpecialtyController from '../app/Http/Controllers/Specialties/UpdateSpecialtyController.js'
import DeleteSpecialtyController from '../app/Http/Controllers/Specialties/DeleteSpecialtyController.js'
import SearchDoctorsController from '../app/Http/Controllers/Search/SearchDoctorsController.js'
import ListRoomMessagesController from '../app/Http/Controllers/Rooms/ListRoomMessagesController.js'

/**
 * Rotas da API. O frontend chama /api/..., o Nginx remove o prefixo e repassa para cá.
 */
const router = Router()

router.use(MetricsMiddleware)

/** Só o Prometheus (data-network) */
router.get('/metrics', InternalOnlyMiddleware, MetricsController)

router.use(ParseCookiesMiddleware)
router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }))

/** Públicas: login e cadastro */
router.post('/login', LoginController)
router.post('/users', RegisterController)

/** Daqui para baixo, tudo exige o cookie auth_token */
router.use(AuthMiddleware)

/** API Contextual: o usuário vem do token */
router.get('/me', GetMeController)
router.put('/me', UpdateMeController)
router.delete('/me', DeleteMeController)

router.get('/me/appointments', ListMyAppointmentsController)
router.post('/me/appointments', CreateMyAppointmentController)
router.put('/me/appointments/:id', UpdateMyAppointmentController)
router.delete('/me/appointments/:id', DeleteMyAppointmentController)

router.get('/me/doctors', ListMyDoctorsController)
router.post('/me/doctors', AttachMyDoctorsController)
router.delete('/me/doctors/:id', DetachMyDoctorController)

/** Médicos */
router.get('/doctors', ListDoctorsController)
router.post('/doctors', CreateDoctorController)
router.get('/doctors/:id', GetDoctorController)
router.put('/doctors/:id', UpdateDoctorController)
router.delete('/doctors/:id', DeleteDoctorController)
router.post('/doctors/:id/photo', UploadDoctorPhotoController)
router.get('/doctors/:id/photo', GetDoctorPhotoController)

/** Especialidades */
router.get('/specialties', ListSpecialtiesController)
router.post('/specialties', CreateSpecialtyController)
router.get('/specialties/:id', GetSpecialtyController)
router.put('/specialties/:id', UpdateSpecialtyController)
router.delete('/specialties/:id', DeleteSpecialtyController)

/** Busca (Elasticsearch) e histórico do chat */
router.get('/search/doctors', SearchDoctorsController)
router.get('/rooms/:id/messages', ListRoomMessagesController)

router.use(NotFoundController)

export default router
