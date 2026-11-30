const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const User = require("./models/clone");
const methodOverride = require("method-override");
const ExpressError = require("./ExpressError");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

main()
  .then(() => {
    console.log("connection successful");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/clone");
}

function asycWrap(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch((err) => next(err));
  };
}

app.get("/", (req, res) => {
  res.send("page is working");
});

// Index Route
app.get(
  "/clone",
  asycWrap(async (req, res) => {
    let users = await User.find();
    res.render("index.ejs", { users });
  }),
);

// New Route
app.get("/clone/new", (req, res) => {
  res.render("new");
});

// Create Route
app.post(
  "/clone",
  asycWrap(async (req, res) => {
    let { from, to, msg } = req.body;
    const newChat = new User({ from, to, msg });
    await newChat.save();
    res.redirect("/clone");
  }),
);

// Edit Route
app.get(
  "/clone/:id",
  asycWrap(async (req, res, next) => {
    let { id } = req.params;
    let user = await User.findById(id);
    if (!user) {
      return next(new ExpressError(404, "User not found"));
    }
    res.render("edit", { user });
  }),
);

// Update Route
app.put(
  "/clone/:id",
  asycWrap(async (req, res) => {
    let { id } = req.params;
    let { msg } = req.body;
    await User.findByIdAndUpdate(id, { msg }, { runValidators: true });
    res.redirect("/clone");
  }),
);

// Delete Route
app.delete(
  "/clone/:id",
  asycWrap(async (req, res) => {
    let { id } = req.params;
    await User.findByIdAndDelete(id);
    res.redirect("/clone");
  }),
);
//Print Error

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    res.send("This Error Cause because of ValidationError");
  } else {
    next(err);
  }
});

// Custom Error-Handling Middleware
app.use((err, req, res, next) => {
  let { status = 500, message = "Something went wrong" } = err;
  res.status(status).send(message);
});

app.listen(8080, () => {
  console.log("port is listening on 8080");
});
