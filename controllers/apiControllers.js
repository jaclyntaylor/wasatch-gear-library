const postgres = require("../app-data-source.js");
const GearTable = require("../entities/Gear.entities.js");

// Checks the request body and builds a complete gear object from it
const readGear = (body) => {
  const errors = [];

  if (!body.name) {
    errors.push("name is required");
  }
  if (!body.category) {
    errors.push("category is required");
  }

  let dailyFee = 0;
  if (body.dailyFee !== undefined) {
    dailyFee = Number(body.dailyFee);
    if (isNaN(dailyFee) || dailyFee < 0) {
      errors.push("dailyFee must be a number 0 or higher");
    }
  }

  const data = {
    name: body.name,
    category: body.category,
    condition: body.condition || "Good",
    dailyFee: dailyFee,
    description: body.description || null,
  };

  return { errors, data };
};

// GET /api/gear
const getAllGear = async (req, res) => {
  const gearRepo = postgres.manager.getRepository(GearTable);
  const gear = await gearRepo.find({ order: { name: "ASC" } });
  res.json({ title: "All Gear", count: gear.length, gear });
};

// POST /api/gear
const createGear = async (req, res) => {
  const { errors, data } = readGear(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ title: "Invalid Gear", errors });
  }

  const gearRepo = postgres.manager.getRepository(GearTable);
  const gear = await gearRepo.save(gearRepo.create(data));
  res.status(201).json({ title: "Gear Created", gear });
};

// PUT /api/gear/:id  (replaces the whole item)
const replaceGear = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ title: "Gear Not Found" });
  }

  const gearRepo = postgres.manager.getRepository(GearTable);
  const gear = await gearRepo.findOneBy({ id: id });
  if (!gear) {
    return res.status(404).json({ title: "Gear Not Found" });
  }

  const { errors, data } = readGear(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ title: "Invalid Gear", errors });
  }

  // Replace every field, not just the ones that were sent
  gear.name = data.name;
  gear.category = data.category;
  gear.condition = data.condition;
  gear.dailyFee = data.dailyFee;
  gear.description = data.description;

  const saved = await gearRepo.save(gear);
  res.json({ title: "Gear Replaced", gear: saved });
};

// DELETE /api/gear/:id
const deleteGear = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ title: "Gear Not Found" });
  }

  const gearRepo = postgres.manager.getRepository(GearTable);
  const gear = await gearRepo.findOneBy({ id: id });
  if (!gear) {
    return res.status(404).json({ title: "Gear Not Found" });
  }

  await gearRepo.remove(gear);
  res.json({ title: "Gear Deleted", id: id });
};

module.exports = { getAllGear, createGear, replaceGear, deleteGear };