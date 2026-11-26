import { DataTypes } from 'sequelize';

export default (sequelize) => {
  return sequelize.define('Configuracao', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cargaMaximaSemanal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: { msg: 'A carga máxima semanal deve ser um valor numérico.' },
        min: { args: [0.01], msg: 'A carga máxima semanal deve ser maior que zero.' }
      }
    },
    dataVigencia: { type: DataTypes.DATE, allowNull: true }
  }, { tableName: 'Configuracoes' });
};
