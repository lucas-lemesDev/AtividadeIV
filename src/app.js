import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './config/swagger.js';
import jogadorRoutes from './routes/jogadorRoutes.js';
import configuracaoRoutes from './routes/configuracaoRoutes.js';
import treinoRoutes from './routes/treinoRoutes.js';
import relatorioRoutes from './routes/relatorioRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json());

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Rotas da API
app.use('/jogadores', jogadorRoutes);
app.use('/configuracao', configuracaoRoutes);
app.use('/treinos', treinoRoutes);
app.use('/relatorios', relatorioRoutes);

// Middleware global de tratamento de erros
app.use(errorHandler);

export default app;