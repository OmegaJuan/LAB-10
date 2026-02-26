import express, { Request, Response } from "express";
import session from "express-session";
import path from "path";
import { seedUsers, todoItems, addTodo, deleteTodo } from "./data/seed";
import { requireLogin } from "./middleware/requireLogin";

const app = express();
const PORT = 3000;


/**  Step 1: Configure Express + EJS + Static files */
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(process.cwd(), "public")));

app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));
app.get("/", (req, res) => {
  res.render("index", { error: "" });
});

/**  Step 2: Configure session middleware (MemoryStore) */
// Session middleware (MemoryStore by default) — for learning/demo only


app.use(
  session({
    secret: "replace-with-a-strong-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // keep false for localhost
      maxAge: 60 * 60 * 1000, // 1 hour
    },
  })
);


// home page
app.get("/", (req: Request, res: Response) => {
  res.render("index");
});

/**  Step 3: Implement login with seed users */
app.post("/login", (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = seedUsers.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.redirect("/?q=invalid");
  }

  // Save userId in session
  req.session.userId = user.id;

  res.redirect("/todos");
});

/**  Step 5: Implement ToDo CRUD with seed data */
// ToDo list page (protected)
app.get("/todos", requireLogin, (req: Request, res: Response) => {
  res.render("list", {
    listTitle: "Today",
    items: todoItems,
    username: req.session.username,
  });
});
// Add item (protected)
app.post("/add", requireLogin, (req: Request, res: Response) => {
  const name = (req.body.newItem ?? "").toString().trim();

  if (name) addTodo(name);

  res.redirect("/todos");
});
// Delete item (protected)
app.post("/delete", requireLogin, (req: Request, res: Response) => {
  const id = Number(req.body.checkbox);

  if (!Number.isNaN(id)) deleteTodo(id);

  res.redirect("/todos");
}); 
/** Step 6: Logout */
app.post("/logout", requireLogin, (req: Request, res: Response) => {
  req.session.destroy(() => res.redirect("/"));
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
