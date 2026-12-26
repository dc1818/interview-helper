// The back-end part of the course: databases, Node and Express. Written for this site, in the order of the course.
import {q,lesson,sv,on,by,server,sq,sql} from './server-parts.js';
import {expressLessons} from './server-app-lessons-data.js';
import {apiLessons} from './server-api-lessons-data.js';
const pg='https://www.postgresql.org/docs/current/',node='https://nodejs.org/',ex='https://expressjs.com/en/',mdn='https://developer.mozilla.org/en-US/docs/';
const js=(say,code,options,answer,because)=>({say,code,js:true,options,answer,because});
const books={cols:'id INTEGER PRIMARY KEY, title TEXT, year INTEGER, copies INTEGER',rows:[[1,'Kitchen',1988,2],[2,'Snow Country',1948,0],[3,'Naomi',1925,1]]};
const shop={customers:{cols:'id INTEGER PRIMARY KEY, name TEXT, city TEXT',rows:[[1,'Aki','Osaka'],[2,'Mia','Kyoto'],[3,'Ken','Osaka']]},orders:{cols:'id INTEGER PRIMARY KEY, customer_id INTEGER, cents INTEGER, paid INTEGER',rows:[[1,1,900,1],[2,1,300,1],[3,2,500,0],[4,1,600,0]]}};
const lessons=[
lesson('Databases','Data','A variable is gone when the program stops. A database keeps your data, and lets many people change it at once.',
 [['relational database','keeps data in tables that can refer to each other'],['row and column','one thing, and one property of it'],['SQL','the language for asking and changing a database'],['PostgreSQL','a widely used relational database']],
 [['the SQL tutorial of PostgreSQL',pg+'tutorial-sql.html']],[
 q('A program could write its data into a file. A database does more: it finds things fast, refuses wrong data, and handles many changes at the same time.','Two people buy the last ticket at the same moment. Why is a file risky?',['Files can’t hold numbers','Both could read “1 left” before either one writes','A file is always slower to open'],1,'A database can make sure that only one of them succeeds.'),
 sq('`SELECT` reads, `FROM` names the table, `WHERE` picks rows, and `ORDER BY` sorts them.',{books},'SELECT title\nFROM books\nWHERE copies > 0\nORDER BY year;',['Kitchen\nNaomi','Naomi\nKitchen','Naomi\nSnow Country\nKitchen'],1,'Snow Country has no copies left. The oldest one comes first.'),
 sq('`INSERT` adds rows, `UPDATE` changes them, and `DELETE` removes them.',{books},"UPDATE books SET copies = copies - 1\nWHERE id = 1;\n\nSELECT title, copies FROM books WHERE id = 1;",['Kitchen | 1','Kitchen | 2','Kitchen | 0'],0,'The new value can use the old one.'),
 q('`UPDATE` and `DELETE` work on every row that `WHERE` finds.','What does `DELETE FROM books;` do?',['It deletes the first book','It is an error without WHERE','It deletes all books'],2,'Without `WHERE`, every row is meant. Write the `WHERE` first, and try it with a `SELECT`.')],
 sql('Do a day’s work in a library, in SQL.',['Write three statements, each ending with `;`.','Add a book: id `4`, title `Pachinko`, year `2017`, with `3` copies.','Someone brings back Snow Country (id 2). Raise its `copies` by 1.','Delete all books from before 1930.'],"INSERT INTO table_name (first, second) VALUES (1, 'text');",{books},'-- Three statements\n','Text goes in single quotes. For the second one: SET copies = copies + 1.',
 [['The new book is there','Ran your statements, then looked for id 4','4 | Pachinko | 2017 | 3',{then:'SELECT * FROM books WHERE id = 4;'}],['Snow Country came back','Looked at its copies','1',{then:'SELECT copies FROM books WHERE id = 2;'}],['It counts up','Ran it with 5 copies instead of 0','6',{rows:{books:[[1,'Kitchen',1988,2],[2,'Snow Country',1948,5]]},then:'SELECT copies FROM books WHERE id = 2;',tip:'Use the old value: copies + 1.'}],['Only old books are gone','Counted the books that are left','3',{then:'SELECT COUNT(*) FROM books;',tip:g=>g==='4'?'Naomi is from 1925.':'Does your DELETE have a WHERE?'}],['1930 itself stays','Ran it with a book from 1930','1',{rows:{books:[[2,'Snow Country',1948,0],[9,'Edge',1930,1]]},then:'SELECT COUNT(*) FROM books WHERE id = 9;'}]],
`INSERT INTO books (id, title, year, copies) VALUES (4, 'Pachinko', 2017, 3);
UPDATE books SET copies = copies + 1 WHERE id = 2;
DELETE FROM books WHERE year < 1930;`),
 'Why use a database instead of a file?','A database keeps data safe when many people use it at once, because it has transactions. It finds rows quickly with indexes, refuses data that breaks the rules, and can answer questions across several tables. With a file, I would have to build all of that myself. For a few settings, a file is fine.'),
lesson('Databases and SQL','Data','Keys connect tables. With them, one query can answer questions about customers and their orders together.',
 [['primary key','identifies one row, and never appears twice'],['foreign key','points to the primary key of another table'],['schema','the tables, their columns and their rules'],['`HAVING`','picks groups, after they have been counted'],['`DISTINCT`','leaves out repeated rows']],
 [['joins, in the PostgreSQL tutorial',pg+'tutorial-join.html'],['grouping, in the PostgreSQL tutorial',pg+'tutorial-agg.html']],[
 q('`orders.customer_id` is a foreign key: it holds the `id` of a customer.','Why don’t you store the customer’s name and city in every order?',['Text can’t be stored in two tables','If Aki moves, you would have to change many rows','A table may only have four columns'],1,'And if you forget one of them, the data contradicts itself.'),
 sq('`JOIN … ON` puts rows that belong together side by side.',shop,'SELECT name, cents\nFROM orders\nJOIN customers ON customers.id = customer_id\nWHERE paid = 0\nORDER BY cents;',['Aki | 300\nMia | 500','Mia | 500\nAki | 600\nKen | NULL','Mia | 500\nAki | 600'],2,'Two orders are unpaid. Ken has no orders, so Ken isn’t in the result.'),
 sq('`GROUP BY` makes groups, and functions such as `COUNT`, `SUM` and `AVG` give one value for each.',shop,'SELECT city, COUNT(*)\nFROM customers\nGROUP BY city\nORDER BY city;',['Kyoto | 1\nOsaka | 2','Kyoto | 3\nOsaka | 3','Osaka | 2'],0,'Each city becomes one row.'),
 q('`WHERE` picks rows before they are grouped. `HAVING` picks groups afterwards.','You want cities with more than one customer. Where does the condition go?',['WHERE COUNT(*) > 1','HAVING COUNT(*) > 1','ORDER BY COUNT(*) > 1'],1,'The count only exists after the rows have been grouped.'),
 q('`LIKE \'A%\'` finds text that starts with A. `%` stands for any text, also none.','Which one finds every name that contains “ki”?',["LIKE 'ki%'","LIKE '%ki'","LIKE '%ki%'"],2,'PostgreSQL also has `ILIKE`, which ignores capital letters.')],
 sql('Find the regular customers of a shop.',['Write one query with three columns: the customer’s `name`, the number of orders, and the sum of `cents`.','Only count orders that are paid (`paid = 1`).','Only show customers with at least two paid orders.','The largest sum comes first. If equal, sort by name.'],'Aki | 2 | 1200',shop,'SELECT\nFROM customers\n','JOIN, then WHERE, GROUP BY, HAVING, ORDER BY. They have to be in this order.',
 [['The rows you see','Ran your query with the tables above','Aki | 2 | 1200',{tip:g=>g.includes('1800')?'One of Aki’s orders isn’t paid yet.':''}],['Two regular customers','Mia now has the larger sum','Mia | 2 | 2000\nAki | 2 | 200',{rows:{orders:[[1,1,100,1],[2,1,100,1],[3,2,1500,1],[4,2,500,1]]}}],['Equal sums','Ken and Aki both paid 200','Aki | 2 | 200\nKen | 2 | 200',{rows:{orders:[[1,3,100,1],[2,3,100,1],[3,1,150,1],[4,1,50,1]]}}],['Nobody ordered twice','Everyone has one order','no rows',{rows:{orders:[[1,1,100,1],[2,2,100,1]]}}]],
`SELECT name, COUNT(*), SUM(cents)
FROM customers
JOIN orders ON customer_id = customers.id
WHERE paid = 1
GROUP BY customers.id, name
HAVING COUNT(*) >= 2
ORDER BY SUM(cents) DESC, name;`),
 'What are primary and foreign keys?','A primary key identifies each row of a table, and is never empty or repeated. A foreign key is a column that holds the primary key of a row in another table, such as customer_id in orders. The database refuses a value that doesn’t exist there. So I can store each fact once and put the tables together again with a join.'),
lesson('Project: SQL Zoo','Data','Real work rarely needs one query. Here you build the reports of a small shop. Your Saturday SQL problems go on from there.',
 [['view','a query with a name, which you can use like a table'],['report','numbers that someone looks at again and again'],['`COALESCE`','takes the first value that isn’t NULL'],['subquery','a query inside another one']],
 [['views, in the PostgreSQL tutorial',pg+'tutorial-views.html'],['SQLZoo, for more practice','https://sqlzoo.net/wiki/SQL_Tutorial']],[
 sq('A view saves a query under a name. It holds no data of its own.',shop,'CREATE VIEW unpaid AS\n  SELECT * FROM orders WHERE paid = 0;\n\nUPDATE orders SET paid = 1 WHERE id = 3;\n\nSELECT id FROM unpaid;',['3\n4','4','no rows'],1,'The view asks the table again each time, so it is always up to date.'),
 sq('A subquery can give a value to compare with.',shop,'SELECT id FROM orders\nWHERE cents > (SELECT AVG(cents) FROM orders)\nORDER BY id;',['1\n4','1\n2\n4','1'],0,'The average is 575. Orders 1 and 4 are above it.'),
 q('Reports should include those who did nothing as well.','“Sales per customer” leaves out Ken, who has no orders. What do you use?',['DISTINCT, so that Ken appears once','A plain JOIN with ORDER BY name','A LEFT JOIN that starts with customers'],2,'And `COALESCE(SUM(cents), 0)` turns the missing sum into 0.')],
 sql('Create three views for the shop’s owner.',['Write three statements of the form `CREATE VIEW name AS SELECT …;`','`sales`: for every customer the `name` and the sum of all their orders in cents. Customers without orders have 0.','`cities`: each `city` and how many orders came from there. Leave out cities without orders.','`big_orders`: the `id` of each order that is larger than the average order.'],'CREATE VIEW cheap AS SELECT id FROM orders WHERE cents < 500;',shop,'-- Three views\n','sales starts with customers and uses LEFT JOIN. big_orders needs a subquery with AVG.',
 [['sales','Read the view, sorted by name','Aki | 1800\nKen | 0\nMia | 500',{then:'SELECT * FROM sales ORDER BY 1;',tip:g=>g.includes('Ken')?'':'Ken has no orders, but belongs in the report.'}],['Two customers with the same name','There are two people called Aki','Aki | 5\nAki | 7',{rows:{customers:[[1,'Aki','Osaka'],[2,'Aki','Kobe']],orders:[[1,1,5,1],[2,2,7,1]]},then:'SELECT * FROM sales ORDER BY 1, 2;',tip:'Group by the id as well, not only by the name.'}],['cities','Read the view, sorted by city','Kyoto | 1\nOsaka | 3',{then:'SELECT * FROM cities ORDER BY 1;'}],['A city without orders','Nobody in Kyoto has ordered','Osaka | 1',{rows:{orders:[[1,1,100,1]]},then:'SELECT * FROM cities ORDER BY 1;'}],['big_orders','Read the view, sorted by id','1\n4',{then:'SELECT * FROM big_orders ORDER BY 1;'}],['All orders are equal','Three orders of 100','no rows',{rows:{orders:[[1,1,100,1],[2,1,100,1],[3,2,100,1]]},then:'SELECT * FROM big_orders;'}]],
`CREATE VIEW sales AS
SELECT name, COALESCE(SUM(cents), 0) AS total
FROM customers
LEFT JOIN orders ON customer_id = customers.id
GROUP BY customers.id, name;

CREATE VIEW cities AS
SELECT city, COUNT(*) AS orders
FROM customers
JOIN orders ON customer_id = customers.id
GROUP BY city;

CREATE VIEW big_orders AS
SELECT id FROM orders
WHERE cents > (SELECT AVG(cents) FROM orders);`),
 'What is a view, and when would you use one?','A view is a query with a name. I can read it like a table, but it holds no data, so it is always up to date. I use it for a report that many places need, or to show someone only certain columns. If the query is slow, a materialized view stores the result, but then I have to refresh it.'),
lesson('Introduction to the Back End','Software','What happens on the server, what happens in the browser, and why you can’t trust the browser.',
 [['server','a program that waits for requests and answers them'],['front end and back end','what runs in the browser, and what runs on the server'],['static site','everyone gets the same files'],['dynamic site','the answer is made for this request, often with data from a database'],['request and response','the question and the answer']],
 [['how a web server works, on MDN',mdn+'Learn_web_development/Howto/Web_mechanics/What_is_a_web_server'],['first steps on the server side, on MDN',mdn+'Learn_web_development/Extensions/Server-side/First_steps/Introduction']],[
 q('A static site sends ready-made files. A dynamic one puts the answer together when someone asks.','Which of these needs a back end of your own?',['A page about your restaurant with a menu','A photo gallery that you update by hand','A shop in which people see their own orders'],2,'The answer depends on who asks, and the data has to be kept somewhere.'),
 q('Everyone can read and change what runs in the browser, and can send any request, even without your page.','A shop’s page sends `{ item: 7, price: 1 }`, but item 7 costs 900. What should the server do?',['Look up the price in its own database','Trust the price, because the page set it','Check the price in the page’s JavaScript'],0,'Only the item and the amount come from the user. Prices, rights and rules are decided on the server.'),
 q('Checks in the browser are still useful: people see a mistake at once.','So where do you check that an email address is valid?',['Only in the browser, which is faster','In the browser for comfort, and on the server for safety','Only in the database, at the end'],1,'The server’s check is the one that counts.'),
 q('Secrets, such as a database password or a paid API’s key, stay on the server.','Your page needs data from a paid API. How do you do it?',['The page asks your server, and your server asks the API','You hide the key in a minified script','The page asks the API, with the key in the address'],0,'Everything you send to the browser can be read there.')],
 {goal:'Write the part of a shop that decides on the server.',todo:['Finish `checkout(body, products)`. `body` is what the browser sent, and `products` is your own data.','If `body.amount` isn’t a whole number from 1 to 10, return `{ status: 400, error: \'Choose 1 to 10\' }`.','If no product has the id `body.id`, return `{ status: 404, error: \'No such product\' }`.','Otherwise, return `{ status: 200, total: … }`: your price times the amount.','Whatever price the browser sent must not matter.'],
 example:"const products = [{ id: 7, name: 'Tea', price: 900 }];\ncheckout({ id: 7, amount: 2, price: 1 }, products); // { status: 200, total: 1800 }",hint:'Number.isInteger tells you whether something is a whole number. products.find looks for the product.',
 files:{'main.js':'function checkout(body, products) {\n}\n'},checks:[['The total',"checkout({ id: 7, amount: 2 }, [{ id: 7, price: 900 }])",{status:200,total:1800}],['A price that someone changed',"checkout({ id: 7, amount: 1, price: 1 }, [{ id: 7, price: 900 }])",{status:200,total:900},'Take the price from products, never from body.'],['No such product',"checkout({ id: 8, amount: 1 }, [{ id: 7, price: 900 }])",{status:404,error:'No such product'}],['An amount below zero',"checkout({ id: 7, amount: -3 }, [{ id: 7, price: 900 }])",{status:400,error:'Choose 1 to 10'},'The shop would have to pay the customer.'],['Half a product',"checkout({ id: 7, amount: 1.5 }, [{ id: 7, price: 900 }])",{status:400,error:'Choose 1 to 10'}],['Text instead of a number',"checkout({ id: 7, amount: '2' }, [{ id: 7, price: 900 }])",{status:400,error:'Choose 1 to 10'}],['Nothing was sent',"checkout({}, [{ id: 7, price: 900 }])",{status:400,error:'Choose 1 to 10'}]].map(([name,run,want,tip])=>({name,run,want,tip:()=>tip||''})),
 solution:`function checkout(body, products) {
  const { id, amount } = body;
  if (!Number.isInteger(amount) || amount < 1 || amount > 10) {
    return { status: 400, error: 'Choose 1 to 10' };
  }
  const product = products.find(p => p.id === id);
  if (!product) return { status: 404, error: 'No such product' };
  return { status: 200, total: product.price * amount };
}
`},
 'Why do you check data on the server if the form already checks it?','Because anyone can send a request without my form, for example with curl or the browser’s tools. The check in the browser is only there for comfort. The server decides about prices, rights and valid data, and looks up what it needs in its own database. Secrets stay there as well.'),
lesson('Introduction: What is NodeJS?','Software','Node runs JavaScript outside the browser. So you can use it for servers, tools and small scripts.',
 [['runtime','the program that runs your code'],['V8','the engine that runs JavaScript in Chrome and in Node'],['`process`','the running program: its arguments, its environment, its end'],['non-blocking','slow work goes on in the background, and your code continues'],['npm','the tool that installs packages']],
 [['an introduction to Node, from Node',node+'en/learn/getting-started/introduction-to-nodejs'],['reading files, from Node',node+'en/learn/manipulating-files/reading-files-with-nodejs']],[
 q('Node has the same language as the browser, but other surroundings: files, the network and the program itself, instead of a page.','What does not exist in Node?',['Promises and setTimeout','document.querySelector','Array.map and JSON.parse'],1,'There is no page, so there is no `document`. In return, there is `node:fs` for files.'),
 q('JavaScript runs one thing at a time. Node hands slow work, such as reading a file, to the system, and goes on with the next request.','For which work does Node fit less well?',['A chat with many open connections','Passing on data from a database','Editing long videos in JavaScript'],2,'A long calculation blocks everyone else. Waiting doesn’t.'),
 sv('`await` pauses only this function. Reading a file gives you text if you ask for `\'utf8\'`.',"import { readFile } from 'node:fs/promises';\n\nconsole.log('start');\nconst text = await readFile('names.txt', 'utf8');\nconsole.log(text.split('\\n').length);",'names.txt has the lines Aki, Mia and Ken. What does this print?',['start\n3','3\nstart','start\n1'],0,'Without `\'utf8\'`, you would get raw bytes, a Buffer.',"const s=begin();\n(await s.record(()=>s.start())).join('\\n')",{'names.txt':'Aki\nMia\nKen'}),
 q('If a file doesn’t exist, the promise is rejected. The error has a `code`.','What does `ENOENT` mean?',['There is no such file or folder','You aren’t allowed to read it','The disk is full'],0,'Read it as “error, no entry”. `EACCES` would be the one about permission.')],
 server('Write a small script that reads a file and prints a summary.',['The script is started with `node app.js scores.txt`. So the name of the file is `process.argv[2]`.','The file has one entry per line, such as `Aki 12`.','Print each name with the sum of its points, such as `Aki 20`. The highest sum comes first.','Ignore empty lines.','If the file doesn’t exist, print `No such file: ` and its name, and nothing else.'],['Prints `Aki 20`, then `Mia 15`','With a wrong name, prints `No such file: nothing.txt`'],
 {'app.js':"import { readFile } from 'node:fs/promises';\n\nconst name = process.argv[2];\n",'scores.txt':'Aki 12\nMia 15\n\nAki 8\n'},'Put the readFile into try and catch, and look at error.code. A Map or an object can hold the sums.',
 [by('The sums, sorted','Started node app.js scores.txt',"const s=begin({files:{'scores.txt':'Aki 12\\nMia 15\\n\\nAki 8\\n'}});s.process.argv.push('scores.txt');\n(await s.record(()=>s.start())).join(', ') || 'nothing was printed'",'Aki 20, Mia 15'),by('Another file','Started node app.js other.txt, with three names',"const s=begin({files:{'other.txt':'Ken 1\\nMia 5\\nAki 3\\nKen 9'}});s.process.argv.push('other.txt');\n(await s.record(()=>s.start())).join(', ') || 'nothing was printed'",'Ken 10, Mia 5, Aki 3','The name has to come from process.argv.'),by('A file that doesn’t exist','Started node app.js nothing.txt',"const s=begin();s.process.argv.push('nothing.txt');\n(await s.record(()=>s.start())).join(', ') || 'nothing was printed'",'No such file: nothing.txt')],
 {'app.js':`import { readFile } from 'node:fs/promises';

const name = process.argv[2];

try {
  const text = await readFile(name, 'utf8');
  const sums = new Map();
  for (const line of text.split('\\n')) {
    if (!line.trim()) continue;
    const [who, points] = line.trim().split(' ');
    sums.set(who, (sums.get(who) ?? 0) + Number(points));
  }
  const sorted = [...sums].sort((a, b) => b[1] - a[1]);
  for (const [who, sum] of sorted) console.log(who + ' ' + sum);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  console.log('No such file: ' + name);
}
`}),
 'What is Node, and what is it good at?','Node is a runtime that runs JavaScript outside the browser, with the V8 engine. It has modules for files and the network instead of a page. It is good at waiting for many things at once, such as requests and database queries, because slow work happens in the background while one thread goes on. Heavy calculations block that thread, so they belong in a worker or another service.'),
lesson('Getting Started','Software','Build a web server with nothing but Node. Afterwards, Express will hold no secrets.',
 [['`node:http`','Node’s module for servers'],['port','a number that says which program on the computer is meant'],['status code','a number that says how it went, such as 200 or 404'],['header','a line of information about the answer, such as its type'],['EventEmitter','an object that you can listen to, with `on` and `emit`']],
 [['building a server, from Node',node+'en/learn/getting-started/introduction-to-nodejs'],['events, from Node',node+'en/learn/asynchronous-work/the-nodejs-event-emitter']],[
 sv('`createServer` gets a function that runs for every request. `req` is the question, and `res` is the answer.',"import http from 'node:http';\n\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { 'Content-Type': 'text/plain' });\n  res.end('You asked for ' + req.url);\n});\nserver.listen(3000);",'Someone opens localhost:3000/tea?size=2. What do they see?',['You asked for /tea','You asked for /tea?size=2','You asked for localhost:3000/tea'],1,'`req.url` is everything after the port, together with the question mark.',"(await s.get('/tea?size=2')).text"),
 q('`new URL(req.url, \'http://localhost\')` takes the address apart: `pathname`, and `searchParams` for what follows the question mark.','The address is `/search?q=tea`. What is `url.searchParams.get(\'q\')`?',['/search','q=tea','tea'],2,'It also turns signs such as `%20` back into spaces.'),
 q('Every answer has to be ended with `res.end()`.','A path in your server never calls it. What does the visitor see?',['An empty page, right away','The page goes on loading, until the browser gives up','A 404 page from the browser'],1,'This is a frequent bug: an `if` without an answer in the other case.'),
 js('An EventEmitter works like events in the browser. `emit` calls all listeners at once, in order.',"import('node:events').then(({ EventEmitter }) => {\n  const shop = new EventEmitter();\n  shop.on('order', what => console.log('cook ' + what));\n  shop.on('order', what => console.log('bill ' + what));\n  shop.emit('order', 'ramen');\n  console.log('done');\n});",['done\ncook ramen\nbill ramen','cook ramen\nbill ramen\ndone','cook ramen\ndone\nbill ramen'],1,'`emit` doesn’t wait for later. Servers, requests and files in Node are such objects.')],
 server('Build a small API with only node:http.',['Listen on port 3000.','`GET /` answers with the status 200, the type `text/html`, and `<h1>Tea shop</h1>`.','`GET /api/teas` answers with the list `teas` as JSON, of the type `application/json`.','`GET /api/teas?max=500` gives only the teas that cost at most 500.','Everything else answers with the status 404 and the text `Not found`.'],['/api/teas?max=500 gives only Sencha','/nothing gives 404'],
 {'app.js':"import http from 'node:http';\n\nconst teas = [\n  { name: 'Sencha', price: 400 },\n  { name: 'Gyokuro', price: 1200 },\n];\n"},'Take the address apart with new URL first. JSON.stringify turns the list into text. If max is missing, searchParams.get gives null.',
 [on('The first page','Opened /',"const r=await s.get('/');\n[r.status, r.type, r.text].join(' ')",'200 text/html <h1>Tea shop</h1>'),on('The list as JSON','Opened /api/teas',"const r=await s.get('/api/teas');\nr.type + ' ' + r.json().map(t => t.name).join(', ')",'application/json Sencha, Gyokuro'),on('With a highest price','Opened /api/teas?max=500',"(await s.get('/api/teas?max=500')).json().map(t => t.name).join(', ')",'Sencha'),on('Nobody can afford it','Opened /api/teas?max=1',"(await s.get('/api/teas?max=1')).text",'[]'),on('An unknown address','Opened /nothing',"const r=await s.get('/nothing');\nr.status + ' ' + r.text",'404 Not found')],
 {'app.js':`import http from 'node:http';

const teas = [
  { name: 'Sencha', price: 400 },
  { name: 'Gyokuro', price: 1200 },
];

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<h1>Tea shop</h1>');
  }
  if (url.pathname === '/api/teas') {
    const max = url.searchParams.get('max');
    const found = max === null ? teas : teas.filter(tea => tea.price <= Number(max));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(found));
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(3000);
`},{preview:'/'}),
 'What happens when a request reaches a Node server?','The operating system hands the connection to the program that listens on that port. Node calls my function with the request and the response. I look at the method and the address, do the work, set the status and headers, and end the response. While I wait for a file or a database, Node can handle other requests.'),
lesson('Debugging Node','Software','Finding a bug is a skill with a method. Interviewers like to watch how you do it.',
 [['stack trace','the list of functions that were running when the error happened'],['breakpoint','a place where the program stops, so that you can look around'],['`--inspect`','starts Node so that a debugger can connect'],['`--watch`','starts the program again whenever a file changes'],['reproduce','make the bug happen on purpose']],
 [['debugging, from Node',node+'en/learn/getting-started/debugging'],['Node in VS Code','https://code.visualstudio.com/docs/nodejs/nodejs-debugging']],[
 q('The first line of a stack trace says what went wrong. Below it, the most recent call comes first.','Where do you look first?',['In express/lib/router.js, line 157','In routes/cart.js, line 12','In node:internal/process, line 95'],1,'It is the first line that belongs to your own code. The libraries around it are rarely at fault.',"TypeError: Cannot read properties of undefined (reading 'price')\n    at total (/app/routes/cart.js:12:31)\n    at handle (/app/node_modules/express/lib/router.js:157:13)\n    at process.processTicksAndRejections (node:internal/process:95:5)"),
 q('A debugger shows all variables at one moment. In VS Code, click next to the line number, then start with F5.','What is better about it than `console.log`?',['It repairs the bug by itself','It works without starting the program','You can look at everything without changing the code'],2,'You can go on line by line. `console.log` is fine for a quick look.'),
 q('Work step by step: make the bug happen, make the example smaller, guess one cause, and test exactly that.','You have changed five things at once, and it works. What is the problem?',['You don’t know which one was the cause','The program is slower now','Git can’t save five changes'],0,'Perhaps four of the changes are useless, or even harmful.'),
 q('An error that nobody catches ends a Node program.','What do you do about a rejected promise in a request?',['Ignore it, because Node repeats it','Handle it, and answer with a 500','Restart the computer when it happens'],1,'You also write it to the log, with enough details to find it again.')],
 server('Three bugs were reported. Find them and repair them.',['Report 1: “`/hello?name=Mia` greets everyone with Hello undefined.”','Report 2: “`/tea/9` crashes. There is no tea 9.” It should answer with 404 and `No such tea`.','Report 3: “`/count` always says 0.” It should count all requests, this one included.','Only change what is wrong. `/tea/1` already works.'],['/hello?name=Mia gives “Hello Mia”','The first request to /count gives 1'],
 {'app.js':`import http from 'node:http';

const teas = { 1: { name: 'Sencha' }, 2: { name: 'Hojicha' } };

http.createServer((req, res) => {
  let count = 0;
  const url = new URL(req.url, 'http://localhost');
  const [, page, id] = url.pathname.split('/');

  if (page === 'hello') return res.end('Hello ' + url.searchParams.name);
  if (page === 'tea') return res.end(teas[id].name);
  if (page === 'count') return res.end(String(count));

  count++;
  res.statusCode = 404;
  res.end('Not found');
}).listen(3000);
`},'What does searchParams offer? What is teas[9]? And how often is let count = 0 run?',
 [on('Report 1','Opened /hello?name=Mia',"(await s.get('/hello?name=Mia')).text",'Hello Mia'),on('Report 2','Opened /tea/9',"const r=await s.get('/tea/9');\nr.status + ' ' + r.text",'404 No such tea'),on('Report 3','Opened /count three times',"const a=(await s.get('/count')).text, b=(await s.get('/count')).text, c=(await s.get('/count')).text;\n[a, b, c].join(', ')",'1, 2, 3',g=>g==='1, 1, 1'?'count starts at 0 again for each request.':g==='0, 0, 0'?'When does count go up, and when is it set to 0?':''),on('Other pages count, too','Opened /tea/1 and /nothing, then /count',"await s.get('/tea/1'); await s.get('/nothing');\n(await s.get('/count')).text",'3'),on('What worked still works','Opened /tea/2 and /nothing',"const a=await s.get('/tea/2'), b=await s.get('/nothing');\n[a.status, a.text, b.status].join(' ')",'200 Hojicha 404')],
 {'app.js':`import http from 'node:http';

const teas = { 1: { name: 'Sencha' }, 2: { name: 'Hojicha' } };
let count = 0;

http.createServer((req, res) => {
  count++;
  const url = new URL(req.url, 'http://localhost');
  const [, page, id] = url.pathname.split('/');

  if (page === 'hello') return res.end('Hello ' + url.searchParams.get('name'));
  if (page === 'tea') {
    if (!teas[id]) {
      res.statusCode = 404;
      return res.end('No such tea');
    }
    return res.end(teas[id].name);
  }
  if (page === 'count') return res.end(String(count));

  res.statusCode = 404;
  res.end('Not found');
}).listen(3000);
`}),
 'How do you go about finding a bug?','First I make it happen reliably. Then I read the error and the stack trace, and look for the first line in my own code. I make one guess, and test only that, with a breakpoint or a log. If I am lost, I cut the problem in half, or look at what changed last with Git. When I have found the cause, I write a test that fails, then repair it.'),
lesson('Project: Basic Informational Site','Software','Your first complete server: it reads pages from files and sends the right one.',
 [['serve','to send a file as an answer'],['MIME type','says what kind of file it is, such as `text/html`'],['path traversal','an attack with `../` in the address, to read files that were not meant for it'],['stream','data that is sent in pieces, so that it doesn’t all have to be in memory']],
 [['reading files, from Node',node+'en/learn/manipulating-files/reading-files-with-nodejs'],['file types on the web, on MDN',mdn+'Web/HTTP/Guides/MIME_types']],[
 q('A browser believes the header `Content-Type`, not the ending of the address.','You send a page as `text/plain`. What does the visitor see?',['The HTML code as text','The finished page','A download window'],0,'Stylesheets with a wrong type are ignored completely.'),
 q('Never build a file name directly from what someone sends.','Your server reads `\'pages\' + req.url`. Someone asks for `/../.env`. What can happen?',['The browser refuses the address','They get your secrets','Node always blocks such paths'],1,'This is called path traversal. A list of allowed pages is the safest way.'),
 q('A page that says “not found” also needs the right status.','Why isn’t it enough to send the text with 200?',['Browsers hide pages without 404','The text would not be shown','Search engines and programs only look at the number'],2,'A page that says “not found” with 200 is called a soft 404.')],
 server('Build a site with three pages and one for errors.',['Listen on port 8080.','`/` sends `pages/index.html`, `/about` sends `pages/about.html`, and `/contact-me` sends `pages/contact-me.html`.','Read the files with `readFile` from `node:fs/promises`. The type is `text/html`.','For every other address, send `pages/404.html` with the status 404.','Nobody may get another file, such as `.env`, whatever the address is.'],['/about shows the page about us','/cats shows the 404 page'],
 {'index.js':"import http from 'node:http';\nimport { readFile } from 'node:fs/promises';\n",'pages/index.html':'<h1>Home</h1>\n<nav><a href="/about">About</a> <a href="/contact-me">Contact</a></nav>\n','pages/about.html':'<h1>About us</h1>\n<p>We make tea.</p>\n','pages/contact-me.html':'<h1>Contact</h1>\n<p>Write to us.</p>\n','pages/404.html':'<h1>This page does not exist</h1>\n<a href="/">Back home</a>\n'},'An object can say which address belongs to which file: { \'/\': \'index.html\', … }.',
 [on('Home','Opened /',"const r=await s.get('/');\n[r.status, r.type, r.text.match(/<h1>(.*)<\\/h1>/)?.[1]].join(' ')",'200 text/html Home'),on('The other pages','Opened /about and /contact-me',"const a=await s.get('/about'), b=await s.get('/contact-me');\n[a, b].map(r => r.status + ' ' + r.text.match(/<h1>(.*)<\\/h1>/)?.[1]).join(', ')",'200 About us, 200 Contact'),on('Not found','Opened /cats',"const r=await s.get('/cats');\n[r.status, r.type, r.text.match(/<h1>(.*)<\\/h1>/)?.[1]].join(' ')",'404 text/html This page does not exist'),by('It reads the files','Changed about.html, then opened /about',"const s=await start({files:{'pages/about.html':'<h1>New text</h1>'}});\n(await s.get('/about')).text",'<h1>New text</h1>'),by('Secrets stay secret','Asked for /../.env and similar addresses',"const s=await start({files:{'.env':'SECRET=1'}}), seen=[];\nfor (const p of ['/../.env', '/.env', '/%2e%2e/.env', '/about/../../.env']) seen.push((await s.get(p)).text);\nseen.some(t => t.includes('SECRET')) ? 'someone read .env' : 'nobody can read .env'",'nobody can read .env'),on('Port 8080','Looked at the port',"s.servers.at(-1)?.port",8080)],
 {'index.js':`import http from 'node:http';
import { readFile } from 'node:fs/promises';

const pages = {
  '/': 'index.html',
  '/about': 'about.html',
  '/contact-me': 'contact-me.html',
};

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const page = pages[pathname];
  const html = await readFile('pages/' + (page ?? '404.html'), 'utf8');
  res.writeHead(page ? 200 : 404, { 'Content-Type': 'text/html' });
  res.end(html);
});

server.listen(8080);
`},{preview:'/',home:['Install Node from nodejs.org, and make a folder with these files. Add `package.json` with `npm init -y`, and write `"type": "module"` in it.','Start it with `node --watch index.js`, and open localhost:8080.','Write your own three pages, for example about yourself.','Put it on GitHub, with a README that says how to start it.']}),
 'What is path traversal, and how do you prevent it?','Someone puts ../ into an address, and my server reads a file outside of the folder that I meant, such as .env. I prevent it by never building a path directly from user input. A list of allowed files is safest. Otherwise, I resolve the full path and check that it is still inside my folder. Express’s static middleware already does that.'),
lesson('Environment Variables','Software','The same code runs on your computer and on the server. Only its settings are different.',
 [['environment variable','a named text that a program gets from outside when it starts'],['`.env`','a file with such settings, for your own computer'],['secret','a setting that nobody else may see, such as a password'],['`NODE_ENV`','says whether the program runs in `development`, `test` or `production`']],
 [['environment variables, from Node',node+'en/learn/command-line/how-to-read-environment-variables-from-nodejs'],['configuration, in The Twelve-Factor App','https://12factor.net/config']],[
 q('Addresses, ports and passwords change from place to place, so they don’t belong in the code.','You pushed a password to GitHub by mistake, and deleted it in the next commit. Is it safe now?',['Yes, the file is gone','Yes, if the repository is small','No, change the password'],2,'It is still in the history, and programs search GitHub for such things all the time.'),
 sv('In Node, you find them in `process.env`. Every value is text.',"console.log(process.env.DEBUG ? 'on' : 'off');",'The program is started with DEBUG=false. What does it print?',['on','off','undefined'],0,'The text `\'false\'` isn’t empty, so it is truthy. Compare: `process.env.DEBUG === \'true\'`.',"const s=begin({env:{DEBUG:'false'}});\n(await s.record(()=>s.start())).join('\\n')"),
 q('`node --env-file=.env app.js` reads the file, and so does the package dotenv. `.env` belongs in `.gitignore`.','How does a new colleague know which settings are needed?',['From an email with all passwords','From .env.example, with names but without real values','From the error messages in production'],1,'This file may be in Git.'),
 q('If something important is missing, stop at once with a clear message.','Why not simply go on?',['The error would come later, in a place that hides the cause','Node doesn’t start with empty settings','Settings can’t be checked'],0,'“DATABASE_URL is missing” at the start is better than a strange error at night.')],
 server('Write the file that reads and checks all settings.',['Work in `config.js`. Export an object `config`.','`config.port`: `PORT` as a number. If it is missing, 3000.','`config.databaseUrl`: `DATABASE_URL`. If it is missing or empty, throw an error with the text `DATABASE_URL is missing`.','`config.debug`: `true` only if `DEBUG` is the text `true`, otherwise `false`.','`config.isProduction`: `true` if `NODE_ENV` is `production`.'],['With PORT=8080, config.port is the number 8080','Without DATABASE_URL, the program stops with a clear message'],
 {'config.js':'export const config = {\n};\n','app.js':"import 'dotenv/config';\nimport http from 'node:http';\nimport { config } from './config.js';\n\nhttp.createServer((req, res) => {\n  res.end(JSON.stringify(config));\n}).listen(config.port);\n",'.env':'DATABASE_URL=postgres://localhost/shop\nDEBUG=true\n'},'Number(process.env.PORT) makes a number. For the default value, think of the difference between a missing and an empty text.',
 [by('The values from .env','Started it with the .env file that you see',"const s=await start();\n(await s.get('/')).json()",{port:3000,databaseUrl:'postgres://localhost/shop',debug:true,isProduction:false}),by('Values from the server win','Started it with PORT=8080, DEBUG=false and NODE_ENV=production',"const s=await start({env:{PORT:'8080',DEBUG:'false',NODE_ENV:'production'}});\nconst c=(await s.get('/')).json();\n[c.port, typeof c.port, c.debug, c.isProduction].join(' ')",'8080 number false true',g=>g.includes('string')?'PORT is still text.':g.includes('true true')?'The text “false” is truthy.':''),by('Something is missing','Started it without DATABASE_URL',"let said='it started anyway';\ntry { await start({files:{'.env':''}}); } catch (e) { said=e.message; }\nsaid",'DATABASE_URL is missing'),by('Something is empty','Started it with an empty DATABASE_URL',"let said='it started anyway';\ntry { await start({files:{'.env':'DATABASE_URL='}}); } catch (e) { said=e.message; }\nsaid",'DATABASE_URL is missing')],
 {'config.js':`const { PORT, DATABASE_URL, DEBUG, NODE_ENV } = process.env;

if (!DATABASE_URL) throw new Error('DATABASE_URL is missing');

export const config = {
  port: Number(PORT || 3000),
  databaseUrl: DATABASE_URL,
  debug: DEBUG === 'true',
  isProduction: NODE_ENV === 'production',
};
`},{fixed:['app.js']}),
 'How do you handle configuration and secrets?','Everything that differs between places comes from environment variables: the port, the database address, keys. On my computer, they are in a .env file that isn’t in Git, and a .env.example lists the names. On the server, the hosting service sets them. I read and check them in one file at the start, so a missing one stops the program with a clear message. If a secret gets out, I replace it.'),
lesson('Introduction to Frameworks','Software','What does a framework really do? Build a tiny one, and you will understand Express and most others.',
 [['framework','code that calls yours, and gives the program its structure'],['library','code that you call yourself'],['middleware','a function that runs between the request and the answer'],['`next`','passes the request on to the next function'],['routing','choosing the right function for a method and an address']],
 [['server-side frameworks, on MDN',mdn+'Learn_web_development/Extensions/Server-side/First_steps/Web_frameworks'],['middleware, from Express',ex+'guide/using-middleware.html']],[
 q('With a library, you call it. With a framework, it calls you: you hand over functions, and it decides when they run.','Which one is a framework by this description?',['A package that formats dates','Express, which calls your function for an address','A package that calculates hashes'],1,'React is somewhere in between: it calls your components, but leaves the rest to you.'),
 q('Middleware functions stand in a row. Each one can change the request, answer it, or call `next()`.','A middleware neither answers nor calls `next()`. What happens?',['The next one runs anyway','The server stops with an error','The request hangs, without any answer'],2,'The framework can’t know that you are finished.'),
 q('The order is the order in which you wrote them.','You check the login in a middleware. Where does it go?',['Before the routes it should protect','After all the routes','In a file of its own, the place doesn’t matter'],0,'What stands before it isn’t protected.'),
 q('A framework saves work, but it also decides things for you.','What is a good reason for Express in a new project?',['It is the only one for Node','It is small, well known, and has many ready-made parts','It needs no updates'],1,'Others are Fastify, NestJS and Next.js. Say why you chose one: that is what interviewers want to hear.')],
 server('Write a tiny Express of your own.',['Work in `framework.js`. Export the function `createApp()`. It returns an object with `use`, `get` and `listen`.','`use(fn)` adds a middleware, and `get(path, fn)` adds a function for `GET` with exactly this address, without what follows the `?`.','For each request, call the matching functions in the order in which they were added, with `(req, res, next)`. The next one only runs when `next()` is called.','If nobody is left, answer with the status 404 and `Not found`.','`listen(port)` starts a server with `node:http`.'],['/ gives “Hello, visitor 1”','/secret without ?key=tea gives 401'],
 {'framework.js':"import http from 'node:http';\n\nexport function createApp() {\n}\n",'app.js':`import { createApp } from './framework.js';

const app = createApp();
let visitors = 0;

app.use((req, res, next) => {
  visitors++;
  req.visitor = visitors;
  next();
});

app.get('/', (req, res) => {
  res.end('Hello, visitor ' + req.visitor);
});

app.use((req, res, next) => {
  if (req.url.endsWith('?key=tea')) return next();
  res.statusCode = 401;
  res.end('No key');
});

app.get('/secret', (req, res) => {
  res.end('The secret is tea');
});

app.listen(3000);
`},'Keep one list for both kinds: { path, fn }. For each request, a function next() looks for the next entry that fits, and calls it.',
 [on('A route','Opened /',"(await s.get('/')).text",'Hello, visitor 1'),on('Middleware runs first','Opened / twice',"await s.get('/');\n(await s.get('/')).text",'Hello, visitor 2'),on('A middleware can stop it','Opened /secret without a key',"const r=await s.get('/secret');\nr.status + ' ' + r.text",'401 No key'),on('With next, it goes on','Opened /secret?key=tea',"const r=await s.get('/secret?key=tea');\nr.status + ' ' + r.text",'200 The secret is tea'),on('Nobody is left','Opened /nothing?key=tea',"const r=await s.get('/nothing?key=tea');\nr.status + ' ' + r.text",'404 Not found'),on('Only GET','Sent a POST to /secret?key=tea',"(await s.send('POST /secret?key=tea')).status",404),by('Two apps don’t share anything','Created a second, empty app',"const s=await start(), { createApp }=await s.load('./framework.js');\ncreateApp().listen(4000);\n(await s.get('/')).status",404,'Create the list inside createApp.')],
 {'framework.js':`import http from 'node:http';

export function createApp() {
  const layers = [];

  function handle(req, res) {
    const path = req.url.split('?')[0];
    let index = 0;

    function next() {
      const layer = layers[index++];
      if (!layer) {
        res.statusCode = 404;
        return res.end('Not found');
      }
      const fits = !layer.path || (req.method === 'GET' && layer.path === path);
      if (!fits) return next();
      layer.fn(req, res, next);
    }

    next();
  }

  return {
    use: fn => layers.push({ fn }),
    get: (path, fn) => layers.push({ path, fn }),
    listen: port => http.createServer(handle).listen(port),
  };
}
`},{fixed:['app.js']}),
 'What is middleware?','A function that runs between the request and the final answer. It gets the request, the response and next. It can change something, answer by itself, or pass on with next. They run in the order in which I add them. Typical uses are logging, reading the body, checking the login and handling errors. Express is basically a list of such functions.')
];
export const serverLessons=[...lessons,...expressLessons,...apiLessons];
