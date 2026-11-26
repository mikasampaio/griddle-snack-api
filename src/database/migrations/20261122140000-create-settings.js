'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Settings', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      data: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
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
    await queryInterface.bulkInsert('Settings', [
      {
        data: JSON.stringify({
          address: 'Av. Paulista, 1000',
          city: 'São Paulo, SP — 01310-100',
          phone: '(11) 4100-5678',
          hoursNote: 'Ter a Dom, 11h às 22h',
          email: 'contato@griddlesnack.com',
          social: {
            facebook: '#',
            instagram: '#',
            linkedin: '#',
          },
          hours: [
            { day: 'Segunda', open: '11:00', close: '22:00', enabled: true },
            { day: 'Terça', open: '11:00', close: '22:00', enabled: true },
            { day: 'Quarta', open: '11:00', close: '22:00', enabled: true },
            { day: 'Quinta', open: '11:00', close: '22:00', enabled: true },
            { day: 'Sexta', open: '11:00', close: '22:00', enabled: true },
            { day: 'Sábado', open: '12:00', close: '19:00', enabled: true },
            { day: 'Domingo', open: '12:00', close: '19:00', enabled: true },
          ],
          reviews: [
            {
              quote:
                'Melhor hambúrguer que já comi em São Paulo. A carne desmancha e o atendimento é impecável.',
              name: 'André R.',
              rating: 5,
            },
            {
              quote:
                'Peço toda semana e nunca decepciona. O smash é viciante e chega sempre quentinho.',
              name: 'Sara Oliveira',
              rating: 5,
            },
            {
              quote:
                'Ambiente aconchegante, preço justo e sabor de comida feita com carinho. Recomendo demais!',
              name: 'Bruna M.',
              rating: 4,
            },
          ],
        }),
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Settings');
  },
};
