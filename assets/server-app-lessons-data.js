// Express, forms and PostgreSQL, with the message board and the inventory. Written for this site.
import {q,lesson,sv,on,by,server} from './server-parts.js';
const pg='https://www.postgresql.org/docs/current/',ex='https://expressjs.com/en/',mdn='https://developer.mozilla.org/en-US/docs/',npg='https://node-postgres.com/';
const css='body { font-family: sans-serif; padding: 16px; }\na { color: #8ec5ff; }\nli { margin: 8px 0; }\ninput, textarea, button { font: inherit; padding: 4px 8px; }\n';
const users={db:"CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);INSERT INTO users VALUES (1,'Mia'),(2,'Aki'),(3,'Ken');"};
export const expressLessons=[
lesson('Introduction to Express','Software','Express is a thin layer over Node’s own server. It takes care of addresses, answers and middleware.',
 [['app','the Express application, made with `express()`'],['route','a method, an address, and the function for both'],['`res.send` and `res.json`','send text or data, and set the right type'],['`express.static`','sends the files of a folder'],['`express.json`','reads JSON from the body into `req.body`']],
 [['a first app, from Express',ex+'starter/hello-world.html'],['middleware, from Express',ex+'guide/using-middleware.html']],[
 sv('Each route has a method and an address. Express tries them from top to bottom.',"import express from 'express';\nconst app = express();\n\napp.get('/', (req, res) => res.send('Home'));\napp.get('/tea', (req, res) => res.send('Green'));\napp.get('/tea', (req, res) => res.send('Black'));\n\napp.listen(3000);",'What does /tea answer?',['Green','Black','GreenBlack'],0,'The first route that fits answers, and doesn’t call `next()`.',"(await s.get('/tea')).text"),
 sv('`app.use` adds a middleware. Without an address, it runs for every request.',"import express from 'express';\nconst app = express();\n\napp.get('/early', (req, res) => res.send('early ' + req.user));\napp.use((req, res, next) => { req.user = 'Mia'; next(); });\napp.get('/late', (req, res) => res.send('late ' + req.user));\n\napp.listen(3000);",'What does /early answer?',['early Mia','early undefined','Cannot GET /early'],1,'The middleware stands behind this route, so it hasn’t run yet.',"(await s.get('/early')).text"),
 sv('Without `express.json()`, Express doesn’t read the body.',"import express from 'express';\nconst app = express();\n\napp.post('/tea', (req, res) => {\n  res.send(typeof req.body);\n});\n\napp.listen(3000);",'You send `{ "name": "Sencha" }` as JSON. What is the answer?',['object','string','undefined'],2,'This is a very frequent mistake. Add `app.use(express.json())` before the routes.',"(await s.send('POST /tea',{name:'Sencha'})).text"),
 q('An answer is sent only once.','You see “Cannot set headers after they are sent to the client”. What is the usual reason?',['The answer was too long for one message','After `res.send`, the function went on and sent another one','The browser closed the page'],1,'Often a `return` is missing: `if (!user) return res.status(404).send(…)`.')],
 server('Build a small Express app with an API.',['Create the app, and listen on port 3000.','Add a middleware that writes the method and the address of every request with `console.log`, such as `GET /teas`.','`GET /teas` answers with the list `teas` as JSON.','`POST /teas` gets JSON with a `name`. Add it to the list, and answer with the status 201 and the new tea: `{ id, name }`. The first new id is 3.','If `name` is missing or empty, answer with the status 400 and `{ error: \'name is required\' }`.','Send the files in the folder `public`, so that `/` shows `index.html`.'],['GET /teas gives two teas','POST /teas with { name: \'Matcha\' } gives { id: 3, name: \'Matcha\' }'],
 {'app.js':"import express from 'express';\n\nconst teas = [\n  { id: 1, name: 'Sencha' },\n  { id: 2, name: 'Hojicha' },\n];\n",'public/index.html':'<h1>Tea API</h1>\n<p>Try <a href="/teas">/teas</a>.</p>\n'},'You need express.json(), express.static(\'public\'), one app.use of your own, and two routes. If the body is empty, req.body can be undefined: req.body?.name helps.',
 [on('The list','Sent GET /teas',"(await s.get('/teas')).json().map(t => t.name).join(', ')",'Sencha, Hojicha'),on('A new tea','Sent POST /teas with the name Matcha',"const r=await s.send('POST /teas', { name: 'Matcha' });\nr.status + ' ' + r.text",'201 {"id":3,"name":"Matcha"}'),on('It is saved','Sent a new tea, then GET /teas',"await s.send('POST /teas', { name: 'Matcha' });\n(await s.get('/teas')).json().length",3),on('Without a name','Sent POST /teas with {}, and without any body',"const a=await s.send('POST /teas', {}), b=await s.send('POST /teas');\n[a.status, a.text, b.status].join(' ')",'400 {"error":"name is required"} 400'),on('The log','Watched what is printed for GET /teas and GET /cats',"(await s.record(async () => { await s.get('/teas'); await s.get('/cats'); })).join(', ') || 'nothing was printed'",'GET /teas, GET /cats','The middleware has to stand before the routes.'),on('The page','Opened /',"const r=await s.get('/');\nr.type + (r.text.includes('Tea API') ? ' with the page' : ' without the page')",'text/html with the page')],
 {'app.js':`import express from 'express';

const teas = [
  { id: 1, name: 'Sencha' },
  { id: 2, name: 'Hojicha' },
];

const app = express();

app.use((req, res, next) => {
  console.log(req.method + ' ' + req.url);
  next();
});
app.use(express.static('public'));
app.use(express.json());

app.get('/teas', (req, res) => {
  res.json(teas);
});

app.post('/teas', (req, res) => {
  const name = req.body?.name;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const tea = { id: teas.length + 1, name };
  teas.push(tea);
  res.status(201).json(tea);
});

app.listen(3000);
`},{preview:'/'}),
 'What does Express add to Node’s http module?','Routing by method and address, middleware that runs in order, and handy methods for answers, such as res.json and res.status. It also comes with middleware for JSON, forms and files. Underneath, it is still a node:http server. The rest, such as sessions or checks, I add as packages.'),
lesson('Routes','Software','How addresses are built, and how you split them into files before app.js gets too long.',
 [['route parameter','a part of the address that changes: `/teas/:id`'],['query','what follows the `?`, for filters and pages'],['Router','a small group of routes in a file of its own'],['wildcard','stands for any address, such as `/*splat`'],['`req.params`','the values of the route parameters, always as text']],
 [['routing, from Express',ex+'guide/routing.html']],[
 sv('`:id` stands for any text up to the next slash. You find it in `req.params`.',"import express from 'express';\nconst app = express();\n\napp.get('/teas/:id', (req, res) => {\n  res.send(typeof req.params.id);\n});\n\napp.listen(3000);",'What does /teas/7 answer?',['number','string','undefined'],1,'Everything from an address is text. `teas.find(t => t.id === req.params.id)` finds nothing if the ids are numbers.',"(await s.get('/teas/7')).text"),
 sv('The order decides again if two routes fit.',"import express from 'express';\nconst app = express();\n\napp.get('/teas/:id', (req, res) => res.send('tea ' + req.params.id));\napp.get('/teas/new', (req, res) => res.send('a form'));\n\napp.listen(3000);",'What does /teas/new answer?',['tea new','a form','an error'],0,'`new` fits `:id` as well. Put the fixed address before the one with a parameter.',"(await s.get('/teas/new')).text"),
 q('Parameters say which thing you mean. The query says how you want to see it.','What is a good address for “the reviews of tea 7, newest first”?',['/reviews-of-tea?id=7&newest=yes','/teas/7/reviews/newest/first','/teas/7/reviews?sort=newest'],2,'Without the query, it is still a sensible address.'),
 sv('A Router is a small app without a server. You hang it in at an address.',"import express, { Router } from 'express';\nconst app = express();\nconst teas = Router();\n\nteas.get('/', (req, res) => res.send('all'));\nteas.get('/:id', (req, res) => res.send('one'));\n\napp.use('/teas', teas);\napp.listen(3000);",'Which addresses work?',['/teas and /teas/7','/ and /7','/teas/teas and /teas/7'],0,'Inside the router, you leave out `/teas`.',"[(await s.get('/teas')).status,(await s.get('/teas/7')).status,(await s.get('/')).status].join()==='200,200,404'?'/teas and /teas/7':'no'")],
 server('Split a bookshop’s routes into two routers.',['`routes/books.js` exports a router `books`, and `routes/authors.js` a router `authors`. Hang them in at `/books` and `/authors` in `app.js`.','`GET /books` gives all books as JSON. With `?author=2`, only those with this `authorId`.','`GET /books/latest` gives the book with the highest `year`.','`GET /books/:id` gives one book, or the status 404 with `{ error: \'No such book\' }`.','`GET /authors/:id/books` gives the books of one author.','Every other address answers with the status 404 and `{ error: \'Not found\' }`.'],['/books/latest gives Kitchen','/books/9 gives 404 and an error as JSON'],
 {'app.js':"import express from 'express';\n\nconst app = express();\n\napp.listen(3000);\n",'routes/books.js':"import { Router } from 'express';\nimport { list } from '../data.js';\n\nexport const books = Router();\n",'routes/authors.js':"import { Router } from 'express';\nimport { list } from '../data.js';\n\nexport const authors = Router();\n",'data.js':"export const list = [\n  { id: 1, title: 'Naomi', year: 1925, authorId: 1 },\n  { id: 2, title: 'Kitchen', year: 1988, authorId: 2 },\n  { id: 3, title: 'Some Prefer Nettles', year: 1929, authorId: 1 },\n];\n"},'latest has to come before :id. The 404 for everything is an app.use at the very end. Turn text into numbers with Number.',
 [on('All books','Opened /books',"(await s.get('/books')).json().map(b => b.id)",[1,2,3]),on('Filtered by author','Opened /books?author=1',"(await s.get('/books?author=1')).json().map(b => b.id)",[1,3]),on('The latest one','Opened /books/latest',"(await s.get('/books/latest')).json().title",'Kitchen','Does :id catch it first?'),on('One book','Opened /books/3',"(await s.get('/books/3')).json().title",'Some Prefer Nettles','req.params.id is text, and the ids are numbers.'),on('No such book','Opened /books/9',"const r=await s.get('/books/9');\nr.status + ' ' + r.text",'404 {"error":"No such book"}'),on('An author’s books','Opened /authors/1/books',"(await s.get('/authors/1/books')).json().map(b => b.id)",[1,3]),on('Everything else','Opened /cats and /authors',"const a=await s.get('/cats'), b=await s.get('/authors');\n[a.status, a.text, b.status].join(' ')",'404 {"error":"Not found"} 404')],
 {'app.js':`import express from 'express';
import { books } from './routes/books.js';
import { authors } from './routes/authors.js';

const app = express();

app.use('/books', books);
app.use('/authors', authors);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(3000);
`,'routes/books.js':`import { Router } from 'express';
import { list } from '../data.js';

export const books = Router();

books.get('/', (req, res) => {
  const { author } = req.query;
  res.json(author ? list.filter(b => b.authorId === Number(author)) : list);
});

books.get('/latest', (req, res) => {
  res.json([...list].sort((a, b) => b.year - a.year)[0]);
});

books.get('/:id', (req, res) => {
  const book = list.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'No such book' });
  res.json(book);
});
`,'routes/authors.js':`import { Router } from 'express';
import { list } from '../data.js';

export const authors = Router();

authors.get('/:id/books', (req, res) => {
  res.json(list.filter(b => b.authorId === Number(req.params.id)));
});
`},{fixed:['data.js']}),
 'What is the difference between route parameters and query parameters?','A route parameter is part of the address, such as the 7 in /teas/7, and says which thing I mean. Query parameters follow the question mark, are optional, and change how I see something: filter, sorting, page. In Express, I find them in req.params and req.query, always as text, so I have to convert and check them.'),
lesson('Controllers','Software','Routes say who is responsible. Controllers do the work. And errors get one place where they are handled.',
 [['controller','the function that answers a request'],['MVC','model, view, controller: data, presentation, and what connects them'],['error middleware','a function with four parameters: `(err, req, res, next)`'],['custom error','a class of your own, for example with a status'],['separation of concerns','each part has one job']],
 [['error handling, from Express',ex+'guide/error-handling.html'],['controllers, on MDN',mdn+'Learn_web_development/Extensions/Server-side/Express_Nodejs/routes']],[
 q('A controller reads the request, asks the data layer, and chooses the answer.','Where does an SQL query belong?',['In the data layer, which the controller calls','In the route, next to the address','In the error middleware'],0,'Then you can test each part alone, and change the database without touching the routes.'),
 sv('An error that is thrown goes to the next middleware with four parameters. In Express 5, this also works for `async` functions.',"import express from 'express';\nconst app = express();\n\napp.get('/', async (req, res) => {\n  throw new Error('no tea');\n});\napp.use((req, res) => res.send('not found'));\napp.use((err, req, res, next) => res.send('sorry: ' + err.message));\n\napp.listen(3000);",'What does / answer?',['not found','Error: no tea','sorry: no tea'],2,'Normal middleware is skipped when there is an error. In Express 4, you have to call `next(error)` in async functions yourself.',"(await s.get('/')).text"),
 q('Express recognizes error middleware by its number of parameters.','You leave out `next`, because you don’t use it: `(err, req, res) => …`. What happens?',['It handles all errors as before','Express treats it as normal middleware','The program doesn’t start'],1,'All four have to be there, even if you don’t use one.'),
 q('Users need a short message. You need the details in the log.','What do you send to the user for an unexpected error?',['The stack trace, so that they can report it','Status 200 and an empty page','Status 500 and “Something went wrong”'],2,'A stack trace shows strangers how your program is built.')],
 server('Give an app proper controllers and one place for errors.',['`errors.js`: export the class `NotFoundError`. It extends `Error`, and has `status` 404.','`controllers/teas.js`: `getTea` finds the tea with `await findTea(id)`, and answers with it as JSON. If there is none, throw a `NotFoundError` with the text `Tea not found`.','`listTeas` answers with everything from `await allTeas()`.','`app.js`: add an error middleware at the end. For errors with a `status`, send this status and `{ error: message }`.','For all others, send 500 and `{ error: \'Something went wrong\' }`, and write the real error with `console.error`.'],['/teas/9 gives 404 and “Tea not found”','If the database fails, visitors don’t see why'],
 {'app.js':"import express from 'express';\nimport { getTea, listTeas } from './controllers/teas.js';\n\nconst app = express();\n\napp.get('/teas', listTeas);\napp.get('/teas/:id', getTea);\n\napp.listen(3000);\n",'controllers/teas.js':"import { findTea, allTeas } from '../db.js';\n\nexport async function getTea(req, res) {\n}\n\nexport async function listTeas(req, res) {\n}\n",'errors.js':'','db.js':"const teas = [{ id: 1, name: 'Sencha' }, { id: 2, name: 'Hojicha' }];\n\nexport async function findTea(id) {\n  if (id === 13) throw new Error('password for database is wrong');\n  return teas.find(tea => tea.id === id);\n}\n\nexport async function allTeas() {\n  return teas;\n}\n"},'super(message) calls Error’s constructor. findTea wants a number. Error middleware has four parameters.',
 [on('One tea','Opened /teas/2',"(await s.get('/teas/2')).text",'{"id":2,"name":"Hojicha"}'),on('All teas','Opened /teas',"(await s.get('/teas')).json().length",2),on('No such tea','Opened /teas/9',"const r=await s.get('/teas/9');\nr.status + ' ' + r.text",'404 {"error":"Tea not found"}'),on('The database fails','Opened /teas/13, where the database throws an error',"const r=await s.get('/teas/13');\nr.status + ' ' + r.text",'500 {"error":"Something went wrong"}'),on('The real reason is in the log','Read the log for /teas/13',"(await s.record(async () => { await s.get('/teas/13'); })).join().includes('password for database is wrong') ? 'found' : 'not found'",'found'),by('A proper error class','Created a NotFoundError',"const s=begin(), { NotFoundError }=await s.load('./errors.js'), e=new NotFoundError('gone');\n[e instanceof Error, e.message, e.status].join(' ')",'true gone 404')],
 {'errors.js':`export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.status = 404;
  }
}
`,'controllers/teas.js':`import { findTea, allTeas } from '../db.js';
import { NotFoundError } from '../errors.js';

export async function getTea(req, res) {
  const tea = await findTea(Number(req.params.id));
  if (!tea) throw new NotFoundError('Tea not found');
  res.json(tea);
}

export async function listTeas(req, res) {
  res.json(await allTeas());
}
`,'app.js':`import express from 'express';
import { getTea, listTeas } from './controllers/teas.js';

const app = express();

app.get('/teas', listTeas);
app.get('/teas/:id', getTea);

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);
`},{fixed:['db.js']}),
 'How do you handle errors in Express?','I throw errors in the controllers, some with a status of their own, such as a NotFoundError with 404. One error middleware at the end, with four parameters, turns them into an answer. Expected errors get their status and message. For unexpected ones, I log the details and send only a general 500. In Express 5, rejected promises get there by themselves. In version 4, I have to pass them to next.'),
lesson('Views','Software','A template turns data into HTML on the server. It is the older way to build pages, and still common.',
 [['template engine','fills data into an HTML file'],['EJS','a template engine that uses normal JavaScript'],['`<%= %>`','puts in a value, and makes special characters harmless'],['`<%- %>`','puts in HTML as it is'],['XSS','someone gets their own script onto your page']],
 [['template engines, from Express',ex+'guide/using-template-engines.html'],['EJS','https://ejs.co/']],[
 sv('`res.render` takes the name of a file in `views`, and the data for it. `<% %>` runs code, and `<%= %>` shows a value.',"import express from 'express';\nconst app = express();\napp.set('view engine', 'ejs');\n\napp.get('/', (req, res) => {\n  res.render('list', { teas: ['Sencha', 'Matcha'] });\n});\napp.listen(3000);\n\n// views/list.ejs\n// <% teas.forEach(tea => { %><b><%= tea %></b><% }) %>",'What does / send?',['<b>tea</b>','<b>Sencha,Matcha</b>','<b>Sencha</b><b>Matcha</b>'],2,'The loop is normal JavaScript, spread around the HTML.',"(await s.get('/')).text",{'views/list.ejs':'<% teas.forEach(tea => { %><b><%= tea %></b><% }) %>'}),
 sv('`<%= %>` turns `<` into `&lt;`. So text from users stays text.',"import express from 'express';\nconst app = express();\napp.set('view engine', 'ejs');\n\napp.get('/', (req, res) => {\n  res.render('hi', { name: '<i>Mia</i>' });\n});\napp.listen(3000);\n\n// views/hi.ejs\n// <p><%= name %></p>",'What does the visitor see?',['Mia, in italics','<i>Mia</i>, as text','An empty paragraph'],1,'With `<%- name %>`, it would become HTML. Then someone could put a script into their name.',"const r=await s.get('/');\nr.words==='<i>Mia</i>'?'<i>Mia</i>, as text':r.text",{'views/hi.ejs':'<p><%= name %></p>'}),
 q('`<%- include(\'header\', { title }) %>` puts another template in.','Why does it need `<%-` instead of `<%=`?',['It comes from your own file, and should stay HTML','It is shorter to type','It loads the file later'],0,'Your own templates are safe. Only text from users is dangerous.'),
 q('With server rendering, the finished page arrives at once. With React, the browser builds it.','When are templates a good choice?',['For an app like a map or a spreadsheet','For pages with much text and few interactions','When nobody can write HTML'],1,'Next.js combines both ways. You know this already as server-side rendering.')],
 server('Show a team’s page with templates.',['Set EJS as the view engine in `app.js`.','`GET /` renders `index` with `title: \'Our team\'` and `people`.','`views/index.ejs`: include `header`, and pass on the title. Show an `<li>` for each person, with the name and the role, such as `Aki – Cook`.','If `people` is empty, show `<p>Nobody yet</p>` instead of the list.','`views/header.ejs`: show the title in an `<h1>`. Text from users must never become HTML.'],['The page shows “Our team” and two people'],
 {'app.js':"import express from 'express';\nimport { people } from './people.js';\n\nconst app = express();\n\napp.listen(3000);\n",'views/index.ejs':'<ul>\n</ul>\n','views/header.ejs':'','people.js':"export const people = [\n  { name: 'Aki', role: 'Cook' },\n  { name: 'Mia', role: 'Baker' },\n];\n"},'<% if (people.length === 0) { %> … <% } else { %> … <% } %>. The dash in “Aki – Cook” can be copied from here.',
 [on('The title','Opened /, and read the h1',"(await s.get('/')).text.match(/<h1>([^]*?)<\\/h1>/)?.[1].trim() || 'no h1'",'Our team'),on('The people','Read the list',"[...(await s.get('/')).text.matchAll(/<li>([^]*?)<\\/li>/g)].map(m => m[1].trim()).join(', ') || 'no list'",'Aki – Cook, Mia – Baker'),by('Nobody is there','Started it with an empty list',"const s=await start({sources:{}});\nconst { people }=await s.load('./people.js'); people.length=0;\nconst r=await s.get('/');\n(r.text.includes('<p>Nobody yet</p>') ? 'Nobody yet' : 'no message') + (r.text.includes('<li>') ? ', and a list' : '')",'Nobody yet'),by('A dangerous name','Added someone called <script>alert(1)</script>',"const s=await start();\nconst { people }=await s.load('./people.js'); people.push({ name: '<script>alert(1)</script>', role: 'Guest' });\nconst r=await s.get('/');\nr.status !== 200 ? 'status ' + r.status : r.text.includes('<script>') ? 'the script would run' : r.text.includes('&lt;script&gt;') ? 'it stays text' : 'the name is missing'",'it stays text')],
 {'app.js':`import express from 'express';
import { people } from './people.js';

const app = express();
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
  res.render('index', { title: 'Our team', people });
});

app.listen(3000);
`,'views/header.ejs':'<h1><%= title %></h1>\n','views/index.ejs':`<%- include('header', { title }) %>
<% if (people.length === 0) { %>
  <p>Nobody yet</p>
<% } else { %>
  <ul>
    <% people.forEach(person => { %>
      <li><%= person.name %> – <%= person.role %></li>
    <% }) %>
  </ul>
<% } %>
`},{fixed:['people.js'],preview:'/'}),
 'What is cross-site scripting, and how do templates help?','In cross-site scripting, someone gets their own script onto my page, for example through a name or comment, and it runs in the browsers of other users. A template engine prevents it by escaping values: in EJS with <%=, the < becomes harmless text. The danger is the variant without escaping, <%-, which I only use for my own HTML. React escapes by default, too.'),
lesson('Project: Mini Message Board','Software','Routes, controllers, templates and a form, all in one app. This is the pattern behind most websites.',
 [['form','sends its fields to an address, usually with POST'],['`express.urlencoded`','reads the fields of a form into `req.body`'],['Post/Redirect/Get','after a POST, you send the browser on to another page'],['`name`','the attribute of a field, under which the server finds its value']],
 [['forms, on MDN',mdn+'Learn_web_development/Extensions/Forms/Your_first_form'],['redirects, from Express',ex+'5x/api.html#res.redirect']],[
 q('A form sends each field under its `name`.','You have `<input id="user">` without a `name`. What is in `req.body.user`?',['What was typed','An empty text','undefined'],2,'A field without a `name` isn’t sent at all.'),
 q('After a successful POST, answer with a redirect.','You send a page instead, and the user reloads it. What happens?',['The message may be sent a second time','Nothing, reloading is harmless','The form is emptied'],0,'With a redirect, reloading only repeats the harmless GET.'),
 q('An array in memory is enough for this project.','What happens to the messages when the server starts again?',['They are read from the browser','They are gone','They are still in the array'],1,'That is why the next lessons bring a database.')],
 server('Build the message board.',['`GET /` renders `index` with all messages: for each one the user, the text, and a link to `/messages/` and its position, such as `/messages/0`. Add a link to `/new`.','`GET /new` renders `form`: a form with `method="POST"` and `action="/new"`, and the fields `user` and `text`.','`POST /new` adds the message with `added: new Date()`, and sends the browser to `/`.','If a field is empty, answer with the status 400, and add nothing.','`GET /messages/:id` renders `message` with the user and the text, or answers with 404 if there is no such message.'],['Send a message: it stands on the first page','Click Open: you see one message'],
 {'app.js':"import express from 'express';\n\nconst messages = [\n  { text: 'Hi there!', user: 'Amando', added: new Date() },\n  { text: 'Hello World!', user: 'Charles', added: new Date() },\n];\n\nconst app = express();\napp.set('view engine', 'ejs');\napp.use(express.static('public'));\n\napp.listen(3000);\n",'views/index.ejs':'<link rel="stylesheet" href="/style.css">\n<h1>Message board</h1>\n','views/form.ejs':'<link rel="stylesheet" href="/style.css">\n<h1>New message</h1>\n','views/message.ejs':'<link rel="stylesheet" href="/style.css">\n','public/style.css':css},'app.use(express.urlencoded({ extended: true })) reads the form. forEach gives you the position as the second parameter.',
 [on('The first page','Opened /',"const r=await s.get('/');\n['Hi there!', 'Amando', 'Hello World!', 'Charles'].filter(x => r.words.includes(x)).length + ' of 4 texts, ' + (r.text.includes('href=\"/new\"') ? 'with a link to /new' : 'no link to /new')",'4 of 4 texts, with a link to /new'),on('The form','Opened /new, and read the form',"const t=(await s.get('/new')).text;\n[/<form[^>]*method=\"post\"/i.test(t), /<form[^>]*action=\"\\/new\"/i.test(t), /name=\"user\"/.test(t), /name=\"text\"/.test(t)].filter(Boolean).length + ' of 4 parts'",'4 of 4 parts','It needs method, action, and two fields with the names user and text.'),on('Sending a message','Sent the form with Mia and “Good morning”',"const r=await s.form('/new', { user: 'Mia', text: 'Good morning' });\nconst page=(await s.get('/')).words;\n[r.status, r.to, page.includes('Good morning') && page.includes('Mia') ? 'it is there' : 'it is missing'].join(' ')",'302 / it is there'),on('An empty text','Sent the form with an empty text',"const n=(await s.get('/')).text.length, r=await s.form('/new', { user: 'Mia', text: '' });\nr.status + ((await s.get('/')).text.length === n ? ', nothing added' : ', something was added')",'400, nothing added'),on('One message','Opened /messages/1',"const r=await s.get('/messages/1');\nr.words.includes('Hello World!') && r.words.includes('Charles') && !r.words.includes('Hi there!')",true),on('No such message','Opened /messages/99',"(await s.get('/messages/99')).status",404),on('Text stays text','Sent a message with <b>hi</b>',"await s.form('/new', { user: 'Mia', text: '<b>hi</b>' });\nconst t=(await s.get('/')).text;\nt.includes('<b>hi</b>') ? 'it became HTML' : t.includes('&lt;b&gt;') ? 'it stays text' : 'it is missing'",'it stays text')],
 {'app.js':`import express from 'express';

const messages = [
  { text: 'Hi there!', user: 'Amando', added: new Date() },
  { text: 'Hello World!', user: 'Charles', added: new Date() },
];

const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.render('index', { messages });
});

app.get('/new', (req, res) => {
  res.render('form');
});

app.post('/new', (req, res) => {
  const { user, text } = req.body;
  if (!user || !text) return res.status(400).send('Please fill in both fields.');
  messages.push({ user, text, added: new Date() });
  res.redirect('/');
});

app.get('/messages/:id', (req, res) => {
  const message = messages[req.params.id];
  if (!message) return res.status(404).send('No such message');
  res.render('message', { message });
});

app.listen(3000);
`,'views/index.ejs':`<link rel="stylesheet" href="/style.css">
<h1>Message board</h1>
<ul>
  <% messages.forEach((message, i) => { %>
    <li>
      <b><%= message.user %></b>: <%= message.text %>
      <a href="/messages/<%= i %>">Open</a>
    </li>
  <% }) %>
</ul>
<a href="/new">New message</a>
`,'views/form.ejs':`<link rel="stylesheet" href="/style.css">
<h1>New message</h1>
<form method="POST" action="/new">
  <label>Your name <input name="user"></label>
  <label>Message <input name="text"></label>
  <button>Send</button>
</form>
`,'views/message.ejs':`<link rel="stylesheet" href="/style.css">
<h1><%= message.user %></h1>
<p><%= message.text %></p>
<p><%= message.added.toLocaleString() %></p>
<a href="/">Back</a>
`},{preview:'/',home:['Make a project with `npm init -y`, then `npm install express ejs`.','Copy your files from here, and start it with `node --watch app.js`.','Split `app.js` into a router and controllers, as in the lessons before.','Give it a look of your own, and put it on GitHub.']}),
 'What is the Post/Redirect/Get pattern?','After a form was sent with POST, the server saves the data and answers with a redirect instead of a page. The browser then loads the next page with GET. If the user reloads, only the GET is repeated, so nothing is saved twice. If the data is wrong, I don’t redirect. I show the form again with the errors.'),
lesson('Forms and Data Handling','Software','People make mistakes in forms, and some try to do harm. Check everything, and be helpful about it.',
 [['validation','is the value allowed?'],['sanitizing','cleaning a value, such as removing spaces'],['express-validator','a package that does both as middleware'],['escape','make special characters harmless when you show them'],['whitelist','take only the fields that you know']],
 [['express-validator','https://express-validator.github.io/docs/guides/getting-started'],['checking forms, on MDN',mdn+'Learn_web_development/Extensions/Forms/Form_validation']],[
 q('Validation says yes or no. Sanitizing changes the value.','Someone types ` mia@example.com ` with spaces. What is best?',['Refuse it with an error','Save it with the spaces','Trim it first, then check it'],2,'Remove what is obviously a slip, and check the result.'),
 sv('With express-validator, the rules stand in the route. `validationResult` collects the errors.',"import express from 'express';\nimport { body, validationResult } from 'express-validator';\nconst app = express();\napp.use(express.urlencoded({ extended: true }));\n\napp.post('/', body('age').isInt({ min: 18 }).withMessage('Too young'), (req, res) => {\n  const errors = validationResult(req);\n  res.send(errors.isEmpty() ? 'Welcome' : errors.array()[0].msg);\n});\napp.listen(3000);",'The form is sent with the age 17. What is the answer?',['Too young','Welcome','Invalid value'],0,'The rules only collect errors. You have to ask for them yourself: without `validationResult`, the wrong value would get through.',"(await s.form('/',{age:'17'})).text"),
 q('When something is wrong, show the form again: with the errors, and with what was already typed.','Which status fits this answer?',['200, because the page is shown','404, because the data wasn’t found','400, because the data was wrong'],2,'422 is also common. What counts is that programs can see the failure.'),
 q('Take only the fields you expect. `matchedData(req)` gives you exactly the checked ones.','What is dangerous about `createUser(req.body)`?',['It is slower than single fields','Someone can add `admin=true` to the form','The body may be sorted differently'],1,'This is called mass assignment. The form doesn’t show the field, but anyone can send it.')],
 server('Write a sign-up form that helps with mistakes.',['Write the rules in `rules.js`, and use them in `POST /users`.','`name`: remove spaces around it. 1 to 20 characters, otherwise `Name must have 1 to 20 characters`.','`email`: remove spaces around it. If it isn’t an email, `Enter a valid email`.','`age`: may be empty. Otherwise, a whole number from 18 to 120, or `Age must be 18 to 120`.','If something is wrong, render `form` with the status 400, all messages, and the values that were typed.','If all is well, call `saveUser` with only the checked fields, and redirect to `/`.'],['A wrong email: the form comes back with the name still in it'],
 {'app.js':"import express from 'express';\nimport { validationResult, matchedData } from 'express-validator';\nimport { userRules } from './rules.js';\nimport { saveUser, users } from './users.js';\n\nconst app = express();\napp.set('view engine', 'ejs');\napp.use(express.urlencoded({ extended: true }));\n\napp.get('/', (req, res) => res.json(users));\n\napp.get('/users/new', (req, res) => {\n  res.render('form', { errors: [], values: {} });\n});\n\napp.post('/users', (req, res) => {\n});\n\napp.listen(3000);\n",'rules.js':"import { body } from 'express-validator';\n\nexport const userRules = [\n];\n",'views/form.ejs':'<h1>Sign up</h1>\n<% errors.forEach(error => { %>\n  <p><%= error.msg %></p>\n<% }) %>\n<form method="POST" action="/users">\n  <label>Name <input name="name" value="<%= values.name %>"></label>\n  <label>Email <input name="email" value="<%= values.email %>"></label>\n  <label>Age <input name="age" value="<%= values.age %>"></label>\n  <button>Sign up</button>\n</form>\n','users.js':"export const users = [];\n\nexport function saveUser(user) {\n  users.push(user);\n}\n"},'body(\'age\').optional({ values: \'falsy\' }) skips empty values. The rules go into the route as the second argument.',
 [on('A right form','Sent Mia, mia@example.com and 30',"const r=await s.form('/users', { name: ' Mia ', email: 'mia@example.com', age: '30' });\nconst u=(await s.get('/')).json()[0];\n[r.status, r.to, u?.name, u?.email].join(' ')",'302 / Mia mia@example.com'),on('Everything is wrong','Sent an empty name, “mia” as the email, and 17',"const r=await s.form('/users', { name: '  ', email: 'mia', age: '17' });\nr.status + ': ' + ['Name must have 1 to 20 characters', 'Enter a valid email', 'Age must be 18 to 120'].filter(m => r.words.includes(m)).length + ' of 3 messages'",'400: 3 of 3 messages'),on('What was typed stays','Sent a right name with a wrong email',"(await s.form('/users', { name: 'Mia', email: 'mia@' })).text.includes('value=\"Mia\"') ? 'Mia is still there' : 'the name is gone'",'Mia is still there'),on('Without an age','Sent an empty age',"(await s.form('/users', { name: 'Aki', email: 'a@b.co', age: '' })).status",302),on('An extra field','Sent admin=true as well',"await s.form('/users', { name: 'Aki', email: 'a@b.co', admin: 'true' });\nconst u=(await s.get('/')).json()[0];\n!u ? 'nobody was saved' : 'admin' in u ? 'admin was saved' : 'admin was ignored'",'admin was ignored','Save matchedData(req), not req.body.'),on('Nothing wrong is saved','Sent a wrong form, then counted the users',"const r=await s.form('/users', { name: '', email: '' });\nr.status + ' ' + (await s.get('/')).json().length",'400 0')],
 {'rules.js':`import { body } from 'express-validator';

export const userRules = [
  body('name').trim().isLength({ min: 1, max: 20 }).withMessage('Name must have 1 to 20 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email'),
  body('age').optional({ values: 'falsy' }).isInt({ min: 18, max: 120 }).withMessage('Age must be 18 to 120'),
];
`,'app.js':`import express from 'express';
import { validationResult, matchedData } from 'express-validator';
import { userRules } from './rules.js';
import { saveUser, users } from './users.js';

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json(users));

app.get('/users/new', (req, res) => {
  res.render('form', { errors: [], values: {} });
});

app.post('/users', userRules, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('form', { errors: errors.array(), values: req.body });
  }
  saveUser(matchedData(req));
  res.redirect('/');
});

app.listen(3000);
`},{fixed:['users.js','views/form.ejs'],preview:'/users/new'}),
 'What is the difference between validating, sanitizing and escaping?','Validating checks whether a value is allowed, and refuses it otherwise. Sanitizing changes it, such as trimming spaces. Both happen when data comes in. Escaping happens when I show data: special characters become harmless for that place, such as < in HTML. For SQL, I use parameters instead. And I only take the fields I expect, so that nobody can add an admin field.'),
lesson('Installing PostgreSQL','Data','Get PostgreSQL running on your own computer, and write a script that sets up the database again at any time.',
 [['PostgreSQL server','the program that keeps the data and waits for connections'],['`psql`','the command line for talking to it'],['role','a user of the database, with its rights'],['connection string','the address with user, host, port and database'],['seed','example data for a new database']],
 [['downloads for every system','https://www.postgresql.org/download/'],['psql, in the PostgreSQL documentation',pg+'app-psql.html'],['identity columns, in the PostgreSQL documentation',pg+'ddl-identity-columns.html']],[
 q('PostgreSQL is a server of its own. Your app connects to it, usually on port 5432.','Your app says `ECONNREFUSED 127.0.0.1:5432`. What do you check first?',['Whether your SQL has a mistake','Whether PostgreSQL is running','Whether the table exists'],1,'Nobody answered at that address. A wrong password or a missing table gives another message.'),
 q('In `psql`, commands with a backslash are for you: `\\l` lists databases, `\\c shop` changes to one, `\\dt` lists tables, and `\\q` ends it.','You type a query, press Enter, and only see `shop-#`. What is missing?',['The semicolon at the end','Your password','The word RUN'],0,'`psql` waits for the rest of the statement until it sees `;`.'),
 q('`postgres://mia:secret@localhost:5432/shop` holds everything needed to connect.','Where does it belong?',['In app.js, next to the pool','In the README, so that others can start it','In an environment variable, such as DATABASE_URL'],2,'It contains a password, and it is different on every computer.'),
 q('`id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY` lets the database count the ids.','Why shouldn’t your app calculate the next id itself?',['Two requests at once could get the same one','Numbers from JavaScript are too large','PostgreSQL only accepts its own numbers'],0,'You may also see the older word `SERIAL`, which does nearly the same.')],
 server('Write a script that sets up a database, however often it runs.',['Work in `setup.sql`. The script must also work if the tables are already there: begin with `DROP TABLE IF EXISTS …;` for both.','`categories`: `id` counted by the database, and `name`, a text of up to 50 characters that is required and unique.','`items`: `id` counted by the database, `name` (required), `price` as a whole number that can’t be below 0, and `category_id`, which refers to `categories`.','If a category is deleted, its items are deleted as well.','Add the categories `Tea` and `Cups`, and at least one item for each.'],['You can run it twice without an error','A price of -1 is refused'],
 {'setup.sql':'-- Drop old tables first, then create them, then add example data.\n','app.js':"// Your script is used directly, without an app.\n"},'Drop items first, because it refers to categories. CHECK (price >= 0), REFERENCES categories (id) ON DELETE CASCADE. You can insert several rows at once: VALUES (…), (…).',
 [by('It runs','Ran your script in an empty database',"const s=begin(); await s.query(files['setup.sql']);\n(await s.query('SELECT name FROM categories ORDER BY id')).map(r => r.name).join(', ')",'Tea, Cups'),by('Twice in a row','Ran it two times, and counted the categories',"const s=begin(); await s.query(files['setup.sql']); await s.query(files['setup.sql']);\n(await s.query('SELECT name FROM categories')).length",2,'Does the script remove the old tables first, in the right order?'),by('Every category has an item','Counted the categories without items',"const s=begin(); await s.query(files['setup.sql']);\n(await s.query('SELECT id FROM categories WHERE id NOT IN (SELECT category_id FROM items)')).length",0),by('The database counts the ids','Added an item without an id',"const s=begin(); await s.query(files['setup.sql']);\ntypeof (await s.query(\"INSERT INTO items (name, price, category_id) VALUES ('New', 1, 1) RETURNING id\"))[0].id",'number'),by('Wrong data is refused','Tried a price of -1, a category 99, a second Tea, and an item without a name',"const s=begin(); await s.query(files['setup.sql']);\nconst refused=[];\nfor (const [what, sql] of [['price', \"INSERT INTO items (name, price, category_id) VALUES ('x', -1, 1)\"], ['category', \"INSERT INTO items (name, price, category_id) VALUES ('x', 1, 99)\"], ['Tea', \"INSERT INTO categories (name) VALUES ('Tea')\"], ['name', 'INSERT INTO items (price, category_id) VALUES (1, 1)']]) { try { await s.query(sql); } catch { refused.push(what); } }\nrefused.join(', ') || 'everything was accepted'",'price, category, Tea, name'),by('Items go with their category','Deleted the category Tea, and looked for its items',"const s=begin(); await s.query(files['setup.sql']);\nawait s.query('DELETE FROM categories WHERE id = 1');\n(await s.query('SELECT * FROM items WHERE category_id = 1')).length",0)],
 {'setup.sql':`DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE items (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  category_id INTEGER NOT NULL REFERENCES categories (id) ON DELETE CASCADE
);

INSERT INTO categories (name) VALUES ('Tea'), ('Cups');

INSERT INTO items (name, price, category_id) VALUES
  ('Sencha', 400, 1),
  ('Matcha', 1200, 1),
  ('Blue cup', 1500, 2);
`},{fixed:['app.js'],db:'SELECT 1;',home:['Install PostgreSQL from postgresql.org. Remember the password that you choose.','Open `psql`, and create a database: `CREATE DATABASE shop;`','Run your script with `psql -d shop -f setup.sql`, then look at it with `\\dt` and `SELECT * FROM items;`.']}),
 'What is a migration or setup script good for?','It holds the structure of the database as code, so everyone gets the same tables, on a new computer, in tests and in production. A setup script builds everything from nothing. A migration describes one change to an existing database, without losing its data. Both are in Git, so I can see who changed what, and when.'),
lesson('Using PostgreSQL','Data','Connect Express with the database, without opening the door for attackers.',
 [['`pg`','the package that connects Node with PostgreSQL, also called node-postgres'],['pool','a set of open connections that are used again and again'],['parameterized query','the SQL has places such as `$1`, and the values are sent separately'],['SQL injection','an attack in which input becomes part of the SQL'],['transaction','several statements that all succeed or all fail']],
 [['queries, from node-postgres',npg+'features/queries'],['pools, from node-postgres',npg+'features/pooling'],['transactions, from node-postgres',npg+'features/transactions']],[
 q('Opening a connection takes time. A pool keeps some open, and lends them to requests.','How often do you create a `Pool`?',['Once for each request','Once for each query','Once for the whole app'],2,'Put it in a file of its own, and import it wherever you need it.'),
 sv('Text that you glue into SQL becomes SQL.',"import { Pool } from 'pg';\nconst pool = new Pool();\nconst name = \"' OR '1' = '1\";\n\nconst { rows } = await pool.query(\n  \"SELECT * FROM users WHERE name = '\" + name + \"'\"\n);\nconsole.log(rows.length);",'There are three users. Nobody has this name. What does it print?',['0','3','An error'],1,'The condition is now `name = \'\' OR \'1\' = \'1\'`, which is true for everyone. This is SQL injection.',"const s=begin();\n(await s.record(()=>s.start())).join()",undefined,users),
 sv('With `$1`, the value travels separately. It can never become SQL.',"import { Pool } from 'pg';\nconst pool = new Pool();\nconst name = \"' OR '1' = '1\";\n\nconst { rows } = await pool.query(\n  'SELECT * FROM users WHERE name = $1', [name]\n);\nconsole.log(rows.length);",'And now?',['0','3','1'],0,'The database looks for someone with exactly this strange name. Always do it like this.',"const s=begin();\n(await s.record(()=>s.start())).join()",undefined,users),
 sv('The result has `rows` and `rowCount`. `RETURNING` gives you the new row right away.',"import { Pool } from 'pg';\nconst pool = new Pool();\n\nconst { rows } = await pool.query('SELECT COUNT(*) FROM users');\nconsole.log(typeof rows[0].count);",'What does it print?',['number','string','undefined'],1,'Counts can be larger than JavaScript’s numbers, so `pg` gives you text. Use `Number()`, or `COUNT(*)::int` in SQL.',"const s=begin();\n(await s.record(()=>s.start())).join()",undefined,users),
 q('For a transaction, all statements have to use the same connection: `const client = await pool.connect()`, then `BEGIN`, and `COMMIT` or `ROLLBACK`.','What do you need in `finally`?',['`client.release()`, or the pool runs empty','`pool.end()`, to save memory','`COMMIT`, in case of an error'],0,'Without it, the connection is never given back. After a few errors, your app stands still.')],
 server('Write the data layer for a list of users.',['Work in `db/queries.js`. Use `pool.query` with `$1`, never with text glued together.','`searchUsers(text)` returns all users whose `name` contains the text, whatever its capital letters, sorted by name. `ILIKE` helps.','`addUser(name)` adds one and returns the new row, with its `id`.','`giveCoins(fromId, toId, amount)` moves coins from one user to another, in a transaction. The table refuses less than 0 coins.','If something goes wrong, undo everything, give the connection back, and throw the error again.'],['searchUsers(\'k\') gives Aki and Ken','If Aki doesn’t have enough coins, nobody’s coins change'],
 {'db/queries.js':"import { pool } from './pool.js';\n\nexport async function searchUsers(text) {\n}\n\nexport async function addUser(name) {\n}\n\nexport async function giveCoins(fromId, toId, amount) {\n}\n",'db/pool.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool({\n  connectionString: process.env.DATABASE_URL,\n});\n",'setup.sql':"CREATE TABLE users (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  name VARCHAR(50) NOT NULL,\n  coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0)\n);\nINSERT INTO users (name, coins) VALUES ('Mia', 5), ('Aki', 10), ('Ken', 0);\n"},'ILIKE needs the % in the value: [\'%\' + text + \'%\']. In giveCoins: try { BEGIN … COMMIT } catch { ROLLBACK; throw } finally { release }.',
 [by('Searching','Called searchUsers(\'k\')',"const s=begin(), d=await s.load('./db/queries.js');\n(await d.searchUsers('k')).map(u => u.name).join(', ')",'Aki, Ken'),by('Capital letters don’t matter','Called searchUsers(\'MI\')',"const s=begin(), d=await s.load('./db/queries.js');\n(await d.searchUsers('MI')).map(u => u.name).join(', ')",'Mia'),by('An attack does nothing','Searched for \'; DELETE FROM users; --',"const s=begin(), d=await s.load('./db/queries.js');\nlet found; try { found=(await d.searchUsers(\"'; DELETE FROM users; --\")).length; } catch (e) { found='an error'; }\nfound + ' found, ' + (await s.query('SELECT * FROM users')).length + ' users left'",'0 found, 3 users left','Use $1 and pass the text as a value.'),by('Adding','Called addUser with O\'Brien',"const s=begin(), d=await s.load('./db/queries.js'), u=await d.addUser(\"O'Brien\");\nu?.id + ' ' + u?.name",'4 O\'Brien','RETURNING * gives you the new row in rows[0].'),by('Giving coins','Gave 4 of Aki’s 10 coins to Ken',"const s=begin(), d=await s.load('./db/queries.js');\nawait d.giveCoins(2, 3, 4);\n(await s.query('SELECT coins FROM users ORDER BY id')).map(u => u.coins)",[5,6,4]),by('Not enough coins','Tried to give 50 of Aki’s 10 coins to Ken',"const s=begin(), d=await s.load('./db/queries.js');\nlet result='no error'; try { await d.giveCoins(2, 3, 50); } catch { result='an error'; }\nresult + ', coins ' + (await s.query('SELECT coins FROM users ORDER BY id')).map(u => u.coins)",'an error, coins 5,10,0'),by('All or nothing','Gave coins to user 99, who doesn’t exist, then to Ken',"const s=begin(), d=await s.load('./db/queries.js');\ntry { await d.giveCoins(2, 3, 50); } catch {}\nawait d.giveCoins(2, 3, 1);\nconst log=s.queries.map(x => x.text.trim().split(' ')[0].toUpperCase());\n(log.includes('BEGIN') && log.includes('COMMIT') && log.includes('ROLLBACK') ? 'a transaction' : 'no complete transaction') + ', ' + s.openClients.size + ' connections not given back'",'a transaction, 0 connections not given back')],
 {'db/queries.js':`import { pool } from './pool.js';

export async function searchUsers(text) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE name ILIKE $1 ORDER BY name',
    ['%' + text + '%']
  );
  return rows;
}

export async function addUser(name) {
  const { rows } = await pool.query(
    'INSERT INTO users (name) VALUES ($1) RETURNING *',
    [name]
  );
  return rows[0];
}

export async function giveCoins(fromId, toId, amount) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE users SET coins = coins - $1 WHERE id = $2', [amount, fromId]);
    await client.query('UPDATE users SET coins = coins + $1 WHERE id = $2', [amount, toId]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
`},{fixed:['db/pool.js','setup.sql'],dbFile:'setup.sql'}),
 'What is SQL injection, and how do you prevent it?','If I glue user input into an SQL text, the input can become part of the command, so an attacker can read or delete data. I prevent it with parameterized queries: the SQL has $1, and the value is sent separately, so it is never read as SQL. Table or column names can’t be parameters, so for sorting I pick them from a fixed list. The app’s database user also gets only the rights it needs.'),
lesson('Project: Inventory Application','Software','Create, read, update and delete, with two connected tables. Take-home tasks often look exactly like this.',
 [['CRUD','create, read, update, delete'],['resource','a kind of thing with its own addresses, such as items'],['constraint','a rule in the database, such as a foreign key'],['data layer','the only place with SQL'],['404 and 409','“doesn’t exist”, and “doesn’t fit the current state”']],
 [['CRUD in Express, on MDN',mdn+'Learn_web_development/Extensions/Server-side/Express_Nodejs/Tutorial_local_library_website'],['constraints, in the PostgreSQL documentation',pg+'ddl-constraints.html']],[
 q('Think about the data first: which tables, and how do they belong together?','An item can be in several categories, and a category has many items. What do you need?',['A `categories` text in items, separated by commas','A third table with item and category ids','Two columns: category1 and category2'],1,'With one category for each item, as in this project, a `category_id` in items is enough.'),
 q('Decide what happens when someone deletes a category that still has items.','What is the safest behavior for an inventory?',['Refuse it, and say why','Delete all items silently','Leave items with a wrong category_id'],0,'Sometimes deleting everything is right. But you should decide it, and not discover it.'),
 q('HTML forms can only send GET and POST.','How do you delete from a normal form?',['With `method="DELETE"`','With a link to `/items/3/delete`','With a POST to `/items/3/delete`'],2,'Never with a link: search engines and browsers may open links by themselves.'),
 q('Several people may work at once.','Someone sends the form to change item 7, but it was deleted a moment ago. What do you answer?',['200, because the form was fine','404, because it doesn’t exist any more','500, because the update failed'],1,'`rowCount` tells you how many rows an UPDATE has changed. 0 means that it wasn’t there.')],
 server('Finish the inventory: data layer and controllers.',['`GET /`: render `index` with all categories and the number of their items, sorted by name. Categories without items show 0.','`GET /categories/:id`: render `category` with the category and its items, sorted by name. Answer with 404 if it doesn’t exist.','`POST /items` with `name`, `price` and `category_id`: add the item, and redirect to its category. Without a name, or with a price that isn’t a whole number from 0, answer with 400.','`POST /items/:id`: change the name and the price, and redirect to its category. Answer with 404 if there is no such item.','`POST /items/:id/delete`: delete it, and redirect to `/`.','`POST /categories/:id/delete`: if it still has items, answer with 409 and `Category is not empty`. Otherwise, delete it, and redirect to `/`.'],['The first page shows Cups (0) and Tea (2)','Tea can’t be deleted, but Cups can'],
 {'app.js':"import express from 'express';\nimport * as db from './db/queries.js';\n\nconst app = express();\napp.set('view engine', 'ejs');\napp.use(express.static('public'));\napp.use(express.urlencoded({ extended: true }));\n\napp.get('/', async (req, res) => {\n  res.render('index', { categories: await db.allCategories() });\n});\n\napp.listen(3000);\n",'db/queries.js':"import { pool } from './pool.js';\n\nexport async function allCategories() {\n  const { rows } = await pool.query('SELECT * FROM categories');\n  return rows;\n}\n",'views/index.ejs':'<link rel="stylesheet" href="/style.css">\n<h1>Inventory</h1>\n<ul>\n  <% categories.forEach(category => { %>\n    <li><a href="/categories/<%= category.id %>"><%= category.name %></a> (<%= category.items %>)</li>\n  <% }) %>\n</ul>\n','views/category.ejs':'<link rel="stylesheet" href="/style.css">\n<h1><%= category.name %></h1>\n<ul>\n  <% items.forEach(item => { %>\n    <li><%= item.name %>: <%= item.price %> yen</li>\n  <% }) %>\n</ul>\n<form method="POST" action="/items">\n  <input type="hidden" name="category_id" value="<%= category.id %>">\n  <label>Name <input name="name"></label>\n  <label>Price <input name="price"></label>\n  <button>Add</button>\n</form>\n','db/pool.js':"import { Pool } from 'pg';\n\nexport const pool = new Pool();\n",'setup.sql':"CREATE TABLE categories (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  name VARCHAR(50) NOT NULL UNIQUE\n);\nCREATE TABLE items (\n  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,\n  name VARCHAR(100) NOT NULL,\n  price INTEGER NOT NULL CHECK (price >= 0),\n  category_id INTEGER NOT NULL REFERENCES categories (id)\n);\nINSERT INTO categories (name) VALUES ('Tea'), ('Cups');\nINSERT INTO items (name, price, category_id) VALUES ('Sencha', 400, 1), ('Hojicha', 350, 1);\n",'public/style.css':css},'LEFT JOIN and COUNT(items.id) give the numbers. UPDATE … RETURNING category_id tells you where to go, and rows[0] is undefined if nothing was found. /^\\d+$/.test(price) checks the price.',
 [on('The first page','Opened /',"[...(await s.get('/')).text.matchAll(/<li>([^]*?)<\\/li>/g)].map(m => m[1].replace(/<[^>]*>/g, '')).join(', ')",'Cups (0), Tea (2)'),on('One category','Opened /categories/1 and /categories/9',"const a=await s.get('/categories/1'), b=await s.get('/categories/9');\n[...a.text.matchAll(/<li>([^]*?)<\\/li>/g)].map(m => m[1].trim()).join(', ') + ', then ' + b.status",'Hojicha: 350 yen, Sencha: 400 yen, then 404'),on('Adding an item','Added Matcha to Tea',"const r=await s.form('/items', { name: 'Matcha', price: '1200', category_id: '1' });\n[r.status, r.to, (await s.get('/categories/1')).words.includes('Matcha: 1200 yen') ? 'it is there' : 'it is missing'].join(' ')",'302 /categories/1 it is there'),on('Wrong data','Sent an empty name, the price -5, and the price “a lot”',"const all=[{ name: '', price: '5' }, { name: 'x', price: '-5' }, { name: 'x', price: 'a lot' }], got=[];\nfor (const x of all) got.push((await s.form('/items', { ...x, category_id: '1' })).status);\ngot.join(' ')",'400 400 400'),on('Changing an item','Changed Sencha to 500 yen, and an item 99',"const r=await s.form('/items/1', { name: 'Sencha', price: '500' }), t=(await s.get('/categories/1')).words;\nconst none=await s.form('/items/99', { name: 'x', price: '1' });\n[r.status, r.to, t.includes('Sencha: 500 yen'), none.status].join(' ')",'302 /categories/1 true 404'),on('Deleting an item','Deleted Sencha',"const r=await s.form('/items/1/delete');\n[r.status, r.to, (await s.query('SELECT * FROM items')).length + ' left'].join(' ')",'302 / 1 left'),on('Deleting a category','Tried to delete Tea, then Cups',"const a=await s.form('/categories/1/delete'), b=await s.form('/categories/2/delete');\n[a.status, a.text, b.status, (await s.query('SELECT name FROM categories')).map(c => c.name)].join(' ')",'409 Category is not empty 302 Tea')],
 {'db/queries.js':`import { pool } from './pool.js';

export async function allCategories() {
  const { rows } = await pool.query(\`
    SELECT categories.id, categories.name, COUNT(items.id) AS items
    FROM categories
    LEFT JOIN items ON category_id = categories.id
    GROUP BY categories.id, categories.name
    ORDER BY categories.name
  \`);
  return rows;
}

export async function findCategory(id) {
  const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
  return rows[0];
}

export async function itemsIn(categoryId) {
  const { rows } = await pool.query(
    'SELECT * FROM items WHERE category_id = $1 ORDER BY name', [categoryId]
  );
  return rows;
}

export async function addItem(name, price, categoryId) {
  await pool.query(
    'INSERT INTO items (name, price, category_id) VALUES ($1, $2, $3)',
    [name, price, categoryId]
  );
}

export async function changeItem(id, name, price) {
  const { rows } = await pool.query(
    'UPDATE items SET name = $1, price = $2 WHERE id = $3 RETURNING category_id',
    [name, price, id]
  );
  return rows[0];
}

export async function deleteItem(id) {
  await pool.query('DELETE FROM items WHERE id = $1', [id]);
}

export async function deleteCategory(id) {
  await pool.query('DELETE FROM categories WHERE id = $1', [id]);
}
`,'app.js':`import express from 'express';
import * as db from './db/queries.js';

const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

function checkItem(req, res, next) {
  const { name, price } = req.body;
  if (!name?.trim() || !/^\\d+$/.test(price)) {
    return res.status(400).send('Enter a name and a price from 0.');
  }
  next();
}

app.get('/', async (req, res) => {
  res.render('index', { categories: await db.allCategories() });
});

app.get('/categories/:id', async (req, res) => {
  const category = await db.findCategory(req.params.id);
  if (!category) return res.status(404).send('No such category');
  res.render('category', { category, items: await db.itemsIn(category.id) });
});

app.post('/items', checkItem, async (req, res) => {
  const { name, price, category_id } = req.body;
  await db.addItem(name.trim(), Number(price), category_id);
  res.redirect('/categories/' + category_id);
});

app.post('/items/:id', checkItem, async (req, res) => {
  const item = await db.changeItem(req.params.id, req.body.name.trim(), Number(req.body.price));
  if (!item) return res.status(404).send('No such item');
  res.redirect('/categories/' + item.category_id);
});

app.post('/items/:id/delete', async (req, res) => {
  await db.deleteItem(req.params.id);
  res.redirect('/');
});

app.post('/categories/:id/delete', async (req, res) => {
  const items = await db.itemsIn(req.params.id);
  if (items.length > 0) return res.status(409).send('Category is not empty');
  await db.deleteCategory(req.params.id);
  res.redirect('/');
});

app.listen(3000);
`},{fixed:['setup.sql','db/pool.js','views/index.ejs','views/category.ejs','public/style.css'],dbFile:'setup.sql',preview:'/',home:['Choose your own subject: plants, games, books. Draw the tables first.','Set up PostgreSQL with a script, as in the lesson before.','Build one kind of thing completely, from the table to the page, before you begin the next.','Add forms for editing, and messages for mistakes.','Write a README: what it does, how to start it, and one decision that you made.']}),
 'How would you structure a CRUD application with Express?','By layers. Routes say which controller is responsible. Controllers read the request, check it, and choose the answer. Only the data layer has SQL. Each resource has the same set of addresses: list, show, create, change, delete. The database protects the data itself with constraints. I decide on purpose what happens to connected data when something is deleted.')
];
