/**
 * Router for Department, Doctor, and Schedule endpoints.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { tenantResolver } from '../middleware/tenant-resolver.js';
import { authorize } from '../middleware/authorize.js';
import {
  listDepartmentsService,
  createDepartmentService,
  listDoctorsService,
  createDoctorService,
  updateDoctorService,
} from './doctor-service.js';
import { setDoctorScheduleService, generateAvailableSlotsService } from './schedule-service.js';

export const doctorRouter = Router();

// Apply auth + tenant protection
doctorRouter.use(authenticate, tenantResolver);

// Departments
doctorRouter.get('/departments', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const depts = await listDepartmentsService();
    res.json({ success: true, data: depts });
  } catch (err) {
    next(err);
  }
});

doctorRouter.post('/departments', authorize('hospital_admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({ name: z.string().min(1), description: z.string().optional() });
    const { name, description } = schema.parse(req.body);
    const dept = await createDepartmentService(name, description);
    res.status(201).json({ success: true, data: dept });
  } catch (err) {
    next(err);
  }
});

// Doctors
doctorRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const departmentId = req.query.departmentId as string | undefined;
    const doctors = await listDoctorsService(departmentId);
    res.json({ success: true, data: doctors });
  } catch (err) {
    next(err);
  }
});

doctorRouter.post('/', authorize('hospital_admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      specialty: z.string().min(1),
      departmentId: z.string().min(1),
      qualification: z.string().optional(),
      phone: z.string().optional(),
    });
    const payload = schema.parse(req.body);
    const doc = await createDoctorService(payload);
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

doctorRouter.patch('/:id', authorize('hospital_admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await updateDoctorService(req.params.id, req.body);
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

// Schedules & Slots
doctorRouter.put('/:id/schedule', authorize('hospital_admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.array(z.object({
      dayOfWeek: z.enum(['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']),
      startTime: z.string(),
      endTime: z.string(),
      slotDurationMinutes: z.number().default(30),
    }));
    const schedules = schema.parse(req.body);
    const updated = await setDoctorScheduleService(req.params.id, schedules);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

doctorRouter.get('/:id/slots', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const date = req.query.date as string;
    if (!date) {
      res.status(400).json({ success: false, error: 'Query parameter ?date=YYYY-MM-DD is required' });
      return;
    }
    const slots = await generateAvailableSlotsService(req.params.id, date);
    res.json({ success: true, data: slots });
  } catch (err) {
    next(err);
  }
});
