const { EntitySchema } = require("typeorm");

const User = new EntitySchema({
  name: "User",
  columns: {
    id: {
      type: "bigint",
      primary: true,
      generated: "increment",
    },
    name: {
      type: "varchar",
    },
  },
  relations: {
    logins: {
      type: "one-to-many",
      target: "FederatedIdentity",
      inverseSide: "user",
    },
  },
});

module.exports = User;
