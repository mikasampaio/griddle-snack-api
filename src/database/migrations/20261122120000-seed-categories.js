'use strict';

const CATEGORIES = ['Hambúrgueres', 'Pizzas', 'Wraps', 'Frango', 'Bowls'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'Categories',
      CATEGORIES.map((name) => ({
        name,
        path: null,
        createdAt: now,
        updatedAt: now,
      })),
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', {
      name: { [Sequelize.Op.in]: CATEGORIES },
    });
  },
};
