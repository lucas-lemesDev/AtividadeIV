import { Sequelize } from 'sequelize';
import config from '../config/database.cjs';
import defineJogador from './Jogador.js';
import defineConfiguracao from './Configuracao.js';
import defineTreino from './Treino.js';

const dbConfig = config.development;

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const Jogador = defineJogador(sequelize);
const Configuracao = defineConfiguracao(sequelize);
const Treino = defineTreino(sequelize);

Jogador.hasMany(Treino, { foreignKey: 'jogadorId', as: 'treinos' });
Treino.belongsTo(Jogador, { foreignKey: 'jogadorId', as: 'jogador' });

export { sequelize, Sequelize, Jogador, Configuracao, Treino };