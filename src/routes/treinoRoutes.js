import express from 'express';
import { criar, listar, listarPorJogador, excluir } from '../controllers/treinoController.js';

const router = express.Router();

router.post('/', criar);
router.get('/', listar);
router.get('/jogador/:id', listarPorJogador);
router.delete('/:codigo', excluir);

export default router;
