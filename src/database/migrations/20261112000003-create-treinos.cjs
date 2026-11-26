'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Treinos', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      codigo: { type: Sequelize.STRING, allowNull: false, unique: true },
      jogadorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Jogadores', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      dataTreino: { type: Sequelize.DATE, allowNull: false },
      tipo: { type: Sequelize.ENUM('F', 'T', 'E'), allowNull: false },
      duracaoMin: { type: Sequelize.INTEGER, allowNull: false },
      intensidade: { type: Sequelize.INTEGER, allowNull: false },
      carga: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Treinos');
  }
};
