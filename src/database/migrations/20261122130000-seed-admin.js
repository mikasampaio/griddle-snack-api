'use strict';

const bcrypt = require('bcrypt');
const { v4 } = require('uuid');

// Usuários iniciais. Troque as senhas depois de logar.
const USERS = [
  { name: 'Admin', email: 'admin@griddle.com', password: 'admin123', admin: true },
  { name: 'Cliente', email: 'cliente@griddle.com', password: 'cliente123', admin: false },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const rows = await Promise.all(
      USERS.map(async (u) => ({
        id: v4(),
        name: u.name,
        email: u.email,
        password_hash: await bcrypt.hash(u.password, 10),
        admin: u.admin,
        createdAt: now,
        updatedAt: now,
      })),
    );

    await queryInterface.bulkInsert('Users', rows, { ignoreDuplicates: true });
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', {
      email: USERS.map((u) => u.email),
    });
  },
};
