// Login, Prisma, APIs, testing, deployment and their projects. Written for this site.
import {q,lesson,sv,on,by,server} from './server-parts.js';
const ex='https://expressjs.com/en/',mdn='https://developer.mozilla.org/en-US/docs/',owasp='https://cheatsheetseries.owasp.org/cheatsheets/',pr='https://www.prisma.io/docs/';
const css='body { font-family: sans-serif; padding: 16px; }\na { color: #8ec5ff; }\nli { margin: 8px 0; }\ninput, textarea, button { font: inherit; padding: 4px 8px; }\n';
/** One check of a testing lesson: the learner's tests have to notice a mistake in the program. */
const caught=(file,key,name,what)=>by(name,'Ran your tests with a mistake in the program: '+what,`const r=await begin({change:'${key}'}).runTests('${file}');\nr.some(t => t[1]) ? 'your tests noticed it' : 'no test noticed it'`,'your tests noticed it');
/** Logs in, as a part of a check. */
const log=who=>`const { token }=(await s.send('POST /login', { name: '${who.split("','")[0]}', password: '${who.split("','")[1]}' })).json();\n`;
// Used by projects in which logging in isn't the topic.
const loginFile=`// Given: a login without a password, to keep this exercise small.
import { Router } from 'express';
import session from 'express-session';
import { prisma } from './db.js';

export const auth = Router();
auth.use(session({ secret: 'practice', resave: false, saveUninitialized: false }));

auth.post('/login', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { name: req.body.name } });
  if (!user) return res.status(401).json({ error: 'Unknown name' });
  req.session.userId = user.id;
  res.json({ id: user.id, name: user.name });
});

// After this, req.user is the person who is logged in. Nobody else gets through.
auth.use(async (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Please log in' });
  req.user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  next();
});
`;
export const apiLessons=[
lesson('Authentication Basics','Software','HTTP forgets you after every request. Learn how a site remembers who you are, and how it keeps passwords safe.',
 [['authentication','finding out who someone is'],['authorization','deciding what this person may do'],['hash','a value made from a password, which can’t be turned back'],['salt','random text that is mixed in, so that equal passwords get different hashes'],['session','what the server remembers about a visitor'],['cookie','a small text that the browser sends back with every request']],
 [['storing passwords, from OWASP',owasp+'Password_Storage_Cheat_Sheet.html'],['sessions, from OWASP',owasp+'Session_Management_Cheat_Sheet.html'],['Passport’s username and password strategy','https://www.passportjs.org/packages/passport-local/']],[
 q('Never save a password itself. Save a hash made by a slow function, such as bcrypt or Argon2.','Why should it be slow?',['The browser needs time to show the page','Guessing millions of stolen passwords becomes too expensive','Slow functions give shorter hashes'],1,'For one login, a tenth of a second doesn’t matter. For someone who tries billions, it does.'),
 sv('`bcrypt.hash` adds a new salt each time, and stores it inside the hash.',"import bcrypt from 'bcryptjs';\n\nconst a = await bcrypt.hash('tea', 10);\nconst b = await bcrypt.hash('tea', 10);\n\nconsole.log(a === b);\nconsole.log(await bcrypt.compare('tea', b));",'What does this print?',['true\ntrue','false\nfalse','false\ntrue'],2,'So you can’t compare hashes with `===`. `compare` reads the salt from the hash, and calculates again.',"const s=begin();\n(await s.record(()=>s.start())).join('\\n')"),
 sv('A session belongs to one browser. Its cookie holds only an id, and the data stays on the server.',"import express from 'express';\nimport session from 'express-session';\nconst app = express();\napp.use(session({ secret: 'x', resave: false, saveUninitialized: false }));\n\napp.get('/', (req, res) => {\n  req.session.visits = (req.session.visits ?? 0) + 1;\n  res.send(String(req.session.visits));\n});\napp.listen(3000);",'Mia opens the page twice. Then Aki opens it once, in another browser. What does Aki see?',['1','2','3'],0,'Aki’s browser doesn’t send Mia’s cookie, so Aki gets a new session.',"const mia=s.visitor(), aki=s.visitor(); await mia.get('/'); await mia.get('/');\n(await aki.get('/')).text"),
 q('A cookie has settings: `httpOnly` hides it from scripts, `secure` sends it only over HTTPS, and `sameSite` limits when other sites can make the browser send it.','A stranger’s script runs on your page. Which setting keeps it from reading the session cookie?',['httpOnly','secure','sameSite'],0,'Then `document.cookie` doesn’t show it. The script can still do harm, but it can’t carry the session away.'),
 q('Many Express apps use the package Passport. You give it a strategy: a function that looks for the user and compares the password. It then takes care of the session, and sets `req.user`.','What does Passport’s LocalStrategy not do for you?',['Keep the login in the session','Read the name and password from the form','Hash the password when someone signs up'],2,'That stays your job. In this exercise, you write the few lines yourself, so you know what Passport does.')],
 server('Build signing up, logging in and logging out.',['`POST /signup` with `username` and `password`: save the user with a hash made by bcrypt, and answer with 201. Under 8 characters, answer with 400. If the name is taken, 409.','`POST /login`: if the name and the password fit, call `req.session.regenerate`, save `userId` in the new session, and redirect to `/me`.','Otherwise, answer with 401 and `Wrong name or password`: the same text in both cases.','`GET /me`: answer with `Hello ` and the name. Without a login, 401.','`POST /logout`: destroy the session, and redirect to `/`.','The session cookie has `httpOnly: true` and `sameSite: \'lax\'`. The secret comes from `process.env.SESSION_SECRET`.'],['After logging in as mia, /me gives “Hello mia”','A second browser still gets 401'],
 {'app.js':"import express from 'express';\nimport session from 'express-session';\nimport bcrypt from 'bcryptjs';\nimport { findByName, findById, addUser } from './users.js';\n\nconst app = express();\napp.use(express.urlencoded({ extended: true }));\n\napp.listen(3000);\n",'users.js':"// Given: the users, in memory. Each one is { id, username, hash }.\nexport const users = [];\n\nexport async function findByName(username) {\n  return users.find(user => user.username === username);\n}\n\nexport async function findById(id) {\n  return users.find(user => user.id === id);\n}\n\nexport async function addUser(username, hash) {\n  const user = { id: users.length + 1, username, hash };\n  users.push(user);\n  return user;\n}\n"},'req.session.regenerate(error => { … }) gives you a fresh session: set userId inside it, then redirect. req.session.destroy works the same way.',
 [on('Signing up and logging in','Signed up as mia, logged in, and opened /me',"const a=await s.form('/signup', { username: 'mia', password: 'green tea' }), b=await s.form('/login', { username: 'mia', password: 'green tea' });\n[a.status, b.status, b.to, (await s.get('/me')).text].join(' ')",'201 302 /me Hello mia'),on('Only a hash is saved','Looked at the saved user',"await s.form('/signup', { username: 'mia', password: 'green tea' });\nconst [u]=(await s.load('./users.js')).users;\n!u ? 'nobody was saved' : JSON.stringify(u).includes('green tea') ? 'the password was saved' : /^\\$2/.test(u.hash) ? 'a bcrypt hash' : 'something else: ' + u.hash",'a bcrypt hash','await bcrypt.hash(password, 10) gives you the hash.'),on('A wrong login','Tried a wrong password, then a name that doesn’t exist',"await s.form('/signup', { username: 'mia', password: 'green tea' });\nconst a=await s.form('/login', { username: 'mia', password: 'black tea' }), b=await s.form('/login', { username: 'aki', password: 'green tea' });\n[a.status, a.text, b.status, b.text].join(' ')",'401 Wrong name or password 401 Wrong name or password','Different texts would tell strangers which names exist.'),on('A short password and a taken name','Signed up with “tea”, then twice as mia',"const a=await s.form('/signup', { username: 'aki', password: 'tea' }), b=await s.form('/signup', { username: 'mia', password: 'green tea' }), c=await s.form('/signup', { username: 'mia', password: 'other tea' });\n[a.status, b.status, c.status].join(' ')",'400 201 409'),on('Everyone has their own session','Mia logged in, then another browser opened /me',"await s.form('/signup', { username: 'mia', password: 'green tea' }); await s.form('/login', { username: 'mia', password: 'green tea' });\n(await s.visitor().get('/me')).status",401),on('Logging out','Logged in, logged out, and opened /me',"await s.form('/signup', { username: 'mia', password: 'green tea' }); await s.form('/login', { username: 'mia', password: 'green tea' });\nconst r=await s.form('/logout');\n[r.status, r.to, (await s.get('/me')).status].join(' ')",'302 / 401'),on('The cookie','Read the cookie that the login sends',"await s.form('/signup', { username: 'mia', password: 'green tea' });\nconst c=[(await s.form('/login', { username: 'mia', password: 'green tea' })).headers['set-cookie'] || []].flat().join();\n[/httponly/i.test(c) ? 'httpOnly' : 'no httpOnly', /samesite=lax/i.test(c) ? 'sameSite lax' : 'no sameSite'].join(', ')",'httpOnly, sameSite lax')],
 {'app.js':`import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import { findByName, findById, addUser } from './users.js';

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));

app.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password || password.length < 8) {
    return res.status(400).send('Enter a name and at least 8 characters.');
  }
  if (await findByName(username)) return res.status(409).send('This name is taken.');
  await addUser(username, await bcrypt.hash(password, 10));
  res.status(201).send('Welcome');
});

app.post('/login', async (req, res, next) => {
  const { username, password } = req.body;
  const user = await findByName(username);
  if (!user || !(await bcrypt.compare(password ?? '', user.hash))) {
    return res.status(401).send('Wrong name or password');
  }
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.userId = user.id;
    res.redirect('/me');
  });
});

app.get('/me', async (req, res) => {
  const user = await findById(req.session.userId);
  if (!user) return res.status(401).send('Please log in');
  res.type('text').send('Hello ' + user.username);
});

app.post('/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.redirect('/');
  });
});

app.listen(3000);
`},{fixed:['users.js'],env:{SESSION_SECRET:'only-for-practice'}}),
 'What happens when someone logs in to a site with sessions?','The server looks for the user and compares the password with the stored hash, using bcrypt. If it fits, it creates a new session with a new id, and saves the user’s id in it. The browser gets a cookie with the session’s id, set to httpOnly, secure and sameSite. It sends the cookie with every request, and the server looks up who it is. A new id at login prevents session fixation, where an attacker sets the id beforehand.'),
lesson('Project: Members Only','Software','A club where everyone can read, but only members see who wrote it. The question is always: who may do what?',
 [['role','what someone is allowed to be, such as a member or an admin'],['401 and 403','“I don’t know who you are”, and “I know you, but you may not”'],['guard','a middleware that lets only certain people through'],['unique constraint','the database refuses a second equal value']],
 [['authorization, from OWASP',owasp+'Authorization_Cheat_Sheet.html'],['route middleware, from Express',ex+'guide/using-middleware.html']],[
 q('Hiding a button isn’t protection. The server has to check each request.','Only admins see the Delete button. What else is needed?',['Nothing, others can’t click it','A check in `POST /messages/:id/delete`','A longer address that is hard to guess'],1,'Anyone can send this request without the button.'),
 q('401 means: log in first. 403 means: you are logged in, but you aren’t allowed to do this.','Aki is logged in, is no admin, and tries to delete a message. What do you answer?',['401','404','403'],2,'Logging in again wouldn’t help Aki.'),
 q('Two people may sign up with the same name at the same moment. Both checks “is it free?” can say yes.','What really prevents it?',['A unique constraint in the database','A second check before saving','A button that can be clicked only once'],0,'The second insert then fails with the code `23505`, which you turn into a clear message.'),
 q('Send only what this person may see.','The page hides authors from guests with CSS. What is wrong with that?',['The names are still in the HTML','CSS works only for members','The page becomes slower'],0,'Leave the names out on the server, in the template or already in the query.')],
 server('Finish the club’s server and its first page.',['`POST /signup` with `username`, `password` and `confirm`: 400 if the two passwords differ, 409 if the name is taken. Otherwise, save the user, log them in, and redirect to `/`.','`POST /join` with `passcode`: if it is `process.env.CLUB_PASSCODE`, the user becomes a member, and is redirected to `/`. Otherwise, 403.','`POST /messages` with `title` and `text`: save it, and redirect to `/`. 400 if one is empty.','`POST /messages/:id/delete`: only for admins, then redirect to `/`. Everyone else gets 403.','All of these, except signing up, answer with 401 if nobody is logged in.','`views/index.ejs`: everyone sees titles and texts. Only members see `by ` and the author’s name.'],['A guest sees “Welcome: Be kind to each other”','A member also sees “by founder”'],
 {'app.js':"import express from 'express';\nimport session from 'express-session';\nimport bcrypt from 'bcryptjs';\nimport { pool } from './pool.js';\n\nconst app = express();\napp.set('view engine', 'ejs');\napp.use(express.static('public'));\napp.use(express.urlencoded({ extended: true }));\napp.use(session({\n  secret: process.env.SESSION_SECRET,\n  resave: false,\n  saveUninitialized: false,\n  cookie: { httpOnly: true, sameSite: 'lax' },\n}));\n\n// Loads the user for every request. req.user is undefined for guests.\napp.use(async (req, res, next) => {\n  if (req.session.userId) {\n    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.session.userId]);\n    req.user = rows[0];\n  }\n  next();\n});\n\napp.get('/', async (req, res) => {\n  const { rows } = await pool.query(`\n    SELECT messages.*, users.username\n    FROM messages\n    JOIN users ON users.id = user_id\n    ORDER BY messages.id DESC\n  `);\n  res.render('index', { messages: rows, user: req.user });\n});\n\napp.listen(3000);\n",'views/index.ejs':'<link rel="stylesheet" href="/style.css">\n<h1>The club</h1>\n<ul>\n  <% messages.forEach(message => { %>\n    <li><b><%= message.title %></b>: <%= message.text %></li>\n  <% }) %>\n</ul>\n','pool.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool();\n",'setup.sql':"CREATE TABLE users (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  username VARCHAR(50) NOT NULL UNIQUE,\n  hash TEXT NOT NULL,\n  is_member BOOLEAN NOT NULL DEFAULT FALSE,\n  is_admin BOOLEAN NOT NULL DEFAULT FALSE\n);\nCREATE TABLE messages (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  title VARCHAR(100) NOT NULL,\n  text TEXT NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  user_id INTEGER NOT NULL REFERENCES users (id)\n);\nINSERT INTO users (username, hash) VALUES ('founder', 'no login');\nINSERT INTO messages (title, text, user_id) VALUES ('Welcome', 'Be kind to each other', 1);\n",'public/style.css':css},'Write a small guard: function needUser(req, res, next) that answers with 401 if req.user is missing. Then app.post(\'/join\', needUser, …). A taken name gives error.code === \'23505\'.',
 [on('Signing up','Signed up as mia, and looked in the database',"const r=await s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tea' });\nconst [u]=await s.query(\"SELECT * FROM users WHERE username = 'mia'\");\n[r.status, r.to, u ? (/^\\$2/.test(u.hash) ? 'hash saved' : 'no bcrypt hash') : 'nobody saved'].join(' ')",'302 / hash saved'),on('Mistakes when signing up','Two different passwords, then a name that is taken',"const a=await s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tee' }), b=await s.form('/signup', { username: 'founder', password: 'green tea', confirm: 'green tea' });\n[a.status, b.status, (await s.query('SELECT * FROM users')).length + ' user'].join(' ')",'400 409 1 user'),on('Guests can’t do anything','Sent join, a message and a delete without a login',"const a=await s.form('/join', { passcode: 'matcha' }), b=await s.form('/messages', { title: 'x', text: 'y' }), c=await s.form('/messages/1/delete');\n[a.status, b.status, c.status].join(' ')",'401 401 401'),on('Writing a message','Signed up, sent a message, then one without a text',"await s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tea' });\nconst a=await s.form('/messages', { title: 'Tea', text: 'At five' }), b=await s.form('/messages', { title: 'Tea', text: '' });\n[a.status, b.status, (await s.visitor().get('/')).words.includes('At five') ? 'it is there' : 'it is missing'].join(' ')",'302 400 it is there'),on('Only members see names','Opened / as a guest, after signing up, and after joining',"const see=async v => (await v.get('/')).text.includes('founder') ? 'name' : 'no name', out=[await see(s.visitor())];\nawait s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tea' }); out.push(await see(s));\nconst wrong=await s.form('/join', { passcode: 'coffee' }); out.push(wrong.status, await see(s));\nawait s.form('/join', { passcode: 'matcha' }); out.push(await see(s));\nout.join(', ')",'no name, no name, 403, no name, name'),on('Only admins delete','Tried it as mia, then made mia an admin and tried again',"await s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tea' });\nconst a=await s.form('/messages/1/delete');\nawait s.query(\"UPDATE users SET is_admin = TRUE WHERE username = 'mia'\");\nconst b=await s.form('/messages/1/delete');\n[a.status, b.status, (await s.query('SELECT * FROM messages')).length + ' left'].join(' ')",'403 302 0 left'),on('Nobody makes themselves an admin','Signed up with is_admin=true',"await s.form('/signup', { username: 'mia', password: 'green tea', confirm: 'green tea', is_admin: 'true', is_member: 'true' });\nconst [u]=await s.query(\"SELECT * FROM users WHERE username = 'mia'\");\nu ? [u.is_admin, u.is_member].join(' ') : 'nobody saved'",'false false')],
 {'app.js':`import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' },
}));

// Loads the user for every request. req.user is undefined for guests.
app.use(async (req, res, next) => {
  if (req.session.userId) {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.session.userId]);
    req.user = rows[0];
  }
  next();
});

function needUser(req, res, next) {
  if (!req.user) return res.status(401).send('Please log in');
  next();
}

app.get('/', async (req, res) => {
  const { rows } = await pool.query(\`
    SELECT messages.*, users.username
    FROM messages
    JOIN users ON users.id = user_id
    ORDER BY messages.id DESC
  \`);
  res.render('index', { messages: rows, user: req.user });
});

app.post('/signup', async (req, res, next) => {
  const { username, password, confirm } = req.body;
  if (!username || !password || password !== confirm) {
    return res.status(400).send('Enter a name, and the same password twice.');
  }
  let id;
  try {
    const { rows } = await pool.query(
      'INSERT INTO users (username, hash) VALUES ($1, $2) RETURNING id',
      [username, await bcrypt.hash(password, 10)]
    );
    id = rows[0].id;
  } catch (error) {
    if (error.code === '23505') return res.status(409).send('This name is taken.');
    throw error;
  }
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.userId = id;
    res.redirect('/');
  });
});

app.post('/join', needUser, async (req, res) => {
  if (req.body.passcode !== process.env.CLUB_PASSCODE) {
    return res.status(403).send('That is not the passcode.');
  }
  await pool.query('UPDATE users SET is_member = TRUE WHERE id = $1', [req.user.id]);
  res.redirect('/');
});

app.post('/messages', needUser, async (req, res) => {
  const { title, text } = req.body;
  if (!title || !text) return res.status(400).send('Please fill in both fields.');
  await pool.query(
    'INSERT INTO messages (title, text, user_id) VALUES ($1, $2, $3)',
    [title, text, req.user.id]
  );
  res.redirect('/');
});

app.post('/messages/:id/delete', needUser, async (req, res) => {
  if (!req.user.is_admin) return res.status(403).send('Only admins can do this.');
  await pool.query('DELETE FROM messages WHERE id = $1', [req.params.id]);
  res.redirect('/');
});

app.listen(3000);
`,'views/index.ejs':`<link rel="stylesheet" href="/style.css">
<h1>The club</h1>
<ul>
  <% messages.forEach(message => { %>
    <li>
      <b><%= message.title %></b>: <%= message.text %>
      <% if (user?.is_member) { %>by <%= message.username %><% } %>
    </li>
  <% }) %>
</ul>
`},{fixed:['pool.js','setup.sql','public/style.css'],dbFile:'setup.sql',env:{SESSION_SECRET:'only-for-practice',CLUB_PASSCODE:'matcha'},preview:'/',home:['Set up the tables in PostgreSQL, and start with your server from here.','Add the pages: signing up, logging in and out, joining, and writing a message.','Replace your own login with Passport’s LocalStrategy, and compare the two.','Keep sessions in the database with `connect-pg-simple`, so that a restart doesn’t log everyone out.','Put it on GitHub without your `.env`.']}),
 'What is the difference between authentication and authorization?','Authentication finds out who someone is, for example with a password and a session. Authorization decides what this person may do. If I don’t know who it is, I answer with 401. If I know them, but they aren’t allowed, 403. I check rights on the server for each request, because hidden buttons don’t protect anything, and I send only the data that this person may see.'),
lesson('Prisma ORM','Data','Describe your tables once, and work with objects instead of SQL. It saves typing, but you still have to know what it does.',
 [['ORM','translates between objects in your code and rows in tables'],['schema','the file that describes your models and their relations'],['model','one kind of thing, which becomes a table'],['migration','one saved step in the history of your database'],['N+1 problem','one query for a list, and then one more for each entry']],
 [['Prisma’s schema',pr+'orm/prisma-schema/overview'],['reading and writing with Prisma',pr+'orm/prisma-client/queries/crud']],[
 q('In `schema.prisma`, a relation has two sides: a list on one, and the foreign key on the other.','Which column will the table `Post` have in the database?',['`author`, with the whole user','`posts`, with a list of ids','`authorId`, with a number'],2,'`author` and `posts` exist only in your code. They tell Prisma how to put things together.',"model User {\n  id    Int    @id @default(autoincrement())\n  posts Post[]\n}\n\nmodel Post {\n  id       Int  @id @default(autoincrement())\n  author   User @relation(fields: [authorId], references: [id])\n  authorId Int\n}"),
 sv('Related data comes only if you ask for it, with `include` or `select`.',"import { PrismaClient } from '@prisma/client';\nconst prisma = new PrismaClient();\n\nawait prisma.user.create({\n  data: { name: 'Mia', posts: { create: { title: 'Tea' } } },\n});\nconst user = await prisma.user.findUnique({ where: { id: 1 } });\nconsole.log(user.posts);",'What does this print?',["[ { title: 'Tea' } ]",'undefined','[]'],1,'The post exists, but you didn’t ask for it. Add `include: { posts: true }`.',"const s=begin();\n(await s.record(()=>s.start())).join('\\n')",{'schema.prisma':'model User {\n  id Int @id @default(autoincrement())\n  name String\n  posts Post[]\n}\nmodel Post {\n  id Int @id @default(autoincrement())\n  title String\n  author User @relation(fields: [authorId], references: [id])\n  authorId Int\n}\n'}),
 q('`npx prisma migrate dev` compares your schema with the database, writes the SQL into a file, and runs it.','You renamed a field in the schema. Why do you read the SQL before you use it?',['It may delete the old column with its data','Prisma can’t write SQL for changes','The file has to be renamed as well'],0,'Prisma can’t know that you meant renaming. In production, `prisma migrate deploy` runs the files you have checked.'),
 q('This loop asks for each author separately.','There are 100 posts. How many queries does it need?',['1','2','101'],2,'One for the posts, and one for each author. This is the N+1 problem. `findMany({ include: { author: true } })` needs only a few.',"const posts = await prisma.post.findMany();\nfor (const post of posts) {\n  post.author = await prisma.user.findUnique({\n    where: { id: post.authorId },\n  });\n}")],
 server('Write the schema and the queries of a blog.',['`schema.prisma`: `User` has `id`, a unique `email`, `name`, `hash` and `posts`. `Post` has `id`, `title`, `published` (false at first), `createdAt` (now), `author` and `authorId`.','If a user is deleted, their posts are deleted as well: `onDelete: Cascade`.','`addPost(authorId, title)` creates a post and returns it.','`publish(id)` sets `published` to true and returns the post.','`publishedPosts()` returns only published posts, the highest id first. Each one has `id`, `title`, and `author` with only the `name`. The hash must never leave the database.','`usersWithCounts()` returns `id`, `name` and `_count.posts` of all users, sorted by name.'],['publishedPosts() gives [{ id: 1, title: \'Tea\', author: { name: \'Mia\' } }]'],
 {'schema.prisma':'datasource db {\n  provider = "postgresql"\n}\n\ngenerator client {\n  provider = "prisma-client-js"\n}\n\nmodel User {\n  id Int @id @default(autoincrement())\n}\n','queries.js':"import { PrismaClient } from '@prisma/client';\n\nexport const prisma = new PrismaClient();\n\nexport async function addPost(authorId, title) {\n}\n\nexport async function publish(id) {\n}\n\nexport async function publishedPosts() {\n}\n\nexport async function usersWithCounts() {\n}\n"},'select can go deeper: select: { id: true, author: { select: { name: true } } }. For the count: select: { _count: { select: { posts: true } } }.',
 [['The defaults','Added a user and a post',"const p=await d.addPost(1, 'Tea');\n[p.id, p.title, p.published, p.createdAt instanceof Object, p.authorId].join(' ')",'1 Tea false true 1'],['Published posts','Added three posts, and published two',"await d.addPost(1, 'Tea'); await d.addPost(2, 'Rice'); await d.addPost(1, 'Secret'); await d.publish(1); await d.publish(2);\n(await d.publishedPosts()).map(p => p.title + ' by ' + p.author?.name).join(', ')",'Rice by Aki, Tea by Mia'],['No hash gets out','Looked at everything that publishedPosts gives',"await d.addPost(1, 'Tea'); await d.publish(1);\nconst [p]=await d.publishedPosts();\nObject.keys(p).sort().join() + ' / ' + Object.keys(p.author).join()",'author,id,title / name'],['One query is enough','Counted the calls that publishedPosts makes',"await d.addPost(1, 'Tea'); await d.addPost(2, 'Rice'); await d.publish(1); await d.publish(2);\nconst n=s.queries.length; await d.publishedPosts();\ns.queries.length - n",1],['Counting','Mia has two posts, and Aki has none',"await d.addPost(1, 'Tea'); await d.addPost(1, 'Rice');\n(await d.usersWithCounts()).map(u => [u.name, u._count?.posts].join(' ')).join(', ')",'Aki 0, Mia 2'],['An email only once','Added a second mia@example.com',"let r='it was accepted'; try { await d.prisma.user.create({ data: { email: 'mia@example.com', name: 'x', hash: 'x' } }); } catch (e) { r=e.code || e.message; }\nr",'P2002'],['Deleting a user','Deleted Mia, who has a post',"await d.addPost(1, 'Tea'); await d.prisma.user.delete({ where: { id: 1 } });\n(await d.prisma.post.findMany()).length",0]].map(([name,did,run,want])=>by(name,did,"const s=begin(), d=await s.load('./queries.js');\nawait d.prisma.user.create({ data: { email: 'mia@example.com', name: 'Mia', hash: 'secret' } }); await d.prisma.user.create({ data: { email: 'aki@example.com', name: 'Aki', hash: 'secret' } });\n"+run,want)),
 {'schema.prisma':`datasource db {
  provider = "postgresql"
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String
  hash  String
  posts Post[]
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId  Int
}
`,'queries.js':`import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export async function addPost(authorId, title) {
  return prisma.post.create({ data: { title, authorId } });
}

export async function publish(id) {
  return prisma.post.update({ where: { id }, data: { published: true } });
}

export async function publishedPosts() {
  return prisma.post.findMany({
    where: { published: true },
    orderBy: { id: 'desc' },
    select: { id: true, title: true, author: { select: { name: true } } },
  });
}

export async function usersWithCounts() {
  return prisma.user.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, _count: { select: { posts: true } } },
  });
}
`},{home:['Follow Prisma’s quickstart for PostgreSQL. The setup differs between versions: newer ones write the client into a folder of your own, and want an adapter for the database.','Copy your models, then run `npx prisma migrate dev`, and read the SQL it wrote.','Open `npx prisma studio` to look at your data.']}),
 'What are the advantages and disadvantages of an ORM?','I write less code, get objects with types, and have migrations in one place. It also uses parameters, so SQL injection is rarely a problem. The price is that I don’t see the SQL. It is easy to load too much or to cause N+1 queries, and complicated reports are often clearer in plain SQL. So I log the queries, use select, and fall back to SQL where it fits better.'),
lesson('Project: File Uploader','Software','Your own small file store. Uploads are the riskiest thing a website can accept, so be strict.',
 [['multipart/form-data','the way a form sends files'],['multer','the middleware that reads such forms'],['MIME type','what kind of file it claims to be'],['object storage','a service for files, such as Amazon S3'],['413 and 415','“too large”, and “this kind isn’t accepted”']],
 [['file uploads, from OWASP',owasp+'File_Upload_Cheat_Sheet.html'],['multer, from Express',ex+'resources/middleware/multer.html']],[
 q('`express.json()` and `express.urlencoded()` can’t read files. `upload.single(\'photo\')` reads one, and puts it into `req.file`.','What does `photo` stand for?',['The name of the file on the user’s computer','The `name` of the field in the form','The folder for the files'],1,'If the names differ, multer answers with the error “Unexpected field”.'),
 q('Never use the name that the user sent for saving.','Someone uploads a file called `../../app.js`. What could happen?',['It could replace a file of your program','The browser renames it','The upload is always refused'],0,'Save it under a random name, as multer does by default. Keep the original name only as text in the database.'),
 q('The browser says what type a file has, and anyone can lie about it.','A page called `cat.png` contains a script. Which defense helps in any case?',['Asking the user what it is','Trusting the ending .png','Sending it back as a download, never as a page'],2,'Also allow only a few types, and for important cases look at the content itself.'),
 q('Files don’t belong in the program’s folder on the server for long: many hosting services empty it with each new version.','What do you do in production?',['Put the files into the Git repository','Keep files in object storage, and their address in the database','Save files as text in the users table'],1,'The database keeps the name, the size, the owner and the place. The storage keeps the contents.')],
 server('Finish the file store. The login is given.',['`POST /folders` with `name`: create a folder for `req.user`, and answer with 201 and the folder. 400 without a name. `GET /folders` gives your own, sorted by name.','`POST /folders/:id/files`: takes one file in the field `file`, and answers with 201 and `{ id, name, size }`. `name` is the original name.','Files over 1 MB (1024 * 1024 bytes) get 413. Only `image/png`, `image/jpeg`, `application/pdf` and `text/plain` are accepted. Others get 415. Without a file, 400.','`GET /files/:id` gives `{ id, name, size }`, and `GET /files/:id/download` sends the file under its original name.','`DELETE /files/:id` deletes the row and the file on the disk, and answers with 204.','What belongs to someone else gets 404, everywhere.'],['Uploading notes.txt gives { id: 1, name: \'notes.txt\', size: 5 }'],
 {'app.js':"import express from 'express';\nimport multer from 'multer';\nimport { unlink } from 'node:fs/promises';\nimport { prisma } from './db.js';\nimport { auth } from './auth.js';\n\nconst app = express();\nconst upload = multer({ dest: 'uploads/' });\n\napp.use(express.json());\napp.use(auth); // from here on, req.user is set\n\napp.listen(3000);\n",'schema.prisma':'model User {\n  id      Int      @id @default(autoincrement())\n  name    String   @unique\n  folders Folder[]\n}\n\nmodel Folder {\n  id      Int    @id @default(autoincrement())\n  name    String\n  user    User   @relation(fields: [userId], references: [id])\n  userId  Int\n  files   File[]\n}\n\nmodel File {\n  id       Int    @id @default(autoincrement())\n  name     String\n  size     Int\n  path     String\n  folder   Folder @relation(fields: [folderId], references: [id])\n  folderId Int\n}\n','auth.js':loginFile,'db.js':"// Given: the database, with two example users.\nimport { PrismaClient } from '@prisma/client';\n\nexport const prisma = new PrismaClient();\n\nawait prisma.user.create({ data: { name: 'mia' } });\nawait prisma.user.create({ data: { name: 'aki' } });\n"},'fileFilter gets (req, file, cb): cb(null, true) accepts. For others, make an error with status 415 and give it to cb. findFirst({ where: { id, folder: { userId: req.user.id } } }) finds only your own files. Error middleware: err.code is LIMIT_FILE_SIZE for large files.',
 [['Folders','Mia made two folders, then sent one without a name',"const a=await s.send('POST /folders', { name: 'Work' }); await s.send('POST /folders', { name: 'Art' });\nconst b=await s.send('POST /folders', {});\n[a.status, a.json().name, b.status, (await s.get('/folders')).json().map(f => f.name)].join(' ')",'201 Work 400 Art,Work'],['Uploading','Uploaded notes.txt with the text “hello”',"await s.send('POST /folders', { name: 'Work' });\nconst r=await s.upload('/folders/1/files', { file: { name: 'notes.txt', type: 'text/plain', text: 'hello' } });\nr.status + ' ' + r.text",'201 {"id":1,"name":"notes.txt","size":5}'],['Details and download','Read the details, then downloaded the file',"await s.send('POST /folders', { name: 'Work' }); await s.upload('/folders/1/files', { file: { name: 'notes.txt', type: 'text/plain', text: 'hello' } });\nconst a=await s.get('/files/1'), b=await s.get('/files/1/download');\n[a.json().name, b.text, /filename=\"?notes\\.txt/.test(b.headers['content-disposition'] || '') ? 'under its name' : 'without its name'].join(' ')",'notes.txt hello under its name'],['Too large, wrong kind, nothing','Uploaded 2 MB, a web page, and no file at all',"await s.send('POST /folders', { name: 'Work' });\nconst a=await s.upload('/folders/1/files', { file: { name: 'a.png', type: 'image/png', size: 2097152 } }), b=await s.upload('/folders/1/files', { file: { name: 'a.html', type: 'text/html', text: '<p>' } }), c=await s.upload('/folders/1/files', {});\n[a.status, b.status, c.status].join(' ')",'413 415 400'],['A dangerous name','Uploaded a file called ../app.js',"await s.send('POST /folders', { name: 'Work' }); const before=s.disk.get('app.js');\nawait s.upload('/folders/1/files', { file: { name: '../app.js', type: 'text/plain', text: 'harm' } });\ns.disk.get('app.js') === before ? 'app.js is unharmed' : 'app.js was replaced'",'app.js is unharmed'],['Someone else','Aki tried to use Mia’s folder and file',"await s.send('POST /folders', { name: 'Work' }); await s.upload('/folders/1/files', { file: { name: 'notes.txt', type: 'text/plain', text: 'hello' } });\nconst aki=s.visitor(); await aki.send('POST /login', { name: 'aki' });\nconst all=[await aki.get('/files/1'), await aki.get('/files/1/download'), await aki.send('DELETE /files/1'), await aki.upload('/folders/1/files', { file: { name: 'x.txt', type: 'text/plain', text: 'x' } })];\nall.map(r => r.status).join(' ') + ', ' + (await aki.get('/folders')).json().length + ' folders'",'404 404 404 404, 0 folders'],['Deleting','Deleted the file, and looked on the disk',"await s.send('POST /folders', { name: 'Work' }); await s.upload('/folders/1/files', { file: { name: 'notes.txt', type: 'text/plain', text: 'hello' } });\nconst had=[...s.disk.keys()].filter(k => k.startsWith('uploads/')).length, r=await s.send('DELETE /files/1');\n[had, r.status, [...s.disk.keys()].filter(k => k.startsWith('uploads/')).length, (await s.get('/files/1')).status].join(' ')",'1 204 0 404']].map(([name,did,run,want])=>on(name,did,"await s.send('POST /login', { name: 'mia' });\n"+run,want)),
 {'app.js':`import express from 'express';
import multer from 'multer';
import { unlink } from 'node:fs/promises';
import { prisma } from './db.js';
import { auth } from './auth.js';

const app = express();
const allowed = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (allowed.includes(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error('This kind of file is not accepted'), { status: 415 }));
  },
});

app.use(express.json());
app.use(auth); // from here on, req.user is set

const details = file => ({ id: file.id, name: file.name, size: file.size });

async function findFolder(req, res, next) {
  req.folder = await prisma.folder.findFirst({
    where: { id: Number(req.params.id), userId: req.user.id },
  });
  if (!req.folder) return res.status(404).json({ error: 'No such folder' });
  next();
}

async function findFile(req, res, next) {
  req.found = await prisma.file.findFirst({
    where: { id: Number(req.params.id), folder: { userId: req.user.id } },
  });
  if (!req.found) return res.status(404).json({ error: 'No such file' });
  next();
}

app.get('/folders', async (req, res) => {
  res.json(await prisma.folder.findMany({
    where: { userId: req.user.id },
    orderBy: { name: 'asc' },
  }));
});

app.post('/folders', async (req, res) => {
  const name = req.body?.name;
  if (!name) return res.status(400).json({ error: 'name is required' });
  res.status(201).json(await prisma.folder.create({ data: { name, userId: req.user.id } }));
});

app.post('/folders/:id/files', findFolder, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a file' });
  const { originalname, size, path } = req.file;
  const file = await prisma.file.create({
    data: { name: originalname, size, path, folderId: req.folder.id },
  });
  res.status(201).json(details(file));
});

app.get('/files/:id', findFile, (req, res) => {
  res.json(details(req.found));
});

app.get('/files/:id/download', findFile, (req, res) => {
  res.download(req.found.path, req.found.name);
});

app.delete('/files/:id', findFile, async (req, res) => {
  await prisma.file.delete({ where: { id: req.found.id } });
  await unlink(req.found.path);
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'At most 1 MB' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);
`},{fixed:['auth.js','db.js','schema.prisma'],home:['Start with a real login, as in Members Only.','Add pages or a small React front end for folders and files.','Move the files to a storage service, such as Cloudinary, Supabase Storage or Amazon S3.','Extra: a link that shares a folder for a chosen number of days, and stops working afterwards.']}),
 'How do you handle file uploads safely?','I limit the size and allow only a few types. I don’t trust the name or the type that the browser sends: I save the file under a random name, outside the public folder, and keep the original name in the database. I check who owns a file before every download, and send it as a download. In production, the files are in object storage, often with uploads that go there directly through a signed link.'),
lesson('API Basics','Software','An API gives data to other programs: your React app, a phone, or another company. It should hold no surprises.',
 [['REST','a style in which addresses are things, and methods say what to do with them'],['idempotent','doing it twice has the same effect as doing it once'],['origin','protocol, host and port together, such as `https://tea.com`'],['same-origin policy','scripts can’t read answers from other origins, unless those allow it'],['CORS','the headers with which a server allows it']],
 [['HTTP methods, on MDN',mdn+'Web/HTTP/Reference/Methods'],['CORS, on MDN',mdn+'Web/HTTP/Guides/CORS']],[
 q('In REST, the address names a thing, and the method says what happens: GET, POST, PUT, PATCH, DELETE.','How do you delete the comment 5?',['`GET /deleteComment?id=5`','`POST /comments/5/remove`','`DELETE /comments/5`'],2,'Addresses are nouns in the plural. The verb is already in the method.'),
 q('PUT replaces a thing completely. PATCH changes only the fields that you send.','You send `{ "name": "Mia" }` with PUT, for a user with a name and an email. What does the user have afterwards?',['Only the name','The new name and the old email','Two names'],0,'With PATCH, the email would stay. A strict API refuses a PUT with missing fields.'),
 q('If an answer gets lost, a program will try again.','Which request can cause trouble if it is sent twice?',['`DELETE /orders/7`','`POST /orders`','`PUT /orders/7`'],1,'There would be two orders. The others are idempotent: the second time changes nothing more.'),
 sv('The browser lets a script read an answer from another origin only if the server allows this origin.',"import express from 'express';\nimport cors from 'cors';\nconst app = express();\napp.use(cors({ origin: 'https://tea.com' }));\n\napp.get('/teas', (req, res) => res.json(['Sencha']));\napp.listen(3000);",'A script on https://coffee.com calls this API. What does it get?',['["Sencha"]','blocked by the browser','an empty list'],1,'The request may even arrive, but the script can’t read the answer. CORS protects people in browsers. It doesn’t stop curl or another server.',"const r=await s.from('https://coffee.com','GET /teas');\ntypeof r==='string'?r:r.text")],
 server('Build a REST API for notes.',['`GET /api/notes` gives `{ data, total }`: a page of notes, and the number of all notes. `?page=2&limit=10` chooses the page. Without them, page 1 and 10 notes. Never give more than 50.','`POST /api/notes` with `text`: 201, the new note, and the header `Location` with its address, such as `/api/notes/4`. 400 if the text is missing.','`GET /api/notes/:id` gives one note, or 404.','`PATCH /api/notes/:id` changes `text` and `done`, but only those that were sent. It gives the changed note, or 404. Nobody can change the `id`.','`DELETE /api/notes/:id`: 204 without a body, or 404.','Allow scripts from `https://notes.example` with `cors`, and no other origin.'],['GET /api/notes?limit=2 gives two notes and total 3','DELETE /api/notes/1 gives 204'],
 {'app.js':"import express from 'express';\nimport cors from 'cors';\n\nlet nextId = 4;\nlet notes = [\n  { id: 1, text: 'Buy tea', done: false },\n  { id: 2, text: 'Call Aki', done: true },\n  { id: 3, text: 'Read', done: false },\n];\n\nconst app = express();\n\napp.listen(3000);\n"},'slice((page - 1) * limit, page * limit) cuts out a page. For PATCH, look at each field: if (text !== undefined) note.text = text. res.location(\'/api/notes/\' + id) sets the header.',
 [on('Pages','Opened /api/notes, then with limit=2 and page=2',"const a=(await s.get('/api/notes')).json(), b=(await s.get('/api/notes?limit=2')).json(), c=(await s.get('/api/notes?page=2&limit=2')).json();\n[a, b, c].map(x => x.data.map(n => n.id).join('') + ' of ' + x.total).join(', ')",'123 of 3, 12 of 3, 3 of 3'),on('A limit for the limit','Added 60 notes, then asked for 1000',"for (let i=0; i<60; i++) await s.send('POST /api/notes', { text: 'n' + i });\nconst r=(await s.get('/api/notes?limit=1000')).json();\nr.data.length + ' of ' + r.total",'50 of 63'),on('A new note','Sent a note, then one without a text',"const a=await s.send('POST /api/notes', { text: 'Sleep' }), b=await s.send('POST /api/notes', {});\n[a.status, a.json().id, a.json().text, a.headers.location, b.status].join(' ')",'201 4 Sleep /api/notes/4 400'),on('Changing one field','Sent only done: true to note 1',"const r=await s.send('PATCH /api/notes/1', { done: true });\nr.status + ' ' + r.text",'200 {"id":1,"text":"Buy tea","done":true}'),on('The id stays','Sent id: 99 to note 1, then changed done back to false on note 2',"await s.send('PATCH /api/notes/1', { id: 99, text: 'x' }); await s.send('PATCH /api/notes/2', { done: false });\n[(await s.get('/api/notes/1')).status, (await s.get('/api/notes/2')).json().done].join(' ')",'200 false'),on('Deleting','Deleted note 1 twice',"const a=await s.send('DELETE /api/notes/1'), b=await s.send('DELETE /api/notes/1');\n[a.status, a.text === '' ? 'empty' : 'with a body', b.status].join(' ')",'204 empty 404'),on('Unknown notes','Read and changed note 99',"[(await s.get('/api/notes/99')).status, (await s.send('PATCH /api/notes/99', { text: 'x' })).status].join(' ')",'404 404'),on('Other websites','Called it from scripts on two sites, also with PATCH',"const see=r => typeof r === 'string' ? 'blocked' : 'allowed';\n[see(await s.from('https://notes.example', 'GET /api/notes')), see(await s.from('https://notes.example', 'PATCH /api/notes/1', { done: true })), see(await s.from('https://other.example', 'GET /api/notes'))].join(' ')",'allowed allowed blocked')],
 {'app.js':`import express from 'express';
import cors from 'cors';

let nextId = 4;
let notes = [
  { id: 1, text: 'Buy tea', done: false },
  { id: 2, text: 'Call Aki', done: true },
  { id: 3, text: 'Read', done: false },
];

const app = express();
app.use(cors({ origin: 'https://notes.example' }));
app.use(express.json());

function findNote(req, res, next) {
  req.note = notes.find(note => note.id === Number(req.params.id));
  if (!req.note) return res.status(404).json({ error: 'No such note' });
  next();
}

app.get('/api/notes', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  res.json({ data: notes.slice((page - 1) * limit, page * limit), total: notes.length });
});

app.post('/api/notes', (req, res) => {
  const text = req.body?.text;
  if (!text) return res.status(400).json({ error: 'text is required' });
  const note = { id: nextId++, text, done: false };
  notes.push(note);
  res.status(201).location('/api/notes/' + note.id).json(note);
});

app.get('/api/notes/:id', findNote, (req, res) => {
  res.json(req.note);
});

app.patch('/api/notes/:id', findNote, (req, res) => {
  const { text, done } = req.body ?? {};
  if (text !== undefined) req.note.text = text;
  if (done !== undefined) req.note.done = done;
  res.json(req.note);
});

app.delete('/api/notes/:id', findNote, (req, res) => {
  notes = notes.filter(note => note !== req.note);
  res.status(204).end();
});

app.listen(3000);
`}),
 'What is CORS, and which problem does it solve?','Browsers have the same-origin policy: a script from one site can’t read answers from another. Otherwise, any page could read my mail while I am logged in. CORS is the way for a server to allow certain origins with headers. Before unusual requests, such as DELETE or JSON, the browser asks first with OPTIONS, which is called a preflight. It is a rule in the browser, so it doesn’t replace a login.'),
lesson('API Security','Software','A session needs a memory on the server. A token carries its own proof. Learn both, and when to use which.',
 [['JWT','a JSON Web Token: readable data with a signature'],['signature','proves that the data came from your server, and wasn’t changed'],['Bearer token','whoever has it, is let in'],['refresh token','a long-lived token that is only used to get new short ones'],['rate limit','only so many tries in a certain time']],
 [['an introduction to JWT','https://www.jwt.io/introduction'],['REST security, from OWASP',owasp+'REST_Security_Cheat_Sheet.html']],[
 q('A JWT has three parts: header, data and signature. The data is only encoded, and not encrypted.','What must never be in it?',['The user’s id','When it expires','A password'],2,'Everyone who has the token can read it. They only can’t change it without breaking the signature.'),
 sv('`jwt.verify` checks the signature and the end date. If something is wrong, it throws.',"import jwt from 'jsonwebtoken';\n\nconst token = jwt.sign({ sub: 1, role: 'user' }, 'secret-a');\ntry {\n  console.log(jwt.verify(token, 'secret-b').role);\n} catch (error) {\n  console.log(error.message);\n}",'What does this print?',['user','undefined','invalid signature'],2,'Only someone with the right secret can make a valid token. `jwt.decode` doesn’t check anything, so never trust its result.',"const s=begin();\n(await s.record(()=>s.start())).join('\\n')"),
 q('The server doesn’t remember tokens. That is practical with many servers, but it has a price.','A token was stolen. It is valid for 30 days. What can you do?',['Nothing simple: it stays valid until it expires','Delete the session on the server','Ask the browser to forget it'],0,'That is why access tokens live only for minutes, together with a refresh token that you can block.'),
 q('Where does the browser keep a token? Scripts can read `localStorage`. An `httpOnly` cookie can’t be read, but it is sent automatically.','What is a sensible choice for a website with its own server?',['A token in localStorage for a year','An httpOnly cookie with a session','A token in the address of each page'],1,'Tokens fit better between servers, for phone apps, or for an API with many kinds of clients.')],
 server('Protect an API with tokens.',['`POST /login` with `name` and `password`: answer with `{ token }`. It is signed with `process.env.JWT_SECRET`, has the user’s id as `sub`, and is valid for 15 minutes. A wrong login gets 401.','`auth.js`: `needToken` reads the header `Authorization: Bearer …`, verifies the token, and sets `req.userId`. Without a valid token, it answers with 401 and `{ error: \'Please log in\' }`.','`needAdmin` runs after it. It loads the user, and answers with 403 if `isAdmin` isn’t true.','`GET /me` gives `{ id, name }` of the user, and needs a token.','`DELETE /users/:id` needs an admin, and answers with 204.'],['Without a token, /me gives 401','With Mia’s token, /me gives { id: 1, name: \'mia\' }'],
 {'app.js':"import express from 'express';\nimport jwt from 'jsonwebtoken';\nimport bcrypt from 'bcryptjs';\nimport { users } from './users.js';\nimport { needToken, needAdmin } from './auth.js';\n\nconst app = express();\napp.use(express.json());\n\napp.listen(3000);\n",'auth.js':"import jwt from 'jsonwebtoken';\nimport { users } from './users.js';\n\nexport function needToken(req, res, next) {\n}\n\nexport function needAdmin(req, res, next) {\n}\n",'users.js':"// Given: Mia’s password is “green tea”, and Aki’s is “black tea”.\nimport bcrypt from 'bcryptjs';\n\nexport const users = [\n  { id: 1, name: 'mia', hash: await bcrypt.hash('green tea', 10), isAdmin: false },\n  { id: 2, name: 'aki', hash: await bcrypt.hash('black tea', 10), isAdmin: true },\n];\n"},'req.headers.authorization?.split(\' \') gives [\'Bearer\', token]. Put jwt.verify into try and catch. sign takes { expiresIn: \'15m\' } as its third argument.',
 [on('Logging in','Logged in as mia, and opened /me',log("mia','green tea")+"const r=await s.get('/me', { token });\nr.status + ' ' + r.text",'200 {"id":1,"name":"mia"}'),on('A wrong login','Tried a wrong password and an unknown name',"const a=await s.send('POST /login', { name: 'mia', password: 'x' }), b=await s.send('POST /login', { name: 'ken', password: 'x' });\n[a.status, b.status].join(' ')",'401 401'),on('No token, or nonsense','Opened /me without a header, and with a made-up token',"const a=await s.get('/me'), b=await s.get('/me', { token: 'abc.def.ghi' });\n[a.status, a.text, b.status].join(' ')",'401 {"error":"Please log in"} 401'),on('A forged token','Made a token for user 2 with another secret',"const { default: jwt }=await s.load('jsonwebtoken');\n(await s.get('/me', { token: jwt.sign({ sub: 2 }, 'wrong-secret') })).status",401,'Use verify, and not decode.'),on('After 14 and 16 minutes','Logged in, and moved the clock forward',log("mia','green tea")+"s.skip(14 * 60000); const a=await s.get('/me', { token }); s.skip(2 * 60000); const b=await s.get('/me', { token });\n[a.status, b.status].join(' ')",'200 401'),on('No secrets inside','Read the data of the token',log("mia','green tea")+"const { default: jwt }=await s.load('jsonwebtoken'), d=jwt.decode(token) || {};\nString(d.sub) + ('hash' in d || 'password' in d ? ' with secrets' : ' without secrets')",'1 without secrets'),on('Only for admins','Tried to delete user 1 as nobody, as mia, and as aki',"const a=await s.send('DELETE /users/1');\n"+log("mia','green tea")+"const b=await s.send('DELETE /users/1', undefined, { token });\nconst t2=(await s.send('POST /login', { name: 'aki', password: 'black tea' })).json().token, c=await s.send('DELETE /users/1', undefined, { token: t2 });\n[a.status, b.status, c.status, (await s.load('./users.js')).users.length + ' left'].join(' ')",'401 403 204 1 left')],
 {'auth.js':`import jwt from 'jsonwebtoken';
import { users } from './users.js';

export function needToken(req, res, next) {
  const [type, token] = (req.headers.authorization ?? '').split(' ');
  try {
    if (type !== 'Bearer') throw new Error('No token');
    req.userId = Number(jwt.verify(token, process.env.JWT_SECRET).sub);
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
}

export function needAdmin(req, res, next) {
  const user = users.find(u => u.id === req.userId);
  if (!user?.isAdmin) return res.status(403).json({ error: 'Only for admins' });
  next();
}
`,'app.js':`import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { users } from './users.js';
import { needToken, needAdmin } from './auth.js';

const app = express();
app.use(express.json());

app.post('/login', async (req, res) => {
  const { name, password } = req.body ?? {};
  const user = users.find(u => u.name === name);
  if (!user || !(await bcrypt.compare(password ?? '', user.hash))) {
    return res.status(401).json({ error: 'Wrong name or password' });
  }
  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '15m' });
  res.json({ token });
});

app.get('/me', needToken, (req, res) => {
  const user = users.find(u => u.id === req.userId);
  if (!user) return res.status(401).json({ error: 'Please log in' });
  res.json({ id: user.id, name: user.name });
});

app.delete('/users/:id', needToken, needAdmin, (req, res) => {
  const index = users.findIndex(u => u.id === Number(req.params.id));
  if (index < 0) return res.status(404).json({ error: 'No such user' });
  users.splice(index, 1);
  res.status(204).end();
});

app.listen(3000);
`},{fixed:['users.js'],env:{JWT_SECRET:'only-for-practice'}}),
 'Sessions or JWT: how do you decide?','With a session, the server keeps the data, and the browser has only an id. I can end it at any time, so I like it for normal websites. A JWT carries signed data, so any server with the key can check it without asking a database. That fits several services or phone apps. But I can’t easily take it back, so it lives for a few minutes, with a refresh token that I can block. Its data is readable, so it holds no secrets.'),
lesson('Project: Blog API','Software','One API for two front ends: a public blog, and an editor for the authors. Every route needs an answer to “who may do this?”',
 [['draft','a post that isn’t published yet'],['ownership','only the author may change a post'],['headless','a back end without pages of its own, only with data'],['nested resource','a thing that belongs to another one, such as `/posts/3/comments`']],
 [['JWT for Node','https://github.com/auth0/node-jsonwebtoken'],['filtering, from Prisma',pr+'orm/prisma-client/queries/filtering-and-sorting']],[
 q('Someone asks for a draft that isn’t theirs, `GET /posts/7`.','Which answer reveals the least?',['403, because it is a draft','404, as if it didn’t exist','200, without the text'],1,'403 would tell them that there is a post 7. For things nobody should know about, 404 is common.'),
 q('Who wrote a new post? The request has a token, and the body may contain `authorId`.','Which one do you use?',['The user from the token','The `authorId` from the body','Whichever is there'],0,'The body can be changed by anyone. The token has your signature.'),
 q('Two front ends use the same API: `blog.example` and `editor.example`.','Where do you check that only authors can publish?',['In the editor, because only authors use it','In both front ends, to be safe','In the API, for each request'],2,'The front ends are only a convenience. The API is the door.'),
 q('Comments come from strangers.','What does the API do with `<script>` in a comment?',['Delete every comment with a <','Save the text, and let each front end escape it when it shows it','Run it once to see what it does'],1,'React and EJS do that by default. Also limit the length, and the number of comments per minute.')],
 server('Write the API of the blog. Logging in is given.',['`GET /posts`: published posts, the highest id first, each with `id`, `title`, `author: { name }` and `_count: { comments }`.','`GET /posts/:id`: a published post with `id`, `title`, `text` and `comments` (oldest first). 404 for drafts and unknown posts.','`POST /posts/:id/comments` with `name` and `text`, without a login: 201. 400 if one is empty, 404 if the post isn’t published.','`POST /posts` with `title` and `text`, for users with a token: 201 and a draft by this user. 400 without a title.','`PATCH /posts/:id` changes `title`, `text` and `published`. Only its author may do it. Others get 403, and unknown posts 404.','`DELETE /comments/:id`: only the author of the post may do it. 204, 403 or 404.'],['A new post is missing from GET /posts until it is published'],
 {'app.js':"import express from 'express';\nimport { prisma } from './db.js';\nimport { login, needToken } from './auth.js';\n\nconst app = express();\napp.use(express.json());\n\napp.post('/login', login);\n// needToken sets req.userId, or answers with 401.\n\napp.listen(3000);\n",'schema.prisma':'model User {\n  id    Int    @id @default(autoincrement())\n  name  String @unique\n  hash  String\n  posts Post[]\n}\n\nmodel Post {\n  id        Int       @id @default(autoincrement())\n  title     String\n  text      String    @default("")\n  published Boolean   @default(false)\n  author    User      @relation(fields: [authorId], references: [id])\n  authorId  Int\n  comments  Comment[]\n}\n\nmodel Comment {\n  id     Int    @id @default(autoincrement())\n  name   String\n  text   String\n  post   Post   @relation(fields: [postId], references: [id], onDelete: Cascade)\n  postId Int\n}\n','auth.js':"// Given: logging in with a token.\nimport jwt from 'jsonwebtoken';\nimport bcrypt from 'bcryptjs';\nimport { prisma } from './db.js';\n\nexport async function login(req, res) {\n  const { name, password } = req.body ?? {};\n  const user = await prisma.user.findUnique({ where: { name: name ?? '' } });\n  if (!user || !(await bcrypt.compare(password ?? '', user.hash))) {\n    return res.status(401).json({ error: 'Wrong name or password' });\n  }\n  res.json({ token: jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '15m' }) });\n}\n\nexport function needToken(req, res, next) {\n  try {\n    const token = req.headers.authorization.replace('Bearer ', '');\n    req.userId = Number(jwt.verify(token, process.env.JWT_SECRET).sub);\n  } catch {\n    return res.status(401).json({ error: 'Please log in' });\n  }\n  next();\n}\n",'db.js':"// Given: the database, with two authors and two posts.\nimport { PrismaClient } from '@prisma/client';\nimport bcrypt from 'bcryptjs';\n\nexport const prisma = new PrismaClient();\n\nconst hash = await bcrypt.hash('green tea', 10);\nawait prisma.user.create({ data: { name: 'mia', hash } });\nawait prisma.user.create({ data: { name: 'aki', hash } });\nawait prisma.post.create({ data: { title: 'Tea', text: 'Hot', published: true, authorId: 1 } });\nawait prisma.post.create({ data: { title: 'A draft', text: 'Not yet', authorId: 1 } });\n"},'Start with a helper that finds a published post: findFirst({ where: { id, published: true } }). For changes: first 404, then 403, then the update. In data, undefined fields stay as they are.',
 [on('The public list','Opened /posts',"(await s.get('/posts')).json()",[{id:1,title:'Tea',author:{name:'mia'},_count:{comments:0}}],'The draft and the hash must not be in it. Use select.'),on('One post','Opened post 1, draft 2 and post 99',"const a=await s.get('/posts/1'), b=await s.get('/posts/2'), c=await s.get('/posts/99');\n[a.json().text, a.json().comments?.length, b.status, c.status].join(' ')",'Hot 0 404 404'),on('Comments','Sent two comments, an empty one, and one for the draft',"const a=await s.send('POST /posts/1/comments', { name: 'Ken', text: 'First' }); await s.send('POST /posts/1/comments', { name: 'Yui', text: 'Second' });\nconst b=await s.send('POST /posts/1/comments', { name: 'Ken', text: '' }), c=await s.send('POST /posts/2/comments', { name: 'Ken', text: 'Hi' });\n[a.status, b.status, c.status, (await s.get('/posts/1')).json().comments.map(x => x.text)].join(' ')",'201 400 404 First,Second'),on('A new draft','Wrote a post as aki, with authorId 1 in the body',log("aki','green tea")+"const r=await s.send('POST /posts', { title: 'Rice', text: 'Good', authorId: 1, published: true }, { token });\nconst none=await s.send('POST /posts', { title: 'x' }), empty=await s.send('POST /posts', {}, { token });\n[r.status, r.json().authorId, r.json().published, none.status, empty.status].join(' ')",'201 2 false 401 400'),on('Publishing','Published draft 2 as mia',log("mia','green tea")+"const r=await s.send('PATCH /posts/2', { published: true }, { token });\nr.status + ' ' + (await s.get('/posts')).json().map(p => p.title).join(', ')",'200 A draft, Tea'),on('Someone else’s post','Aki changed post 1, then post 99',log("aki','green tea")+"const a=await s.send('PATCH /posts/1', { title: 'Coffee' }, { token }), b=await s.send('PATCH /posts/99', { title: 'x' }, { token }), c=await s.send('PATCH /posts/1', { title: 'x' });\n[a.status, b.status, c.status, (await s.get('/posts/1')).json().title].join(' ')",'403 404 401 Tea'),on('The author can’t be changed','Mia sent authorId 2 for post 1',log("mia','green tea")+"await s.send('PATCH /posts/1', { title: 'Tea 2', authorId: 2 }, { token });\nconst [p]=(await s.get('/posts')).json();\np.title + ' by ' + p.author.name",'Tea 2 by mia'),on('Deleting comments','Aki tried it, then mia, then mia again',"await s.send('POST /posts/1/comments', { name: 'Ken', text: 'Spam' });\nconst go=async name => { const { token }=(await s.send('POST /login', { name, password: 'green tea' })).json(); return (await s.send('DELETE /comments/1', undefined, { token })).status; };\n[await go('aki'), await go('mia'), await go('mia')].join(' ')",'403 204 404')],
 {'app.js':`import express from 'express';
import { prisma } from './db.js';
import { login, needToken } from './auth.js';

const app = express();
app.use(express.json());

app.post('/login', login);

// Text such as "abc" becomes 0, which no post has.
const idOf = req => Number(req.params.id) || 0;

app.get('/posts', async (req, res) => {
  res.json(await prisma.post.findMany({
    where: { published: true },
    orderBy: { id: 'desc' },
    select: {
      id: true,
      title: true,
      author: { select: { name: true } },
      _count: { select: { comments: true } },
    },
  }));
});

app.get('/posts/:id', async (req, res) => {
  const post = await prisma.post.findFirst({
    where: { id: idOf(req), published: true },
    select: { id: true, title: true, text: true, comments: { orderBy: { id: 'asc' } } },
  });
  if (!post) return res.status(404).json({ error: 'No such post' });
  res.json(post);
});

app.post('/posts/:id/comments', async (req, res) => {
  const { name, text } = req.body ?? {};
  if (!name || !text) return res.status(400).json({ error: 'name and text are required' });
  const post = await prisma.post.findFirst({ where: { id: idOf(req), published: true } });
  if (!post) return res.status(404).json({ error: 'No such post' });
  res.status(201).json(await prisma.comment.create({ data: { name, text, postId: post.id } }));
});

app.post('/posts', needToken, async (req, res) => {
  const { title, text } = req.body ?? {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  res.status(201).json(await prisma.post.create({ data: { title, text, authorId: req.userId } }));
});

app.patch('/posts/:id', needToken, async (req, res) => {
  const post = await prisma.post.findUnique({ where: { id: idOf(req) } });
  if (!post) return res.status(404).json({ error: 'No such post' });
  if (post.authorId !== req.userId) return res.status(403).json({ error: 'Not your post' });
  const { title, text, published } = req.body ?? {};
  res.json(await prisma.post.update({ where: { id: post.id }, data: { title, text, published } }));
});

app.delete('/comments/:id', needToken, async (req, res) => {
  const comment = await prisma.comment.findUnique({
    where: { id: idOf(req) },
    include: { post: true },
  });
  if (!comment) return res.status(404).json({ error: 'No such comment' });
  if (comment.post.authorId !== req.userId) return res.status(403).json({ error: 'Not your post' });
  await prisma.comment.delete({ where: { id: comment.id } });
  res.status(204).end();
});

app.listen(3000);
`},{fixed:['auth.js','db.js','schema.prisma'],env:{JWT_SECRET:'only-for-practice'},home:['Build the API with a real database, in a repository of its own.','Build a small public blog with React that only reads posts and sends comments.','Build a second front end for authors: logging in, writing, publishing.','Allow exactly these two origins with CORS.','Write down the routes in the README, with one example for each.']}),
 'How would you design the API for a blog?','I start with the things: posts, comments and users. Each has clear addresses, and comments are nested under their post. Reading published posts is public. Writing needs a login, and changing needs to be the author. The author always comes from the token, never from the body. Drafts give 404 to others. Lists come in pages and without long texts. And I agree on one form for all errors.'),
lesson('Testing Routes and Controllers','Software','Click through your app once, and let a test do it the next hundred times.',
 [['supertest','sends requests to your app in a test, without a real port'],['integration test','checks several parts together, such as route, controller and database'],['unit test','checks one small part alone'],['`done`','the older way to say that an asynchronous test has finished'],['regression','something that used to work breaks again']],
 [['supertest','https://github.com/forwardemail/supertest'],['Vitest’s guide','https://vitest.dev/guide/']],[
 q('Export the app without `listen`, and start it in a file of its own.','Why?',['Tests can use the app without opening a port','Express starts twice as fast','Then the app needs no routes'],0,'`app.js` builds the app, and `server.js` calls `listen`. With a function `createApp()`, each test even gets a fresh one.'),
 sv('`request(app)` sends the request, and `.expect` compares. You have to wait for it: with `await`, `return`, or the older `done`.',"import express from 'express';\nimport request from 'supertest';\n\nconst app = express();\napp.get('/', (req, res) => res.send('Tea'));\n\ntry {\n  await request(app).get('/').expect(200).expect('Coffee');\n  console.log('passed');\n} catch (error) {\n  console.log('failed');\n}",'What does this print?',['passed','failed','nothing'],1,'The status is right, but the text isn’t. One wrong `expect` is enough.',"const s=begin();\n(await s.record(()=>s.start())).join('\\n')"),
 q('This test is always green, even if the answer is 500.','What is missing?',['`await` before `request`','A second `expect`','A longer name'],0,'The test ends before the answer arrives. Make every new test fail once on purpose, and you will notice such mistakes.',"test('gives the teas', () => {\n  request(app).get('/teas').expect(200);\n});"),
 q('Test what callers can see: status, body, headers. Not how the function works inside.','You rebuild a controller, and its behavior stays the same. What should happen to the tests?',['They should all fail','They have to be rewritten','They should still pass'],2,'That is exactly when they help you the most.')],
 server('Write the tests for a tea API.',['Work in `app.test.js`. Leave `app.js` as it is: it works.','Test that `GET /teas` gives 200, and a list with both teas.','Test that `GET /teas/1` gives Sencha, and that `GET /teas/99` gives 404.','Test that `POST /teas` with a name gives 201, and that the new tea is in the list afterwards.','Test that `POST /teas` without a name gives 400, and that nothing was added.','Use `createApp()` in each test, so that no test depends on another. We run your tests with the right app, and with six broken ones.'],['All tests pass with the right app','At least one fails with each broken app'],
 {'app.test.js':"import { test, expect } from 'vitest';\nimport request from 'supertest';\nimport { createApp } from './app.js';\n\ntest('GET / says hello', async () => {\n  const res = await request(createApp()).get('/');\n  expect(res.status).toBe(200);\n  expect(res.text).toBe('Hello');\n});\n",'app.js':"import express from 'express';\n\nexport function createApp() {\n  const teas = [\n    { id: 1, name: 'Sencha' },\n    { id: 2, name: 'Hojicha' },\n  ];\n  const app = express();\n  app.use(express.json());\n\n  app.get('/', (req, res) => {\n    res.send('Hello');\n  });\n\n  app.get('/teas', (req, res) => {\n    res.json(teas);\n  });\n\n  app.get('/teas/:id', (req, res) => {\n    const tea = teas.find(t => t.id === Number(req.params.id));\n    if (!tea) return res.status(404).json({ error: 'No such tea' });\n    res.json(tea);\n  });\n\n  app.post('/teas', (req, res) => {\n    const name = req.body?.name;\n    if (!name) return res.status(400).json({ error: 'name is required' });\n    const tea = { id: teas.length + 1, name };\n    teas.push(tea);\n    res.status(201).json(tea);\n  });\n\n  return app;\n}\n"},'const app = createApp(); then await request(app).post(\'/teas\').send({ name: \'Matcha\' }); and in the same test await request(app).get(\'/teas\'). The body is in res.body.',
 [by('The right app','Ran your tests with app.js as it is',"const r=await begin().runTests('app.test.js'), bad=r.filter(t => t[1]);\nr.length < 5 ? 'only ' + r.length + ' tests' : bad.length ? bad[0].join(': ') : 'all pass'",'all pass',g=>g.startsWith('only')?'Write at least five tests, with the one that is given.':''),caught('app.test.js','list','A tea is missing','GET /teas leaves out one tea'),caught('app.test.js','wrong','The wrong tea','GET /teas/1 gives another tea'),caught('app.test.js','none','No 404','an unknown tea gives 200'),caught('app.test.js','save','A new tea is forgotten','POST /teas answers with 201, but saves nothing'),caught('app.test.js','status','The wrong status','a missing name gives 200 instead of 400'),caught('app.test.js','early','Saved in spite of the error','a missing name gives 400, but an empty tea is added')],
 {'app.test.js':`import { test, expect } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';

test('GET / says hello', async () => {
  const res = await request(createApp()).get('/');
  expect(res.status).toBe(200);
  expect(res.text).toBe('Hello');
});

test('GET /teas gives all teas', async () => {
  const res = await request(createApp()).get('/teas');
  expect(res.status).toBe(200);
  expect(res.body.map(tea => tea.name)).toEqual(['Sencha', 'Hojicha']);
});

test('GET /teas/:id gives one tea', async () => {
  const res = await request(createApp()).get('/teas/1');
  expect(res.status).toBe(200);
  expect(res.body.name).toBe('Sencha');
});

test('GET /teas/:id gives 404 for an unknown tea', async () => {
  await request(createApp()).get('/teas/99').expect(404);
});

test('POST /teas adds a tea', async () => {
  const app = createApp();
  const res = await request(app).post('/teas').send({ name: 'Matcha' });
  expect(res.status).toBe(201);

  const list = await request(app).get('/teas');
  expect(list.body).toContainEqual({ id: 3, name: 'Matcha' });
});

test('POST /teas refuses a tea without a name', async () => {
  const app = createApp();
  await request(app).post('/teas').send({}).expect(400);

  const list = await request(app).get('/teas');
  expect(list.body).toHaveLength(2);
});
`},{fixed:['app.js'],changes:{list:['app.js','res.json(teas);','res.json(teas.slice(1));'],wrong:['app.js','t.id === Number(req.params.id)','t.id === Number(req.params.id) + 1 || t.id === Number(req.params.id) - 1'],none:['app.js',"res.status(404).json({ error: 'No such tea' })",'res.json({})'],save:['app.js','teas.push(tea);',''],status:['app.js','res.status(400).json','res.json'],early:['app.js','if (!name) return','if (!name) teas.push({ id: 0 });\n    if (!name) return']}}),
 'How do you test an Express application?','I export the app without starting it, and send requests to it with supertest. I check the status, the body, and what has changed afterwards. For each route, I test the normal case, wrong input, a missing thing, and missing rights. Complicated logic is in small functions with unit tests of their own. When I find a bug, I first write a test that shows it, and then fix it.'),
lesson('Testing Database Operations','Data','Tests with a database are only useful if each one starts from the same data. Learn to keep them apart.',
 [['test database','a separate database only for tests'],['`beforeEach`','runs before each test, for example to reset the data'],['fixture','the known data that a test starts with'],['mock','a stand-in for a real part, such as the database'],['flaky test','sometimes passes and sometimes fails, without any change']],
 [['setup and teardown, from Vitest','https://vitest.dev/guide/learn/setup-teardown'],['`TRUNCATE`, in the PostgreSQL documentation','https://www.postgresql.org/docs/current/sql-truncate.html']],[
 q('Tests delete data. So they need a database of their own, with an address of its own in the environment.','What would you check before the reset runs?',['That the tests ran before','That the address belongs to the test database','That the tables are large enough'],1,'A simple guard: stop unless `NODE_ENV` is `test`. People have really emptied production databases like this.'),
 q('One test adds a user. The next one expects an empty list.','They pass alone, but fail together. What is the best remedy?',['Reset the data in `beforeEach`','Always run them in the same order','Delete one of the tests'],0,'Then any test can run alone, and in any order.'),
 q('With a mock in place of the database, a test is fast, but it checks only your code.','Which mistake would a mock never show?',['A wrong `if` in your function','A missing `return`','A wrong column name in the SQL'],2,'For SQL, use a real database, the same kind as in production. It often runs in Docker for the tests.'),
 q('Tests should also cover what the database refuses.','How do you test that a second equal email is refused?',['`expect(await addUser(email)).toBe(false)`','`await expect(addUser(email)).rejects.toThrow()`','`expect(addUser(email)).toBeNull()`'],1,'`rejects` waits for the promise to fail. Don’t forget the `await` in front.')],
 server('Write tests for a small bank’s data layer.',['Work in `queries.test.js`. `queries.js` works, so leave it as it is.','In `beforeEach`, empty the table with `TRUNCATE accounts RESTART IDENTITY`, and add Mia with 100 coins and Aki with 50.','Test that `balance(id)` gives the coins.','Test that `transfer(1, 2, 30)` leaves 70 and 80.','Test that `transfer(1, 2, 500)` is rejected, and that both still have their coins.','Test that `richest()` gives the account with the most coins.','Your tests must pass whatever is in the table before.'],['All tests pass with the right queries, also with old data in the table','Each of the four broken versions is noticed'],
 {'queries.test.js':"import { test, expect, beforeEach } from 'vitest';\nimport { pool } from './pool.js';\nimport { balance, transfer, richest } from './queries.js';\n\nbeforeEach(async () => {\n});\n\ntest('balance gives the coins', async () => {\n});\n",'queries.js':"import { pool } from './pool.js';\n\nexport async function balance(id) {\n  const { rows } = await pool.query('SELECT coins FROM accounts WHERE id = $1', [id]);\n  return rows[0]?.coins;\n}\n\nexport async function richest() {\n  const { rows } = await pool.query('SELECT * FROM accounts ORDER BY coins DESC LIMIT 1');\n  return rows[0];\n}\n\nexport async function transfer(from, to, amount) {\n  const client = await pool.connect();\n  try {\n    await client.query('BEGIN');\n    await client.query('UPDATE accounts SET coins = coins + $1 WHERE id = $2', [amount, to]);\n    await client.query('UPDATE accounts SET coins = coins - $1 WHERE id = $2', [amount, from]);\n    await client.query('COMMIT');\n  } catch (error) {\n    await client.query('ROLLBACK');\n    throw error;\n  } finally {\n    client.release();\n  }\n}\n",'pool.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool({\n  connectionString: process.env.TEST_DATABASE_URL,\n});\n",'setup.sql':"CREATE TABLE accounts (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  name VARCHAR(50) NOT NULL,\n  coins INTEGER NOT NULL CHECK (coins >= 0)\n);\n"},'pool.query works in beforeEach as well. RESTART IDENTITY starts the ids at 1 again, so Mia is 1 and Aki is 2.',
 [by('The right queries','Ran your tests with an empty table',"const r=await begin().runTests('queries.test.js'), bad=r.filter(t => t[1]);\nr.length < 4 ? 'only ' + r.length + ' tests' : bad.length ? bad[0].join(': ') : 'all pass'",'all pass',g=>g.startsWith('only')?'Write at least four tests.':''),by('With old data','Ran them with three old accounts in the table',"const r=await begin({ db: files['setup.sql'] + \"INSERT INTO accounts (name, coins) VALUES ('Old', 999), ('Older', 5), ('Oldest', 0);\" }).runTests('queries.test.js'), bad=r.filter(t => t[1]);\nr.length < 4 ? 'only ' + r.length + ' tests' : bad.length ? bad[0].join(': ') : 'all pass'",'all pass','Does beforeEach empty the table, and start the ids at 1 again?'),caught('queries.test.js','back','Half a transfer','after an error, the first half of the transfer stays'),caught('queries.test.js','swap','The wrong direction','the coins go from Aki to Mia'),caught('queries.test.js','quiet','A hidden error','transfer fails without telling anyone'),caught('queries.test.js','poor','The poorest instead of the richest','richest sorts the wrong way round')],
 {'queries.test.js':`import { test, expect, beforeEach } from 'vitest';
import { pool } from './pool.js';
import { balance, transfer, richest } from './queries.js';

beforeEach(async () => {
  await pool.query('TRUNCATE accounts RESTART IDENTITY');
  await pool.query("INSERT INTO accounts (name, coins) VALUES ('Mia', 100), ('Aki', 50)");
});

test('balance gives the coins', async () => {
  expect(await balance(1)).toBe(100);
});

test('transfer moves coins', async () => {
  await transfer(1, 2, 30);
  expect(await balance(1)).toBe(70);
  expect(await balance(2)).toBe(80);
});

test('a transfer without enough coins changes nothing', async () => {
  await expect(transfer(1, 2, 500)).rejects.toThrow();
  expect(await balance(1)).toBe(100);
  expect(await balance(2)).toBe(50);
});

test('richest gives the account with the most coins', async () => {
  expect((await richest()).name).toBe('Mia');
});
`},{fixed:['queries.js','pool.js','setup.sql'],dbFile:'setup.sql',env:{NODE_ENV:'test'},changes:{back:['queries.js',"await client.query('ROLLBACK');","await client.query('COMMIT');"],swap:['queries.js','[amount, to]);\n    await client.query(\'UPDATE accounts SET coins = coins - $1 WHERE id = $2\', [amount, from])','[amount, from]);\n    await client.query(\'UPDATE accounts SET coins = coins - $1 WHERE id = $2\', [amount, to])'],quiet:['queries.js','throw error;',''],poor:['queries.js','coins DESC','coins']}}),
 'Would you mock the database in tests?','It depends on what I test. For logic that doesn’t need a database, I use plain functions, and need no mock. For the data layer, I use a real test database, because a mock wouldn’t notice wrong SQL or a missing constraint. Each test starts with known data, reset before it or rolled back in a transaction. I mock things I don’t control, such as a payment service or sending emails.'),
lesson('Project: Messaging App','Software','A full-stack app with private data. In interviews, “design a chat” is a favorite question, and you will have built one.',
 [['conversation','all messages between the same people'],['unread','received, but not yet opened'],['polling','asking the server again and again whether there is something new'],['WebSocket','a connection that stays open, so both sides can send at any time'],['optimistic update','showing the result before the server has confirmed it']],
 [['WebSockets, on MDN',mdn+'Web/API/WebSockets_API'],['relations, from Prisma',pr+'orm/prisma-schema/data-model/relations']],[
 q('A message has two users: one who sent it, and one who receives it.','How do you find the whole conversation between Mia (1) and Aki (2)?',['`senderId = 1 AND receiverId = 2`','`senderId = 1 OR receiverId = 2`','From 1 to 2, or from 2 to 1'],2,'The first one misses Aki’s answers. The second one also finds messages with other people.'),
 q('Everyone may read only their own messages.','Mia opens `/messages/7`, the conversation with user 7. How do you make sure it is Mia’s own?',['One of the two users is always `req.user`','The address has to be hard to guess','The page shows only names'],0,'If the query always contains the logged-in user, a foreign conversation can’t be asked for at all.'),
 q('New messages should appear by themselves.','What is a good first version?',['WebSockets on ten servers','Polling every few seconds','Reloading the page by hand'],1,'It works with normal requests, and is quickly built. If it isn’t fast enough, or causes too many requests, change to WebSockets.'),
 q('With several servers, Mia’s WebSocket may be on server A, and Aki’s on server B.','How does a message get from Mia to Aki?',['Server A guesses the address of Aki’s phone','Mia connects to all servers','The servers pass it on through a shared channel, such as Redis'],2,'It is saved in the database first, so that Aki finds it even without a connection.')],
 server('Write the API of a messenger. The login is given.',['`POST /messages/:userId` with `text`: send a message to this user. 201 and the message. 400 if the text is empty or over 500 characters, or if it is yourself. 404 if there is no such user.','`GET /messages/:userId`: the whole conversation between you and this user, the lowest id first. It also sets `read` to true for what this user sent you.','`GET /conversations`: one entry for each person you have written with: `{ user: { id, name }, last, unread }`. `last` is the text of the newest message, and `unread` is how many of theirs you haven’t opened. The newest conversation comes first.','Nobody can read messages between two other people.'],['Aki sends “Hi”: Mia’s /conversations shows it with unread 1','Mia opens it: unread is 0'],
 {'app.js':"import express from 'express';\nimport { prisma } from './db.js';\nimport { auth } from './auth.js';\n\nconst app = express();\napp.use(express.json());\napp.use(auth); // from here on, req.user is set\n\napp.listen(3000);\n",'schema.prisma':'model User {\n  id       Int       @id @default(autoincrement())\n  name     String    @unique\n  messages Message[]\n}\n\nmodel Message {\n  id         Int     @id @default(autoincrement())\n  text       String\n  read       Boolean @default(false)\n  sender     User    @relation(fields: [senderId], references: [id])\n  senderId   Int\n  receiverId Int\n}\n','auth.js':loginFile,'db.js':"// Given: the database, with three users: mia (1), aki (2) and ken (3).\nimport { PrismaClient } from '@prisma/client';\n\nexport const prisma = new PrismaClient();\n\nfor (const name of ['mia', 'aki', 'ken']) {\n  await prisma.user.create({ data: { name } });\n}\n"},'OR: [{ senderId: me, receiverId: other }, { senderId: other, receiverId: me }] finds both directions. For the list, load your messages with the newest first, and go through them with a Map: the first one for each person is the last message.',
 [['Sending','Mia wrote to Aki',"const r=await mia.send('POST /messages/2', { text: 'Hi Aki' }), m=r.json();\n[r.status, m.text, m.senderId, m.receiverId, m.read].join(' ')",'201 Hi Aki 1 2 false'],['What isn’t allowed','Sent an empty text, 501 characters, a message from Mia to Mia, and one to user 99',"const a=await mia.send('POST /messages/2', { text: '' }), b=await mia.send('POST /messages/2', { text: 'x'.repeat(501) }), c=await mia.send('POST /messages/1', { text: 'me' }), d=await mia.send('POST /messages/99', { text: 'hello' });\n[a, b, c, d].map(r => r.status).join(' ')",'400 400 400 404'],['The conversation','Mia and Aki wrote to each other, and Ken wrote to Aki',"await mia.send('POST /messages/2', { text: 'one' }); await aki.send('POST /messages/1', { text: 'two' }); await ken.send('POST /messages/2', { text: 'secret' }); await mia.send('POST /messages/2', { text: 'three' });\n[(await mia.get('/messages/2')).json(), (await aki.get('/messages/1')).json()].map(l => l.map(m => m.text).join('-')).join(' ')",'one-two-three one-two-three'],['Private','Ken opened both conversations',"await mia.send('POST /messages/2', { text: 'private' });\n[(await ken.get('/messages/1')).json().length, (await ken.get('/messages/2')).json().length].join(' ')",'0 0'],['The list','Aki wrote to Mia twice, then Mia wrote to Ken',"await aki.send('POST /messages/1', { text: 'a' }); await aki.send('POST /messages/1', { text: 'b' }); await mia.send('POST /messages/3', { text: 'c' });\n(await mia.get('/conversations')).json().map(c => [c.user.name, c.last, c.unread].join(' ')).join(', ')",'ken c 0, aki b 2'],['Reading','Aki wrote twice, and Mia opened it',"await aki.send('POST /messages/1', { text: 'a' }); await aki.send('POST /messages/1', { text: 'b' }); await ken.send('POST /messages/1', { text: 'c' });\nawait mia.get('/messages/2');\n(await mia.get('/conversations')).json().map(c => c.user.name + ' ' + c.unread).join(', ')",'ken 1, aki 0'],['Your own opening doesn’t count','Mia wrote to Aki, and opened the conversation again',"await mia.send('POST /messages/2', { text: 'a' }); await mia.get('/messages/2');\n(await aki.get('/conversations')).json()[0].unread",1],['Without a login','Opened /conversations as a guest',"(await s.visitor().get('/conversations')).status",401]].map(([name,did,run,want])=>on(name,did,"const [mia, aki, ken]=[s.visitor(), s.visitor(), s.visitor()]; await mia.send('POST /login', { name: 'mia' }); await aki.send('POST /login', { name: 'aki' }); await ken.send('POST /login', { name: 'ken' });\n"+run,want)),
 {'app.js':`import express from 'express';
import { prisma } from './db.js';
import { auth } from './auth.js';

const app = express();
app.use(express.json());
app.use(auth); // from here on, req.user is set

app.post('/messages/:userId', async (req, res) => {
  const text = req.body?.text;
  const receiverId = Number(req.params.userId) || 0;
  if (!text || text.length > 500) return res.status(400).json({ error: 'Write 1 to 500 characters' });
  if (receiverId === req.user.id) return res.status(400).json({ error: 'Write to someone else' });
  const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
  if (!receiver) return res.status(404).json({ error: 'No such user' });
  const message = await prisma.message.create({
    data: { text, senderId: req.user.id, receiverId },
  });
  res.status(201).json(message);
});

app.get('/messages/:userId', async (req, res) => {
  const me = req.user.id;
  const other = Number(req.params.userId) || 0;
  await prisma.message.updateMany({
    where: { senderId: other, receiverId: me, read: false },
    data: { read: true },
  });
  res.json(await prisma.message.findMany({
    where: {
      OR: [
        { senderId: me, receiverId: other },
        { senderId: other, receiverId: me },
      ],
    },
    orderBy: { id: 'asc' },
  }));
});

app.get('/conversations', async (req, res) => {
  const me = req.user.id;
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: me }, { receiverId: me }] },
    orderBy: { id: 'desc' },
  });

  const people = new Map();
  for (const message of messages) {
    const other = message.senderId === me ? message.receiverId : message.senderId;
    if (!people.has(other)) people.set(other, { last: message.text, unread: 0 });
    if (message.receiverId === me && !message.read) people.get(other).unread++;
  }

  const users = await prisma.user.findMany({
    where: { id: { in: [...people.keys()] } },
    select: { id: true, name: true },
  });
  res.json([...people].map(([id, info]) => ({
    user: users.find(user => user.id === id),
    ...info,
  })));
});

app.listen(3000);
`},{fixed:['auth.js','db.js','schema.prisma'],home:['Build the real app: this API with PostgreSQL, and a front end in React.','Add a real login, profiles, and a list of users to write to.','Begin with polling. Change to WebSockets when everything else works.','Write tests for the rules: who can read what.','The course’s final project is now a small social network, with posts, likes, comments and following. This is a good base for it.','Put it online, and link it in your resume.']}),
 'How would you design a chat application?','First I ask about the size: groups, files, how many users. Messages are in a table with sender, conversation, text and time, with an index on conversation and time, and load in pages. New messages go through a WebSocket, but are saved first. With several servers, they tell each other through something like Redis. People who are offline get a push message, and load the rest later. Each message has an id from the client, so that a repeated one isn’t saved twice.'),
lesson('Deployment','Software','Put your app online, and keep it running. Most trouble comes from differences between your computer and the server.',
 [['deployment','bringing a new version to the server'],['PaaS','a service that runs your code without you managing a server, such as Render or Railway'],['build step','what happens before the start, such as installing packages'],['health check','an address that says whether the app is well'],['reverse proxy','a server in front of yours that handles HTTPS']],
 [['production advice, from Express',ex+'advanced/best-practice-security.html'],['deploying a Node app, from Render','https://render.com/docs/deploy-node-express-app'],['Node on Railway','https://docs.railway.com/guides/express']],[
 q('The hosting service chooses the port, and puts it into `process.env.PORT`.','Your app always listens on 3000. What do you see after the deployment?',['It works, because 3000 is the standard','The service can’t reach your app, and gives up','Your database is missing'],1,'“No open ports detected” or an error 502 are typical signs.'),
 q('`npm ci` installs exactly the versions from `package-lock.json`.','It works on your computer, but the server says “Cannot find package ‘cors’”. What is the likely reason?',['`cors` isn’t in `package.json`','The server has no internet','Express is too old'],0,'You installed it, but didn’t save or push the change. The logs of the service are the first place to look.'),
 q('Change the database before the new code needs it, and in a way that the old code still works.','You want to rename a column without an interruption. What do you do first?',['Rename it, and quickly deploy the new code','Stop the site for a day','Add the new column, and fill both for a while'],2,'Remove the old column when nobody uses it any more. This is called expand and contract.'),
 q('Behind the service’s proxy, your app gets normal HTTP, although the visitor uses HTTPS.','You set `secure: true` for the cookie, and nobody can log in any more. What is missing?',["`app.set('trust proxy', 1)`",'A longer secret','A second database'],0,'Then Express believes the proxy’s header that says the visitor used HTTPS.')],
 server('Get an app ready for production.',['`package.json`: add the script `start` with `node app.js`, and add `express-session` and `pg` to the dependencies. It uses them, but they are missing.','`app.js`: listen on `process.env.PORT`, or on 3000 if it is missing.','If `SESSION_SECRET` is missing, stop at the start with the error `SESSION_SECRET is missing`.','If `NODE_ENV` is `production`, trust the first proxy, and make the session cookie `secure`. On your own computer, it isn’t.','`GET /health`: ask the database `SELECT 1`. If it answers, 200 and `{ ok: true }`, otherwise 503 and `{ ok: false }`.','Errors: log them, and answer with 500 and `Something went wrong`, without any details.'],['With PORT=8080, it listens on 8080','If the database is down, /health gives 503'],
 {'app.js':"import express from 'express';\nimport session from 'express-session';\nimport { pool } from './db.js';\n\nconst app = express();\n\napp.use(session({\n  secret: 'keyboard cat',\n  resave: false,\n  saveUninitialized: false,\n  cookie: { httpOnly: true, sameSite: 'lax' },\n}));\n\napp.get('/', (req, res) => {\n  req.session.visits = (req.session.visits ?? 0) + 1;\n  res.send('Visit ' + req.session.visits);\n});\n\napp.get('/teas', async (req, res) => {\n  const { rows } = await pool.query('SELECT name FROM teas');\n  res.json(rows);\n});\n\napp.listen(3000);\n",'package.json':'{\n  "name": "tea-shop",\n  "type": "module",\n  "scripts": {\n    "dev": "node --watch app.js"\n  },\n  "dependencies": {\n    "express": "^5.1.0"\n  }\n}\n','db.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool({ connectionString: process.env.DATABASE_URL });\n",'setup.sql':"CREATE TABLE teas (name TEXT NOT NULL);\nINSERT INTO teas VALUES ('Sencha');\n"},'const production = process.env.NODE_ENV === \'production\'; then secure: production. Versions such as "^1.18.0" for express-session and "^8.16.0" for pg are fine.',
 [by('package.json','Read the start script and the dependencies',"let p; try { p=JSON.parse(files['package.json']); } catch { p=null; }\np ? [p.scripts?.start, ...['express', 'express-session', 'pg'].filter(n => !p.dependencies?.[n]).map(n => n + ' is missing')].join(', ') : 'it isn’t valid JSON'",'node app.js'),by('The port','Started it with PORT=8080, and without PORT',"const a=await start({env:{SESSION_SECRET:'x', PORT:'8080'}}), b=await start({env:{SESSION_SECRET:'x'}});\n[a.servers.at(-1).port, b.servers.at(-1).port].map(Number).join(' ')",'8080 3000'),by('A missing secret','Started it without SESSION_SECRET',"let said='it started anyway'; try { await start({env:{}}); } catch (e) { said=e.message; }\nsaid",'SESSION_SECRET is missing'),by('The cookie','Read the cookie in production, and on your computer',"const cookie=async env => /; ?secure/i.test([(await (await start({env:{SESSION_SECRET:'x', ...env}})).get('/', { headers: { 'x-forwarded-proto': 'https' } })).headers['set-cookie'] || 'none'].flat().join()) ? 'secure' : 'not secure';\n[await cookie({NODE_ENV:'production'}), await cookie({})].join(', ')",'secure, not secure'),by('Trusting the proxy','Looked at the setting in production',"files['app.js'].match(/set\\(\\s*['\"]trust proxy['\"]\\s*,\\s*(\\w+)/)?.[1] || 'not set'",'1'),on('Healthy','Opened /health',"const r=await s.get('/health');\nr.status + ' ' + r.text",'200 {"ok":true}'),by('The database is down','Opened /health and /teas while the database didn’t answer',"const s=await start({change:'down'}), a=await s.get('/health'), b=await s.get('/teas');\n[a.status, a.text, b.status, b.text].join(' ')",'503 {"ok":false} 500 Something went wrong'),by('The log','Read the log for /teas while the database was down',"const s=await start({change:'down'});\n(await s.record(async () => { await s.get('/teas'); })).join().includes('connection refused') ? 'the reason is there' : 'the reason is missing'",'the reason is there')],
 {'package.json':'{\n  "name": "tea-shop",\n  "type": "module",\n  "scripts": {\n    "dev": "node --watch app.js",\n    "start": "node app.js"\n  },\n  "dependencies": {\n    "express": "^5.1.0",\n    "express-session": "^1.18.0",\n    "pg": "^8.16.0"\n  }\n}\n','app.js':`import express from 'express';
import session from 'express-session';
import { pool } from './db.js';

const { PORT, SESSION_SECRET, NODE_ENV } = process.env;
if (!SESSION_SECRET) throw new Error('SESSION_SECRET is missing');
const production = NODE_ENV === 'production';

const app = express();
if (production) app.set('trust proxy', 1);

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(503).json({ ok: false });
  }
});

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: production },
}));

app.get('/', (req, res) => {
  req.session.visits = (req.session.visits ?? 0) + 1;
  res.send('Visit ' + req.session.visits);
});

app.get('/teas', async (req, res) => {
  const { rows } = await pool.query('SELECT name FROM teas');
  res.json(rows);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong');
});

app.listen(PORT || 3000);
`},{fixed:['db.js','setup.sql'],dbFile:'setup.sql',env:{SESSION_SECRET:'only-for-practice'},changes:{down:['db.js',"export const pool = new Pool({ connectionString: process.env.DATABASE_URL });","export const pool = { query: async () => { throw new Error('connection refused at 10.0.0.7'); } };"]},home:['Choose one of your projects, and a service such as Render or Railway. Look at the prices first: free plans change often.','Connect your GitHub repository, set the environment variables, and create a database there.','Read the logs until it starts, and open it on your phone.','Change one word, push it, and watch the new version arrive.']}),
 'Your app works on your computer, but not after the deployment. What do you do?','I read the logs first: does the build fail, the start, or a request? Then I go through the usual differences: a missing environment variable, a fixed port, a package that isn’t in package.json, another Node version, capital letters in file names, or migrations that haven’t run. If users are affected, I go back to the last version first, and look for the cause afterwards. In the end, I add a check, so that it doesn’t happen again.'),
lesson('Conclusion','Software','You have seen the whole way from the browser to the database. Finish with what every team does each day: reviewing code.',
 [['code review','someone else reads your change before it is merged'],['severity','how bad a problem is, which decides the order'],['blast radius','how much is affected if it goes wrong'],['least privilege','everyone gets only the rights they need']],
 [['the most frequent security risks, from OWASP','https://owasp.org/www-project-top-ten/'],['how Google reviews code','https://google.github.io/eng-practices/review/reviewer/']],[
 q('In a review, begin with what can do harm: security, lost data, wrong results. Names and style come last.','You find an SQL injection and three unclear names. What do you write first?',['The names, because they are quick','The injection, and that it has to be fixed before merging','Everything in one sentence'],1,'Say what can happen, and suggest a solution. Mark small things as optional.'),
 q('A good comment is about the code, and not about the person.','Which one helps most?',['“You always forget this.”','“This is wrong.”','“Without a check here, anyone can read note 5. Could we add the user’s id to the query?”'],2,'It names the problem and its effect, and offers a way out.'),
 q('Nobody knows everything. In an interview, how you deal with that counts.','You are asked about a tool you have never used. What do you say?',['That you haven’t used it, what you know that is similar, and how you would learn it','That you know it well','Nothing, and wait for the next question'],0,'Then think out loud. A made-up answer is noticed with the next question.'),
 q('The best way to keep all this is to use it.','What is the best next step after this course?',['Start the same course again','Finish one project of your own, and put it online','Learn three more languages at once'],1,'One finished project that you can explain in every detail is worth more than five beginnings. Your cards and problems here go on as usual.')],
 server('Review a small notes API, and repair its five problems.',['It works, but it isn’t ready. Read `app.js` as if a colleague had written it.','Problem 1: someone can search in a way that shows notes of other people.','Problem 2: signing up sends back more than it should. Send only `id`, `name` and `token`.','Problem 3: with the right number, you can read anyone’s note. Others should get 404.','Problem 4: anyone who has read the code can make a token. Take the secret from `process.env.JWT_SECRET`.','Problem 5: when something fails, strangers learn details about the database. Send 500 and `{ error: \'Something went wrong\' }`.'],['Everything that worked still works','Mia sees only Mia’s notes'],
 {'app.js':`import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const app = express();
app.use(express.json());

app.post('/signup', async (req, res) => {
  const { name, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users (name, hash) VALUES ($1, $2) RETURNING *', [name, hash]
  );
  const token = jwt.sign({ sub: String(rows[0].id) }, 'secret');
  res.status(201).json({ ...rows[0], token });
});

app.use((req, res, next) => {
  try {
    const token = req.headers.authorization.replace('Bearer ', '');
    req.userId = Number(jwt.verify(token, 'secret').sub);
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
});

app.post('/notes', async (req, res) => {
  const { rows } = await pool.query(
    'INSERT INTO notes (text, user_id) VALUES ($1, $2) RETURNING id, text',
    [req.body.text, req.userId]
  );
  res.status(201).json(rows[0]);
});

app.get('/notes', async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, text FROM notes WHERE user_id = " + req.userId +
    " AND text LIKE '%" + (req.query.q ?? '') + "%' ORDER BY id"
  );
  res.json(rows);
});

app.get('/notes/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT id, text FROM notes WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'No such note' });
  res.json(rows[0]);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(3000);
`,'db.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool();\n",'setup.sql':"CREATE TABLE users (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  name VARCHAR(50) NOT NULL UNIQUE,\n  hash TEXT NOT NULL\n);\nCREATE TABLE notes (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  text TEXT NOT NULL,\n  user_id INTEGER NOT NULL REFERENCES users (id)\n);\n"},'For the search, the % belongs in the value: \'%\' + q + \'%\'. The secret is used in two places.',
 [['What worked still works','Mia wrote two notes, and searched for “tea”',"await s.send('POST /notes', { text: 'buy tea' }, { token: mia }); await s.send('POST /notes', { text: 'sleep' }, { token: mia });\n[(await s.get('/notes', { token: mia })).json().length, (await s.get('/notes?q=tea', { token: mia })).text].join(' ')",'2 [{"id":1,"text":"buy tea"}]'],['Problem 1: the search','Aki searched for \' OR \'1\' = \'1',"await s.send('POST /notes', { text: 'Mia’s secret' }, { token: mia });\nconst r=await s.get('/notes?q=' + encodeURIComponent(\"' OR '1' = '1' OR text LIKE '\"), { token: aki });\nr.text.includes('secret') ? 'Aki can read Mia’s note' : r.status + ' ' + r.text",'200 []'],['Problem 2: signing up','Looked at what the answer contains',"Object.keys((await s.send('POST /signup', { name: 'ken', password: 'white tea' })).json()).sort().join(', ')",'id, name, token'],['Problem 3: other people’s notes','Aki and Mia opened Mia’s note 1',"await s.send('POST /notes', { text: 'secret' }, { token: mia });\n[(await s.get('/notes/1', { token: aki })).status, (await s.get('/notes/1', { token: mia })).status].join(' ')",'404 200'],['Problem 4: the secret','Made a token with the word from the code',"const { default: jwt }=await s.load('jsonwebtoken');\n(await s.get('/notes', { token: jwt.sign({ sub: '1' }, 'secret') })).status",401],['Problem 5: error messages','Signed up with a name that is taken',"const r=await s.send('POST /signup', { name: 'mia', password: 'white tea' });\nr.status + ' ' + r.text",'500 {"error":"Something went wrong"}']].map(([name,did,run,want])=>on(name,did,"const mia=(await s.send('POST /signup', { name: 'mia', password: 'green tea' })).json().token, aki=(await s.send('POST /signup', { name: 'aki', password: 'black tea' })).json().token;\n"+run,want)),
 {'app.js':`import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT_SECRET is missing');

const app = express();
app.use(express.json());

app.post('/signup', async (req, res) => {
  const { name, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users (name, hash) VALUES ($1, $2) RETURNING id, name', [name, hash]
  );
  const token = jwt.sign({ sub: String(rows[0].id) }, secret);
  res.status(201).json({ ...rows[0], token });
});

app.use((req, res, next) => {
  try {
    const token = req.headers.authorization.replace('Bearer ', '');
    req.userId = Number(jwt.verify(token, secret).sub);
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
});

app.post('/notes', async (req, res) => {
  const { rows } = await pool.query(
    'INSERT INTO notes (text, user_id) VALUES ($1, $2) RETURNING id, text',
    [req.body.text, req.userId]
  );
  res.status(201).json(rows[0]);
});

app.get('/notes', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, text FROM notes WHERE user_id = $1 AND text LIKE $2 ORDER BY id',
    [req.userId, '%' + (req.query.q ?? '') + '%']
  );
  res.json(rows);
});

app.get('/notes/:id', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, text FROM notes WHERE id = $1 AND user_id = $2',
    [req.params.id, req.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'No such note' });
  res.json(rows[0]);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);
`},{fixed:['db.js','setup.sql'],dbFile:'setup.sql',env:{JWT_SECRET:'only-for-practice'},home:['Choose the project you like best, and finish it: README, tests, a link that works.','Ask someone to review it, or review it yourself after a week.','Prepare to explain it in two minutes: the problem, one difficult decision, and what you would do differently.']}),
 'What do you look for in a code review?','First I want to understand what the change is for. Then I look for things that do harm: missing checks of rights, SQL injection, secrets, lost data, errors that nobody handles. After that, whether it is tested, and whether someone else can understand it. I explain what can happen and suggest a solution, and mark small wishes as optional. Automatic tools take care of the formatting. And I say what I liked.')
];
