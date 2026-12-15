const {Schema, model} = require("mongoose");

const logSchema = new Schema({
    method:String,
    query:Schema.Types.Mixed,
    body:Schema.Types.Mixed,
    requestURL:String,
    ipAddress:String
},{
    timestamps:true
});

module.exports = model("Log",logSchema);