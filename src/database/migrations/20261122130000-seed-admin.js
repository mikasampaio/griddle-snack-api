'use strict';

const bcrypt = require('bcrypt');
const { v4 } = require('uuid');

// Admin inicial. Troque a senha depois de logar.
const ADMIN = {
  name: 'Admin',
  email: 'admin@griddle.com',
  password: 'admin123',
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const password_hash = await bcrypt.hash(ADMIN.password, 10);

    await queryInterface.bulkInsert(
      'Users',
      [
        {
          id: v4(),
          name: ADMIN.name,
          email: ADMIN.email,
          password_hash,
          admin: true,
          createdAt: now,
          updatedAt: now,
        },
      ],
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { email: ADMIN.email });
  },
};
