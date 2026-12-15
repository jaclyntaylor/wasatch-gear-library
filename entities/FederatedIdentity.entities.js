const { EntitySchema } = require("typeorm");

const FederatedIdentity = new EntitySchema({
  name: "FederatedIdentity",
  columns: {
    id: {
      type: "bigint",
      primary: true,
      generated: "increment",
    },
    provider:{
      type:"varchar",
      nullable:false
    },
    subject:{
      type:"varchar",
      nullable:false
    }
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "User",
      inverseSide: "logins",
      nullable: false,
      onDelete: "CASCADE",
      eager: true,
    },
  },
});

module.exports = FederatedIdentity;
