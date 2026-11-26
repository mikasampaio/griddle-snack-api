'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Products', 'discount_type', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('Products', 'discount_value', {
      type: Sequelize.INTEGER,
      allowNull: true
    });
    await queryInterface.addColumn('Products', 'discount_expires_at', {
      type: Sequelize.DATE,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Products', 'discount_type');
    await queryInterface.removeColumn('Products', 'discount_value');
    await queryInterface.removeColumn('Products', 'discount_expires_at');
  }
};
