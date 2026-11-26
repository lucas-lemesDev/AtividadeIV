import { Router } from 'express';
import * as relatorioController from '../controllers/relatorioController.js';

const router = Router();

router.get('/semanal', relatorioController.semanal);

export default router;