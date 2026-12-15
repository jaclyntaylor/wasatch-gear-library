const express = require("express");
const cors = require("cors");

const apiController = require("../../controllers/apiControllers.js");

const router = express.Router();

router.use(express.json())
router.use(cors())

router.get("/gear", apiController.getAllGear);
router.post("/gear", apiController.createGear);
router.put("/gear/:id", apiController.replaceGear);
router.delete("/gear/:id", apiController.deleteGear);

module.exports = router;
