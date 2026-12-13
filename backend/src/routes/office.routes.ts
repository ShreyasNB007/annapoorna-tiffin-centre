import { Router } from 'express';

import {
  listOffices
} from '../controllers/office.controller';

const router = Router();

router.get('/', listOffices);

export default router;