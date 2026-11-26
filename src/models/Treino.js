import { DataTypes } from 'sequelize';

export default (sequelize) => {
  return sequelize.define('Treino', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    codigo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'Já existe um treino cadastrado com este código.' },
      validate: { notEmpty: { msg: 'O código do treino é obrigatório.' } }
    },
    jogadorId: { type: DataTypes.INTEGER, allowNull: false },
    dataTreino: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: { isDate: { msg: 'A data do treino deve ser uma data válida.' } }
    },
    tipo: {
      type: DataTypes.ENUM('F', 'T', 'E'),
      allowNull: false,
      validate: {
        isIn: { args: [['F', 'T', 'E']], msg: 'Tipo de treino inválido. Valores permitidos: F, T, E.' }
      }
    },
    duracaoMin: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: 'A duração deve ser um número inteiro.' },
        min: { args: [1], msg: 'A duração do treino deve ser maior que zero.' }
      }
    },
    intensidade: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: 'A intensidade deve ser um número inteiro.' },
        min: { args: [1], msg: 'A intensidade mínima é 1.' },
        max: { args: [10], msg: 'A intensidade máxima é 10.' }
      }
    },
    carga: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
  }, { tableName: 'Treinos' });
};
