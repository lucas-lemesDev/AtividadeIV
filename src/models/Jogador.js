import { DataTypes } from 'sequelize';

export default (sequelize) => {
  return sequelize.define('Jogador', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'O nome do jogador é obrigatório.' } }
    },
    posicao: {
      type: DataTypes.ENUM('G', 'Z', 'M', 'A'),
      allowNull: false,
      validate: {
        isIn: { args: [['G', 'Z', 'M', 'A']], msg: 'Posição inválida. Valores permitidos: G, Z, M, A.' }
      }
    },
    ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
  }, { tableName: 'Jogadores' });
};
