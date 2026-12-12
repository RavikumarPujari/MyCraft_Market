import { Router } from 'express';
import {
  approveSubmission,
  approveSubmissionBodySchema,
  createSubmission,
  createSubmissionBodySchema,
  getSubmission,
  presignUpload,
  rejectSubmission,
  rejectSubmissionBodySchema,
  streamSubmissionEvents,
  submissionIdParamSchema,
} from '../controllers/studio.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { presignUploadBodySchema } from '../services/storage';

const router = Router();

router.use(requireAuth, requireRole('artisan'));

router.post(
  '/uploads/presign',
  validate({ body: presignUploadBodySchema }),
  presignUpload,
);

router.post(
  '/submissions',
  validate({ body: createSubmissionBodySchema }),
  createSubmission,
);

router.get(
  '/submissions/:id',
  validate({ params: submissionIdParamSchema }),
  getSubmission,
);

router.get(
  '/submissions/:id/events',
  validate({ params: submissionIdParamSchema }),
  streamSubmissionEvents,
);

router.post(
  '/submissions/:id/approve',
  validate({ params: submissionIdParamSchema, body: approveSubmissionBodySchema }),
  approveSubmission,
);

router.post(
  '/submissions/:id/reject',
  validate({ params: submissionIdParamSchema, body: rejectSubmissionBodySchema }),
  rejectSubmission,
);

export default router;
