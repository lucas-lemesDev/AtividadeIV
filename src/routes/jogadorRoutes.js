import express from 'express';
import { criar, listar, buscarPorId, atualizar, desativar } from '../controllers/jogadorController.js';

const router = express.Router();

router.post('/', criar);
router.get('/', listar);
router.get('/:id', buscarPorId);
router.put('/:id', atualizar);
router.patch('/:id/desativar', desativar);

export default router;
