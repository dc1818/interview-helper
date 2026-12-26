// Web development lessons, written for this site to match the course's topics in order.
// A step shows code and asks what it prints; tests run every example to confirm the marked answer.
import {reactLessons} from './react-lessons-data.js';
const p=(say,code,options,answer,because)=>({say,code,options,answer,because});
const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
const lesson='https://www.theodinproject.com/lessons/',mdn='https://developer.mozilla.org/en-US/docs/';
export const webLessons=[
{title:'Factory Functions and the Module Pattern',url:lesson+'node-path-javascript-factory-functions-and-the-module-pattern',more:mdn+'Web/JavaScript/Guide/Closures',
 why:'Make objects that keep their inner details to themselves.',
 steps:[
  p('A variable made with let or const lives only inside the nearest curly braces. That area is its scope. A variable inside the braces can share a name with one outside without touching it.',
`let mood = 'calm';
if (true) {
  let mood = 'busy';
}
console.log(mood);`,['busy','calm','undefined'],1,'The inner mood is a separate variable. It is gone once the braces close.'),
  p('A function remembers the variables around the place it was written, even after the outer function has finished. That is a closure. Each call to the outer function makes a fresh set.',
`function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}
const a = makeCounter();
const b = makeCounter();
a();
a();
console.log(a(), b());`,['3 1','4 4','1 1'],0,'a and b each remember their own count. a has run three times, b once.'),
  p('A factory function is a normal function that builds and returns an object. Whatever you leave out of the returned object stays private.',
`function createPlayer(name) {
  let score = 0;
  return {
    name,
    win() { score += 1; },
    getScore() { return score; },
  };
}
const mia = createPlayer('Mia');
mia.win();
console.log(mia.score, mia.getScore());`,['1 1','undefined 1','0 1'],1,'score is not on the object, so mia.score is undefined. Only win and getScore can reach it.'),
  p('If you need exactly one such object, wrap the factory in brackets and call it straight away. This is the module pattern.',
`const cart = (() => {
  const items = [];
  return {
    add: item => { items.push(item); },
    count: () => items.length,
  };
})();
cart.add('tea');
cart.add('rice');
console.log(cart.count(), typeof cart.items);`,['2 object','0 undefined','2 undefined'],2,'The function ran once and handed back add and count. The items array stays hidden inside.')],
 task:{goal:'Write createAccount(owner). It returns an object with owner, deposit(amount) and getBalance(). The balance starts at 0, can’t be changed from outside, and ignores deposits of zero or less.',
  files:{'account.js':`function createAccount(owner) {
  // Keep the balance private, then return the object.
}
`},hint:'Make the balance with let inside the function. Return an object whose methods use it, but don’t put the balance itself on the object.',
  checks:[['Keeps the owner’s name',`return createAccount('Ana').owner==='Ana'`],['Starts at 0',`return createAccount('Ana').getBalance()===0`],['Adds deposits together',`const a=createAccount('Ana');a.deposit(20);a.deposit(5);return a.getBalance()===25||'After 20 and 5 the balance was '+a.getBalance()`],['Ignores zero and negative amounts',`const a=createAccount('Ana');a.deposit(10);a.deposit(-4);a.deposit(0);return a.getBalance()===10||'The balance became '+a.getBalance()`],['The balance can’t be changed from outside',`const a=createAccount('Ana');a.deposit(10);for(const k of Object.keys(a))if(typeof a[k]==='number')a[k]=999;a.balance=999;return a.getBalance()===10||'Changing a property changed the balance.'`],['Two accounts don’t share money',`const a=createAccount('Ana'),b=createAccount('Ben');a.deposit(7);return b.getBalance()===0`]],
  solution:`function createAccount(owner) {
  let balance = 0;
  return {
    owner,
    deposit(amount) {
      if (amount > 0) balance += amount;
    },
    getBalance() {
      return balance;
    },
  };
}`},
 question:'What is a closure, and how does it keep the balance private?',answer:'A closure is a function together with the variables around where it was written. deposit and getBalance remember balance, but it is not on the returned object, so no other code can reach it.'},

{title:'Classes',url:lesson+'node-path-javascript-classes',more:mdn+'Web/JavaScript/Reference/Classes',
 why:'Describe one kind of thing once, then make as many as you need.',
 steps:[
  p('A class describes what each object has and can do. new makes one object and runs the constructor. Inside, this means the object being made or used.',
`class Dog {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return this.name + ' says woof';
  }
}
const rex = new Dog('Rex');
console.log(rex.speak());`,['Rex says woof','Dog says woof','undefined says woof'],0,'rex is on the left of the dot, so this is rex.'),
  p('A getter looks like a plain property but runs a function when you read it. It is useful for values worked out from others.',
`class Box {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  get area() {
    return this.width * this.height;
  }
}
const box = new Box(2, 3);
box.width = 10;
console.log(box.area);`,['6','30','A function'],1,'The getter runs each time, so it uses the new width. Notice there are no brackets after area.'),
  p('extends makes a class based on another. super(...) runs the parent’s constructor, and super.method() uses the parent’s version of a method.',
`class Animal {
  move() { return 'walks'; }
}
class Bird extends Animal {
  move() { return super.move() + ' and flies'; }
}
console.log(new Bird().move());`,['walks','and flies','walks and flies'],2,'Bird has its own move, which asks the parent for its answer first.'),
  p('A name starting with # is private: only code inside the class can use it. A static method belongs to the class itself, not to each object.',
`class Ticket {
  #price = 10;
  static currency() { return 'USD'; }
  total(count) { return this.#price * count; }
}
const ticket = new Ticket();
console.log(ticket.total(3), Ticket.currency(), ticket.currency);`,['30 USD undefined','30 USD USD','undefined USD undefined'],0,'currency is on Ticket, not on ticket. total may use #price because it is written inside the class.')],
 task:{goal:'Write a class Book with a title, a private read state that starts as false, a toggle() method, and a getter called status that gives "read" or "not read". Then write AudioBook, based on Book, which also takes minutes.',
  files:{'book.js':`class Book {
  // title, a private read state, toggle() and get status()
}

class AudioBook extends Book {
  // also has minutes
}
`},hint:'Write #read = false; at the top of Book. In AudioBook’s constructor, call super(title) before using this.',
  checks:[['A book has its title',`return new Book('Dune').title==='Dune'`],['Status starts as "not read"',`const s=new Book('Dune').status;return s==='not read'||'status was '+(typeof s==='function'?'a function, so it needs the word get':JSON.stringify(s))`],['toggle() changes the status, and changes it back',`const b=new Book('Dune');b.toggle();const one=b.status;b.toggle();return one==='read'&&b.status==='not read'`],['The read state is private',`return Object.keys(new Book('Dune')).every(k=>k==='title')||'Other code can see: '+Object.keys(new Book('Dune')).join(', ')`],['An audiobook is also a book, with minutes',`const a=new AudioBook('Emma',90);a.toggle();return a instanceof Book&&a.title==='Emma'&&a.minutes===90&&a.status==='read'`]],
  solution:`class Book {
  #read = false;
  constructor(title) {
    this.title = title;
  }
  toggle() {
    this.#read = !this.#read;
  }
  get status() {
    return this.#read ? 'read' : 'not read';
  }
}

class AudioBook extends Book {
  constructor(title, minutes) {
    super(title);
    this.minutes = minutes;
  }
}`},
 question:'When would you choose a class, and when a factory function?',answer:'Both make objects. A class suits many objects of one kind, especially with inheritance, and its methods are shared. A factory avoids this and new, and hides data with closures. Many teams simply follow whichever style the project already uses.'},

{title:'ES6 Modules',url:lesson+'javascript-es6-modules',more:mdn+'Web/JavaScript/Guide/Modules',
 why:'Split code into files that share only what they choose to.',
 steps:[
  q('Each file is its own module. Nothing leaves it unless you export it, and other files import what they need by name.','Which names can another file import?',['taxRate and addTax','Only addTax','Everything in the file'],1,'Only addTax has the word export. taxRate stays private to the file.',
`const taxRate = 0.1;

export function addTax(price) {
  return price + price * taxRate;
}`),
  q('A file can also have one default export. You import it without curly braces and may call it anything. Named exports need braces and the exact name.','user.js has a default export and a named export called isAdmin. Which line imports both?',["import { User, isAdmin } from './user.js';","import User, { isAdmin } from './user.js';","import User, isAdmin from './user.js';"],1,'The default comes first without braces. Named ones go inside braces.'),
  q('A browser only treats a script as a module if you say so. You load the main file, and it fetches the ones it imports. Modules also need a web server: opening the page straight from a folder is blocked.','Which tag starts the app?',['<script src="main.js"></script>','<script type="import" src="main.js"></script>','<script type="module" src="main.js"></script>'],2,'type="module" turns on import and export, and waits for the page to be ready.'),
  q('Older Node code uses a different system called CommonJS: require(...) to bring things in and module.exports to share them. You will still meet it in many projects.','Which line is CommonJS?',["const fs = require('fs');","import fs from 'fs';","export default fs;"],0,'require is CommonJS. import and export are the newer standard, which works in browsers and in Node.')],
 task:{modules:true,goal:'Fill in both files. prices.js exports a function called addTax (10% on top) and a default function that turns a number into text such as "$5.50". main.js imports both and exports a function called label(price), which gives the price with tax as text.',
  files:{'prices.js':`function addTax(price) {
  return price * 1.1;
}

function format(amount) {
  return '$' + amount.toFixed(2);
}
`,'main.js':`// Import from './prices.js', then finish label.

export function label(price) {

}
`},hint:'Put export in front of function addTax and export default in front of function format. In main.js: import format, { addTax } from \'./prices.js\';',
  checks:[['prices.js exports addTax',`const m=await load('./prices.js');return Math.abs(m.addTax(10)-11)<1e-9`],['prices.js has a default export',`const m=await load('./prices.js');return typeof m.default==='function'&&m.default(5.5)==='$5.50'`],['main.js imports from prices.js',`return /import[^;]*from\\s+['"]\\.\\/prices\\.js['"]/.test(files['main.js'])`],['label(10) gives "$11.00"',`const m=await load('./main.js'),r=m.label(10);return r==='$11.00'||'label(10) gave '+JSON.stringify(r)`]],
  solution:{'prices.js':`export function addTax(price) {
  return price * 1.1;
}

export default function format(amount) {
  return '$' + amount.toFixed(2);
}`,'main.js':`import format, { addTax } from './prices.js';

export function label(price) {
  return format(addTax(price));
}`}},
 question:'What is the difference between a named export and a default export?',answer:'A file can have many named exports, imported in curly braces by their exact name. It can have one default export, imported without braces under any name you like.'},

{title:'npm',url:lesson+'node-path-javascript-npm',more:'https://docs.npmjs.com/cli/configuring-npm/package-json',
 why:'Use other people’s code, and let anyone set up your project with one command.',
 steps:[
  q('npm downloads packages (other people’s code) and records what your project uses in a file called package.json. The downloaded code goes in a folder called node_modules.','A teammate gets your project without node_modules. What should they run?',['npm install','npm start','npm init'],0,'npm install reads package.json and downloads everything listed there. That is why node_modules is not put in Git.'),
  q('Dependencies are packages your finished app needs. Dev dependencies are tools you only need while building it, such as test runners.','You are adding Jest, which runs your tests. Which command fits?',['npm install jest','npm install --save-dev jest','npm install --global jest'],1,'Visitors to your site never need Jest, so it is a dev dependency.'),
  q('A version has three numbers: big change, new feature, small fix. A ^ in front allows newer features and fixes, but not the next big change.','With "^2.3.0", which version may npm install?',['3.0.0','2.2.9','2.9.1'],2,'2.9.1 is newer and still version 2. Version 3 might break your code, so ^ leaves it out.'),
  q('The scripts part of package.json gives short names to commands. A file called package-lock.json records the exact versions installed, so everyone gets the same ones.','package.json has "scripts": { "build": "webpack" }. How do you run it?',['npm build','npm run build','node build'],1,'Use npm run and the name. A few, such as npm test and npm start, work without the word run.')],
 task:{text:true,goal:'Finish this package.json. The app itself uses date-fns version ^4.1.0. Jest version ^29.7.0 is only for testing. Running npm test should run the command jest.',
  files:{'package.json':`{
  "name": "study-timer",
  "version": "1.0.0",
  "scripts": {
  }
}
`},hint:'You need three things: "test": "jest" inside scripts, then "dependencies": { ... } and "devDependencies": { ... }. Put a comma between parts, but not after the last one.',
  checks:[['The file is valid JSON',`JSON.parse(files['package.json']);return true`],['date-fns is a dependency',`return JSON.parse(files['package.json']).dependencies?.['date-fns']==='^4.1.0'`],['jest is only a dev dependency',`const j=JSON.parse(files['package.json']);return j.devDependencies?.jest==='^29.7.0'&&!j.dependencies?.jest`],['npm test runs jest',`return JSON.parse(files['package.json']).scripts?.test==='jest'`]],
  solution:`{
  "name": "study-timer",
  "version": "1.0.0",
  "scripts": {
    "test": "jest"
  },
  "dependencies": {
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "jest": "^29.7.0"
  }
}`},
 question:'Why do we commit package.json and package-lock.json but not node_modules?',answer:'package.json lists what the project needs and the lock file records exact versions, so npm install can rebuild node_modules anywhere. node_modules is huge and can differ between computers.'},

{title:'JSON',url:lesson+'node-path-javascript-json',more:mdn+'Learn_web_development/Core/Scripting/JSON',
 why:'JSON is how programs send data to each other as text.',
 steps:[
  p('JSON is text that looks like a JavaScript object. JSON.parse turns the text into real data. JSON.stringify turns data into text.',
`const text = '{"name":"Aki","level":38}';
const user = JSON.parse(text);
console.log(typeof text, user.level + 1);`,['object 39','string 39','string 381'],1,'text is a string until you parse it. Then level is a real number, so 1 can be added.'),
  q('JSON is stricter than JavaScript. Names and text need double quotes, comments are not allowed, and there is no comma after the last item.','Which of these is valid JSON?',["{ 'name': 'Aki' }",'{ "name": "Aki", }','{ "name": "Aki" }'],2,'The first uses single quotes and the second has an extra comma. JSON.parse would throw an error on both.'),
  p('Not everything survives. Functions and undefined are left out, and dates become text.',
`const task = {
  title: 'Study',
  done: undefined,
  start() {},
};
console.log(JSON.stringify(task));`,['{"title":"Study"}','{"title":"Study","done":undefined}','{"title":"Study","done":null}'],0,'done is undefined and start is a function, so neither is included.'),
  p('Text from outside may be broken. JSON.parse then throws an error, which stops your program unless you catch it.',
`let settings = { theme: 'dark' };
try {
  settings = JSON.parse('{ theme: light }');
} catch (error) {
  console.log(error.name);
}
console.log(settings.theme);`,['light','SyntaxError\nlight','SyntaxError\ndark'],2,'The parse failed before settings could change, so the old value is still there.')],
 task:{goal:'Write loadSettings(text). It returns the settings from the JSON text, with any missing ones filled in from defaults. If the text is broken or empty, it returns the defaults. Don’t change the defaults object itself.',
  files:{'settings.js':`const defaults = { theme: 'dark', lessons: 10 };

function loadSettings(text) {

}
`},hint:'Return { ...defaults, ...JSON.parse(text) } inside try. In catch, return a copy of defaults.',
  checks:[['Reads saved settings',`const s=loadSettings('{"theme":"light","lessons":5}');return s.theme==='light'&&s.lessons===5`],['Fills in what is missing',`const s=loadSettings('{"lessons":3}');return s.theme==='dark'&&s.lessons===3`],['Broken text gives the defaults',`const s=loadSettings('{ oops');return s.theme==='dark'&&s.lessons===10`],['Empty text gives the defaults',`return loadSettings('').lessons===10`],['The defaults are never changed',`const s=loadSettings('');s.lessons=99;loadSettings('{"theme":"light"}');return defaults.lessons===10&&defaults.theme==='dark'||'defaults was changed. Return a copy.'`]],
  solution:`const defaults = { theme: 'dark', lessons: 10 };

function loadSettings(text) {
  try {
    return { ...defaults, ...JSON.parse(text) };
  } catch (error) {
    return { ...defaults };
  }
}`},
 question:'What is the difference between a JavaScript object and JSON?',answer:'An object is live data in your program and can hold functions. JSON is only text, with stricter rules, used to store or send data. JSON.stringify and JSON.parse convert between them.'},

{title:'Asynchronous Code',url:lesson+'node-path-javascript-asynchronous-code',more:mdn+'Learn_web_development/Extensions/Async_JS/Promises',
 why:'Let slow things happen without freezing the page.',
 steps:[
  p('JavaScript does one thing at a time. Slow work is handed off, and a function you gave (a callback) runs later, once the current code has finished.',
`console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');`,['A\nB\nC','A\nC\nB','B\nA\nC'],1,'Even with 0 milliseconds, the callback waits until the running code is done.'),
  p('A promise stands for a result that isn’t here yet. It ends up either fulfilled with a value or rejected with an error. .then(...) says what to do with the value.',
`const order = Promise.resolve('tea');
order.then(drink => console.log(drink));
console.log('waiting');`,['tea\nwaiting','waiting\ntea','waiting'],1,'.then always runs later, even when the value is already there.'),
  p('.then gives back a new promise, so steps can be chained. Whatever you return goes to the next step.',
`Promise.resolve(2)
  .then(n => n * 5)
  .then(n => { n + 1; })
  .then(n => console.log(n));`,['11','10','undefined'],2,'The middle step has curly braces but no return, so the next step gets undefined. This is a very common bug.'),
  p('If any step fails, the chain skips ahead to .catch. One .catch at the end covers every step before it.',
`Promise.resolve('start')
  .then(() => { throw new Error('no network'); })
  .then(() => console.log('saved'))
  .catch(error => console.log(error.message));`,['saved','no network','start'],1,'The error jumped over "saved" and landed in .catch.')],
 task:{goal:'Write wait(ms, value): it returns a promise that gives value after ms milliseconds. Then write greet(): use wait and .then to return a promise that gives "Hello, Aki" after 20 milliseconds.',
  files:{'wait.js':`function wait(ms, value) {
  // return new Promise(...)
}

function greet() {
  // wait for 'Aki', then build the greeting
}
`},hint:'return new Promise(resolve => setTimeout(() => resolve(value), ms)); For greet: return wait(20, \'Aki\').then(name => ...);',
  checks:[['wait returns a promise',`return wait(1,1) instanceof Promise`],['It gives back the value',`return await wait(5,'rice')==='rice'`],['It really waits',`const t=Date.now();await wait(60,1);return Date.now()-t>=50||'It finished after '+(Date.now()-t)+' ms'`],['greet gives "Hello, Aki"',`const r=await greet();return r==='Hello, Aki'||'greet gave '+JSON.stringify(r)`]],
  solution:`function wait(ms, value) {
  return new Promise(resolve => {
    setTimeout(() => resolve(value), ms);
  });
}

function greet() {
  return wait(20, 'Aki').then(name => 'Hello, ' + name);
}`},
 question:'Why are promises often easier to work with than nested callbacks?',answer:'With callbacks, each step sits inside the one before, and every level handles its own errors. Promises chain one after another, pass values along, and one catch at the end handles errors from any step.'},

{title:'Working with APIs',url:lesson+'node-path-javascript-working-with-apis',more:mdn+'Web/API/Fetch_API/Using_Fetch',
 why:'Get real data from another server into your page.',
 steps:[
  q('An API is a set of addresses a server answers with data, usually JSON. Extra details go after a ? as name=value pairs, joined with &.','Which address asks for 5 results about cats?',['/search/cats/5?','/search?q=cats&limit=5','/search&q=cats?limit=5'],1,'One ? starts the details, and & separates them. If the text comes from a user, wrap it in encodeURIComponent so spaces and symbols are safe.'),
  q('fetch(address) gives a promise for a response. The response is only the envelope: response.json() opens it, and that is a promise too.','What does the second .then receive?',['The response','The text of the page','The data as a JavaScript object'],2,'The first step returns response.json(), so the next step gets the finished data.',
`fetch('/api/users/7')
  .then(response => response.json())
  .then(result => console.log(result));`),
  q('fetch only rejects when no answer arrives at all. A "404 not found" is still an answer, so you must check response.ok yourself.','The server answers 404 and your code never checks response.ok. What happens?',['Your code carries on as if it worked','fetch rejects and .catch runs','The page reloads'],0,'That is why nearly every fetch is followed by: if (!response.ok) throw new Error(...).'),
  q('Some APIs need a key, which works like a password for your app. Anything in your page’s code can be read by every visitor.','Where should a secret key live?',['In a const at the top of the page’s script','In a comment in the HTML','On your own server, which calls the API for you'],2,'Code sent to the browser is public, and so is a public GitHub repository. Keep secrets on a server.')],
 task:{goal:'Write getUser(id) using fetch and .then. Ask for "/api/users/" plus the id. Return only { name, city } from the data. If the response is not ok, throw an error saying "User not found". A practice server is built in: users 1 and 2 exist.',
  setup:`const __asked=[];const fetch=address=>{__asked.push(address);const people={'/api/users/1':{id:1,name:'Aki',address:{city:'Osaka',zip:'530'},admin:true},'/api/users/2':{id:2,name:'Lena',address:{city:'Berlin',zip:'101'},admin:false}},found=people[address];return Promise.resolve({ok:!!found,status:found?200:404,json:()=>Promise.resolve(found||{error:'missing'})})};`,
  files:{'user.js':`function getUser(id) {
  // The data looks like this:
  // { id: 1, name: 'Aki', address: { city: 'Osaka', zip: '530' }, admin: true }
}
`},hint:'return fetch(...).then(response => { if (!response.ok) throw new Error(\'User not found\'); return response.json(); }).then(data => ({ ... })); The city is at data.address.city.',
  checks:[['Asks for the right address',`await getUser(1);return __asked.at(-1)==='/api/users/1'||'It asked for '+__asked.at(-1)`],['Gives the name and city',`const u=await getUser(2);return u?.name==='Lena'&&u?.city==='Berlin'||'It gave '+JSON.stringify(u)`],['Leaves out everything else',`return Object.keys(await getUser(1)).sort().join()==='city,name'`],['A missing user is an error',`try{await getUser(99)}catch(e){return e.message==='User not found'||'The message was: '+e.message}return 'No error was thrown for user 99.'`]],
  solution:`function getUser(id) {
  return fetch('/api/users/' + id)
    .then(response => {
      if (!response.ok) throw new Error('User not found');
      return response.json();
    })
    .then(data => ({ name: data.name, city: data.address.city }));
}`},
 question:'Your fetch code never shows an error, even when the server says 404. Why?',answer:'fetch only rejects when no response arrives, such as a network failure. A 404 or 500 is still a response, so the code must check response.ok and throw an error itself.'},

{title:'Async and Await',url:lesson+'node-path-javascript-async-and-await',more:mdn+'Web/JavaScript/Reference/Statements/async_function',
 why:'Write waiting code that reads from top to bottom.',
 steps:[
  p('An async function always returns a promise, even if you return a plain value.',
`async function getNumber() {
  return 7;
}
const result = getNumber();
console.log(result instanceof Promise, await result);`,['false 7','true 7','true undefined'],1,'Calling it gives a promise. await takes the value out.'),
  p('await pauses only the async function it is in. The code that called it keeps going.',
`async function work() {
  console.log('start');
  await null;
  console.log('end');
}
work();
console.log('outside');`,['start\nend\noutside','outside\nstart\nend','start\noutside\nend'],2,'work runs until its first await, then steps aside so the rest can continue.'),
  p('Errors from awaited promises can be caught with ordinary try and catch.',
`async function load() {
  throw new Error('offline');
}
try {
  await load();
  console.log('loaded');
} catch (error) {
  console.log('Sorry: ' + error.message);
}`,['Sorry: offline','loaded','offline'],0,'await turns the rejected promise into a thrown error, so catch gets it.'),
  q('Two awaits in a row wait one after the other. If the jobs don’t need each other, start them together with Promise.all.','Each job takes one second. How long does this take?',['About 2 seconds','About 1 second','No time at all'],1,'Both start at once, and Promise.all waits for the slower one.',
`const [user, posts] = await Promise.all([
  getUser(),
  getPosts(),
]);`)],
 task:{goal:'Write the async function loadHome(). Get the user and the posts at the same time, using getUser() and getPosts(), which are provided and return promises. Return { name, postCount }. If either one fails, return { name: "Guest", postCount: 0 }.',
  setup:`let __fail=false;const __log=[];const __job=(name,value)=>new Promise((ok,no)=>{__log.push('start '+name);setTimeout(()=>{__log.push('end '+name);__fail===name?no(new Error('failed')):ok(value)},30)});const getUser=()=>__job('user',{id:1,name:'Aki'});const getPosts=()=>__job('posts',['One','Two','Three']);`,
  files:{'home.js':`async function loadHome() {
  // getUser() gives { id: 1, name: 'Aki' }
  // getPosts() gives an array of posts
}
`},hint:'Inside try: const [user, posts] = await Promise.all([getUser(), getPosts()]); Then return the object. In catch, return the guest one.',
  checks:[['Gives the name and number of posts',`const h=await loadHome();return h?.name==='Aki'&&h?.postCount===3||'It gave '+JSON.stringify(h)`],['Starts both at the same time',`__log.length=0;await loadHome();return __log.slice(0,2).every(x=>x.startsWith('start'))&&__log.length===4||'The second job waited for the first.'`],['Shows a guest if the user fails',`__fail='user';const h=await loadHome();__fail=false;return h?.name==='Guest'&&h?.postCount===0`],['Shows a guest if the posts fail',`__fail='posts';const h=await loadHome();__fail=false;return h?.name==='Guest'&&h?.postCount===0`]],
  solution:`async function loadHome() {
  try {
    const [user, posts] = await Promise.all([getUser(), getPosts()]);
    return { name: user.name, postCount: posts.length };
  } catch (error) {
    return { name: 'Guest', postCount: 0 };
  }
}`},
 question:'When should you use Promise.all instead of several awaits?',answer:'Use it when the jobs don’t depend on each other, so they run at the same time. If one needs another’s result, await them in order. Promise.all rejects as soon as any one of them fails.'},

{title:'Project: Weather App',url:lesson+'node-path-javascript-weather-app',more:mdn+'Learn_web_development/Core/Scripting/Network_requests',
 why:'Put fetch, async code and the page together in one small app.',
 steps:[
  q('Split the app into small parts: one function gets the data, one keeps only the fields you need, and one draws them on the page.','The weather service renames a field. With this split, what has to change?',['Every function','Only the function that picks out the fields','The HTML'],1,'The rest of the app only sees your own tidy object, so the change stays in one place.'),
  p('Keep one temperature in your data and convert it only when showing it. Celsius is Fahrenheit minus 32, times five ninths.',
`const toCelsius = f => Math.round((f - 32) * 5 / 9);
console.log(toCelsius(32), toCelsius(68));`,['0 20','32 68','0 36'],0,'Converting back and forth would add rounding errors. Keeping the original avoids that.'),
  q('A form reloads the page when it is submitted, which would wipe out your app.','What stops the reload?',['event.stopPropagation()','return true','event.preventDefault()'],2,'Call it first in the submit handler. Listening for submit also makes the Enter key work.')],
 task:{page:true,goal:'Finish app.js. When the form is submitted, get the weather for that place and show it. The button switches between °F and °C. Add the class "cold" to the body below 50°F and remove it otherwise. If the place isn’t found, show "Place not found" in the message.',
  setup:`const __w={tokyo:{resolvedAddress:'Tokyo, Japan',currentConditions:{temp:68,conditions:'Clear',humidity:50}},oslo:{resolvedAddress:'Oslo, Norway',currentConditions:{temp:23,conditions:'Snow',humidity:80}}};window.fetch=address=>{const key=decodeURIComponent(String(address).split('/').pop().split('?')[0]).trim().toLowerCase(),d=__w[key];return Promise.resolve({ok:!!d,status:d?200:400,json:()=>d?Promise.resolve(d):Promise.reject(new Error('Not JSON'))})};`,
  files:{'app.js':`const form = document.querySelector('form');
const place = document.querySelector('#place');
const temp = document.querySelector('#temp');
const message = document.querySelector('#message');
const unit = document.querySelector('#unit');

// A practice weather service knows Tokyo and Oslo.
// fetch('/weather/Tokyo') gives:
// { resolvedAddress: 'Tokyo, Japan',
//   currentConditions: { temp: 68, conditions: 'Clear' } }   temp is in °F

form.addEventListener('submit', async event => {

});
`,'index.html':`<form>
  <label for="search">Place</label>
  <input id="search" placeholder="Try Tokyo or Oslo">
  <button>Show weather</button>
</form>
<h1 id="place"></h1>
<p id="temp"></p>
<p id="message"></p>
<button id="unit" type="button">Switch °F / °C</button>
`,'style.css':`body { font: 18px sans-serif; padding: 20px; background: #3a2f1c; color: #f2ead8; }
body.cold { background: #1c3247; }
#temp { font-size: 40px; margin: 0; }
`},hint:'Keep let weather = null and let celsius = false at the top. Write show(), which fills the page from those two. The submit handler gets the data, saves it in weather and calls show(). The unit button flips celsius and calls show() again.',
  checks:[['Searching for Tokyo shows its name and 68°F',`await __search('Tokyo');const t=document.querySelector('#temp').textContent;return /Tokyo/.test(document.querySelector('#place').textContent)&&/68/.test(t)&&/F/.test(t)||'The temperature shows: '+(t||'nothing')`],['The button switches to 20°C, and back',`const t=document.querySelector('#temp'),b=document.querySelector('#unit');b.click();await wait(10);const c=t.textContent;b.click();await wait(10);return /20/.test(c)&&/C/.test(c)&&/68/.test(t.textContent)||'After switching it shows: '+(c||'nothing')`],['Oslo looks cold, and Tokyo doesn’t',`await __search('Oslo');const cold=document.body.classList.contains('cold');await __search('Tokyo');return cold&&!document.body.classList.contains('cold')`],['An unknown place shows "Place not found"',`await __search('Nowhere');const m=document.querySelector('#message').textContent;return /place not found/i.test(m)||'The message shows: '+(m||'nothing')`],['The message goes away after a good search',`await __search('Nowhere');const before=document.querySelector('#message').textContent;await __search('Oslo');return !!before&&!document.querySelector('#message').textContent.trim()`]],
  solution:`const form = document.querySelector('form');
const place = document.querySelector('#place');
const temp = document.querySelector('#temp');
const message = document.querySelector('#message');
const unit = document.querySelector('#unit');
let weather = null;
let celsius = false;

async function getWeather(name) {
  const response = await fetch('/weather/' + encodeURIComponent(name));
  if (!response.ok) throw new Error('Place not found');
  const data = await response.json();
  return { place: data.resolvedAddress, fahrenheit: data.currentConditions.temp };
}

function show() {
  if (!weather) return;
  const f = weather.fahrenheit;
  place.textContent = weather.place;
  temp.textContent = celsius ? Math.round((f - 32) * 5 / 9) + '°C' : f + '°F';
  document.body.classList.toggle('cold', f < 50);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  message.textContent = '';
  try {
    weather = await getWeather(document.querySelector('#search').value);
    show();
  } catch (error) {
    message.textContent = error.message;
  }
});

unit.addEventListener('click', () => {
  celsius = !celsius;
  show();
});`},
 question:'How did you split up the app, and why?',answer:'One function gets the data and handles errors, and it returns a small object with only what the page needs. Another draws the page from that object. Changes to the service or the design then stay in one place, and each part can be tested alone.'},

{title:'Testing Basics',url:lesson+'node-path-javascript-testing-basics',more:'https://jestjs.io/docs/getting-started',
 why:'Let the computer check your code every time you change it.',
 steps:[
  q('A test runs your code with a known input and says what should come out. In Jest, a popular test tool, test names it and expect checks it.','What does this test say?',['add should be run 5 times','add(2, 3) should give 5','5 should be greater than add'],1,'Read it aloud: expect add of 2 and 3 to be 5.',
`test('adds two numbers', () => {
  expect(add(2, 3)).toBe(5);
});`),
  q('toBe asks if two things are the very same. Two separate arrays with equal contents are not the same array. toEqual compares the contents.','Which check passes?',['expect([1, 2]).toBe([1, 2])','expect([1, 2]).toEqual([2, 1])','expect([1, 2]).toEqual([1, 2])'],2,'Use toBe for numbers and text, and toEqual for arrays and objects.'),
  q('In test-driven development you write the test first and watch it fail. Then you write just enough code to pass, and tidy up while the tests keep you safe.','Why watch the test fail first?',['To prove it can catch the problem','To make it run faster','Jest requires it'],0,'A test that can never fail tells you nothing.'),
  q('Test the edges, where mistakes hide: zero, empty, the exact limit and bad input.','A ticket is free under age 6. Which ages are most worth testing?',['20 and 30','5 and 6','1 and 2'],1,'They sit on each side of the limit, so they catch < written as <=.')],
 task:{tests:true,text:true,goal:'Write the tests for shipping(total). The rules: orders of 50 or more ship free, smaller orders cost 5, and a negative total throws an error. Your tests must pass for the correct version and catch three broken ones.',
  files:{'shipping.test.js':`test('small orders cost 5', () => {
  expect(shipping(20)).toBe(5);
});

// Test an order of exactly 50.
// Test a negative total. To check for an error, use:
// expect(() => shipping(-1)).toThrow();
`},hint:'Exactly 50 should give 0. You need one test for that, one for a negative total, and the one that is already there.',
  setup:`const __good=t=>{if(t<0)throw new Error('Negative total');return t>=50?0:5};const __bad={limit:t=>{if(t<0)throw new Error('x');return t>50?0:5},negative:t=>t>=50?0:5,small:t=>{if(t<0)throw new Error('x');return t>=50?0:6}};`,
  checks:[['Your tests pass on the correct version',`const r=runTests(files['shipping.test.js'],{shipping:__good});return r.total>0&&!r.failed||(r.total?r.results.find(x=>x[1]).join(': '):'No tests found.')`],['They catch free shipping starting at 51',`return runTests(files['shipping.test.js'],{shipping:__bad.limit}).failed>0||'A version that charges for exactly 50 got past your tests.'`],['They catch a missing error for negative totals',`return runTests(files['shipping.test.js'],{shipping:__bad.negative}).failed>0||'A version that accepts -1 got past your tests.'`],['They catch the wrong price for small orders',`return runTests(files['shipping.test.js'],{shipping:__bad.small}).failed>0||'A version that charges 6 got past your tests.'`]],
  solution:`test('small orders cost 5', () => {
  expect(shipping(20)).toBe(5);
});

test('exactly 50 ships free', () => {
  expect(shipping(50)).toBe(0);
});

test('a negative total throws', () => {
  expect(() => shipping(-1)).toThrow();
});`},
 question:'What makes a good test?',answer:'It checks one clear behavior with a known input and result, covers the edges, and fails when that behavior breaks. It tests what the code does rather than how it does it, so tidying the code doesn’t break the test.'},

{title:'Project: Testing Practice',url:lesson+'node-path-javascript-testing-practice',more:'https://jestjs.io/docs/expect',
 why:'Write small functions with tests ready to catch your mistakes.',
 steps:[
  q('The tests for this project are already written, so you work the test-driven way: run them, read the first failure, fix it, and run them again.','All the tests fail. What do you do first?',['Write all five functions, then run them','Make one test pass, then run them again','Change the tests until they pass'],1,'Small steps keep the cause of any new failure obvious.'),
  p('Letters have numbers. charCodeAt gives a letter’s number and String.fromCharCode turns it back. The remainder sign % wraps past the end.',
`const shift = (letter, by) => {
  const place = letter.charCodeAt(0) - 97;
  return String.fromCharCode((place + by) % 26 + 97);
};
console.log(shift('a', 2), shift('z', 1));`,['c {','c z','c a'],2,'z is place 25. Adding 1 gives 26, and 26 % 26 is 0, which is a.')],
 task:{goal:'Write all five. capitalize(text), reverseString(text), calculator with add, subtract, multiply and divide, caesarCipher(text, by), which keeps capitals and leaves other characters alone, and analyzeArray(numbers), which gives { average, min, max, length }.',
  files:{'practice.js':`function capitalize(text) {

}

function reverseString(text) {

}

const calculator = {

};

function caesarCipher(text, by) {

}

function analyzeArray(numbers) {

}
`},hint:'For the cipher, go letter by letter. Lowercase starts at 97 and capitals at 65. If a character isn’t a letter, keep it as it is. Math.min(...numbers) finds the smallest.',
  checks:[['capitalize',`return capitalize('tokyo')==='Tokyo'&&capitalize('')===''||"capitalize('tokyo') gave "+JSON.stringify(capitalize('tokyo'))`],['reverseString',`return reverseString('abc')==='cba'`],['calculator',`return calculator.add(2,3)===5&&calculator.subtract(2,3)===-1&&calculator.multiply(4,3)===12&&calculator.divide(9,2)===4.5`],['caesarCipher wraps from z to a',`const r=caesarCipher('xyz',3);return r==='abc'||"caesarCipher('xyz', 3) gave "+JSON.stringify(r)`],['caesarCipher keeps capitals and punctuation',`const r=caesarCipher('Hello, World!',3);return r==='Khoor, Zruog!'||'It gave '+JSON.stringify(r)`],['analyzeArray',`const r=analyzeArray([1,8,3,4,2,6]);return r.average===4&&r.min===1&&r.max===8&&r.length===6||'It gave '+JSON.stringify(r)`]],
  solution:`function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function reverseString(text) {
  return [...text].reverse().join('');
}

const calculator = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => a / b,
};

function caesarCipher(text, by) {
  return [...text].map(letter => {
    if (!/[a-z]/i.test(letter)) return letter;
    const start = letter === letter.toLowerCase() ? 97 : 65;
    return String.fromCharCode((letter.charCodeAt(0) - start + by) % 26 + start);
  }).join('');
}

function analyzeArray(numbers) {
  const sum = numbers.reduce((total, n) => total + n, 0);
  return {
    average: sum / numbers.length,
    min: Math.min(...numbers),
    max: Math.max(...numbers),
    length: numbers.length,
  };
}`},
 question:'caesarCipher might use a helper that shifts one letter. Should you test that helper directly?',answer:'Usually not. Test the function other code uses. If the helper is wrong, those tests fail too, and you stay free to rewrite the helper without changing any tests.'}
];
webLessons.find(l=>l.task.page).task.setup+=`const __search=async name=>{document.querySelector('#search').value=name;document.querySelector('form').requestSubmit();await new Promise(r=>setTimeout(r,20))};`;
webLessons.push(...reactLessons);
export const solutionFiles=l=>typeof l.task.solution==='string'?{...l.task.files,[Object.keys(l.task.files)[0]]:l.task.solution}:l.task.solution;
