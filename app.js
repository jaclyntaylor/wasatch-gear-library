require('reflect-metadata')
require('dotenv').config()

const express = require("express");
const { IsNull, LessThan } = require('typeorm');
const postgres = require('./app-data-source');
const {todayString} = require("./date");
const gearRoutes = require('./routes/Gear')
const memberRoutes = require('./routes/Member')
const checkoutRoutes = require('./routes/Checkout')
const mongoose = require('mongoose');
const { requestLogger } = require('./middleware/logger');
const session = require('express-session');
const mongoosePromise = mongoose.connect(process.env.MONGOOSE_DB);
const passport = require('passport');
const { MongoStore } = require('connect-mongo');
const apiRoutes = require('./routes/api/gear');
const { dueLabel } = require('./date');
require("./auth/Github")

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs')
app.set('views', 'views')
app.locals.dueLabel = dueLabel;

app.use(express.static("public"))
app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.set("trust proxy", 1)
app.use(session({
  secret: process.env.SECRET,
  saveUninitialized: false,
  resave: false,
  store: MongoStore.create({ clientPromise: mongoosePromise.then(m => m.connection.getClient()) }),
  rolling:true,
  cookie:{maxAge:10*60*1000}
}))
app.use(passport.authenticate('session'));

app.use((req, res, next) => {
  res.locals.user = req.user || null;
  next();
});

app.use("/api", apiRoutes)


app.use(requestLogger)

app.use('/gear', gearRoutes)
app.use('/Members', memberRoutes)
app.use('/Checkouts', checkoutRoutes)

async function gearCount() {
    const gearRepo = postgres.getRepository('Gear');
    return await gearRepo.count();
}

async function memberCount() {
    const memberRepo = postgres.getRepository('Member');
    return await memberRepo.count();
}

async function checkedOutCount() {
    const checkedOutRepo = postgres.getRepository('Checkout');
    return await checkedOutRepo.count({
        where: {returnedOn: IsNull() }
    });
}

async function overDueCount(today) {
    const checkoutRepo = postgres.getRepository('Checkout');
    return await checkoutRepo.count({
        where: {returnedOn: IsNull(), dueOn: LessThan(today)}
    })
}

async function openCheckouts() {
    const checkoutRepo = postgres.getRepository('Checkout');
    return await checkoutRepo.find({
        where: {returnedOn: IsNull()},
        relations: {gear: true, member: true},
        order: {dueOn: 'ASC'}
    })
}

app.get('/', async (req, res) => {
  const today = todayString();
  const gearTotal = await gearCount();
  const memberTotal = await memberCount();
  const checkedOutTotal = await checkedOutCount();
  const overdueTotal = await overDueCount(today);
  const openCheckout = await openCheckouts();

  res.render('index', {
    title: 'Dashboard',
    gearTotal,
    memberTotal,
    checkedOutTotal,
    overdueTotal,
    openCheckout,
    today,
    visitedGear: req.session.visitedGear || []
  });
});

app.get("/auth/github", passport.authenticate("github", {
  scope: ["user:email"],
  successRedirect: "/",
  failureRedirect: "/",
  keepSessionInfo: true
}))

app.get("/logout", (req, res)=>{
  req.logout((err)=>{
    if(err){
      console.log(err)
    }else{
      res.redirect("/")
    }
  })
})

mongoose.connect(process.env.MONGOOSE_DB) .then(() => {
    console.log('MongoDB connected');
    return postgres.initialize();
  }).then(() => {
    console.log('Postgres connected');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  }).catch((err) => {
    console.error('Startup failed:', err);
  });