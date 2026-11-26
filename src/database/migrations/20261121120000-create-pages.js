'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Pages', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      slug: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: '',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    const now = new Date();
    await queryInterface.bulkInsert('Pages', [
      {
        slug: 'politica-de-privacidade',
        title: 'Política de Privacidade',
        content: 'Conteúdo da Política de Privacidade. Edite no painel administrativo.',
        createdAt: now,
        updatedAt: now,
      },
      {
        slug: 'termos-de-uso',
        title: 'Termos de Uso',
        content: 'Conteúdo dos Termos de Uso. Edite no painel administrativo.',
        createdAt: now,
        updatedAt: now,
      },
      {
        slug: 'politica-de-reembolso',
        title: 'Política de Reembolso',
        content: 'Conteúdo da Política de Reembolso. Edite no painel administrativo.',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Pages');
  },
};
