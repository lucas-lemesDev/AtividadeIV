import express from 'express';
import { consultar, atualizar } from '../controllers/configuracaoController.js';

const router = express.Router();

router.get('/', consultar);
router.put('/', atualizar);

export default router;
