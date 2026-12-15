const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const postgres = require("../app-data-source")
const User = require("../entities/User.entities");
const FedId = require("../entities/FederatedIdentity.entities");
const UserRepo = postgres.getRepository(User);
const FedRepo = postgres.getRepository(FedId);

const PROVIDER = "https://github.com";

passport.use(new GitHubStrategy({
    clientID: process.env['GITHUB_CLIENT_ID'],
    clientSecret: process.env['GITHUB_CLIENT_SECRET'],
    callbackURL: '/auth/github',
    scope: ['profile']
}, async function verify(accessToken, refreshToken, profile, cb) {
    try {
        const subject = String(profile.id);
        const name = profile.displayName || profile.username;

        // Search for a user with these GitHub credentials
        const row = await FedRepo.findOneBy({ provider: PROVIDER, subject });
        if (!row) {
            // New GitHub user: create a user and link the credentials
            const newUser = UserRepo.create();
            newUser.name = name;
            const user = await UserRepo.save(newUser);

            const fedId = FedRepo.create();
            fedId.provider = PROVIDER;
            fedId.subject = subject;
            fedId.user = user;
            await FedRepo.save(fedId);

            return cb(null, { id: user.id, name });
        } else {
            // Existing user: log them in
            return cb(null, row.user);
        }
    } catch (err) {
        return cb(err);
    }
}));
// set up passport to be able to save the user in the session
passport.serializeUser(function (user, cb) {
    process.nextTick(function () {
        cb(null, { id: user.id, username: user.username, name: user.name });
    });
});
// set up passport to deserializeUser
passport.deserializeUser(function (user, cb) {
    process.nextTick(function () {
        return cb(null, user);
    });
});