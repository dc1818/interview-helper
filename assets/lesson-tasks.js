// What each exercise asks for, and how it is checked. Starting code, hints and answers are in the lesson data files.
// goal: one sentence. todo: steps in order; a step can be [text, [parts]]. `Backticks` become code.
// example: real code; a test proves every "// value". look: plain lines describing what should happen.
// checks: run is code whose last line is the value we compare with want. did describes it in words when the code itself wouldn't help.
//         ok replaces the comparison ("got" is the value). tip(got) adds advice when the check fails.
const flat=".replace(/\\s+/g,' ').trim()";
const keyCheck=(setup,selector,count)=>setup+`\nconst n=v.el.querySelectorAll('${selector}').length;\n!n?'there is nothing in the list yet':n<${count}?'only '+n+' on the page':warnings.some(w=>/key/.test(w))?'React warned about missing or repeated keys':'no warnings about keys'`;
const missed='every test passed, so the mistake got through',caught='at least one test failed';
const broken=name=>`runTests(files['shipping.test.js'],{shipping:__bad.${name}}).failed>0?'${caught}':'${missed}'`;
const search=name=>`await __search('${name}');\n`,textOf=id=>`document.querySelector('#${id}').textContent`;

export const lessonTasks={
'Factory Functions and the Module Pattern':{
 goal:'Make a small bank account whose balance can’t be changed directly.',
 todo:['Finish the function `createAccount(owner)`. `owner` is a name, such as `\'Ana\'`.',
  'Inside the function, make a variable for the balance. It starts at `0`.',
  ['Return an object with these three things:',['`owner`: the name that was passed in','`deposit(amount)`: adds the amount to the balance. If the amount is 0 or less, it does nothing.','`getBalance()`: returns the balance']],
  'Don’t put the balance itself in the object. Other code should only be able to change it with `deposit`.'],
 example:`const ana = createAccount('Ana');
ana.owner; // "Ana"
ana.getBalance(); // 0
ana.deposit(20);
ana.deposit(-5);
ana.getBalance(); // 20`,
 checks:[
  {name:'The account keeps the owner’s name',run:`const ana = createAccount('Ana');\nana.owner`,want:'Ana'},
  {name:'The balance starts at 0',run:`const ana = createAccount('Ana');\nana.getBalance()`,want:0},
  {name:'Deposits are added together',run:`const ana = createAccount('Ana');\nana.deposit(20);\nana.deposit(5);\nana.getBalance()`,want:25,tip:g=>g==='5'?'The second deposit replaced the first. Add to the balance instead.':''},
  {name:'Deposits of 0 or less are ignored',run:`const ana = createAccount('Ana');\nana.deposit(10);\nana.deposit(-4);\nana.deposit(0);\nana.getBalance()`,want:10,tip:g=>g==='6'?'The −4 was taken off. Only add amounts above 0.':''},
  {name:'The balance can’t be changed from outside',run:`const ana = createAccount('Ana');\nana.deposit(10);\nana.balance = 999;\nfor (const key in ana) {\n  if (typeof ana[key] === 'number') ana[key] = 999;\n}\nana.getBalance()`,want:10,tip:g=>g==='999'?'The balance is a property of the object, so anyone can overwrite it. Use a variable inside createAccount instead.':''},
  {name:'Two accounts have separate balances',run:`const ana = createAccount('Ana');\nconst ben = createAccount('Ben');\nana.deposit(7);\nben.getBalance()`,want:0,tip:g=>g==='7'?'Both accounts use the same variable. Make it inside createAccount, not above it.':''}]},

'Classes':{
 goal:'Describe a book you can mark as read, and an audiobook that builds on it.',
 todo:['In `Book`, write a constructor that takes `title` and saves it as `this.title`.',
  'Give `Book` a private field called `#read`. It starts as `false`.',
  'Write a method `toggle()`. It switches `#read` between `false` and `true`.',
  'Write a getter called `status`. It gives `"read"` when `#read` is true, and `"not read"` when it is false.',
  'In `AudioBook`, write a constructor that takes `title` and `minutes`. Let `Book` handle the title, and save `this.minutes` yourself.'],
 example:`const dune = new Book('Dune');
dune.status; // "not read"
dune.toggle();
dune.status; // "read"
const emma = new AudioBook('Emma', 90);
emma.title; // "Emma"
emma.minutes; // 90`,
 checks:[
  {name:'A book has its title',run:`const dune = new Book('Dune');\ndune.title`,want:'Dune'},
  {name:'The status starts as "not read"',run:`const dune = new Book('Dune');\ndune.status`,want:'not read',tip:g=>g==='a function'?'status is a normal method. Put the word get in front of it.':''},
  {name:'toggle() marks the book as read',run:`const dune = new Book('Dune');\ndune.toggle();\ndune.status`,want:'read'},
  {name:'toggle() again changes it back',run:`const dune = new Book('Dune');\ndune.toggle();\ndune.toggle();\ndune.status`,want:'not read',tip:g=>g==='"read"'?'toggle sets it to true every time. Use ! to switch it.':''},
  {name:'Only the title can be seen from outside',run:`const dune = new Book('Dune');\nObject.keys(dune)`,want:['title'],tip:g=>/read/i.test(g)?'The read state is public. A private field starts with #.':''},
  {name:'An audiobook has a title and minutes',run:`const emma = new AudioBook('Emma', 90);\n[emma.title, emma.minutes]`,want:['Emma',90]},
  {name:'An audiobook can do what a book does',run:`const emma = new AudioBook('Emma', 90);\nemma.toggle();\n[emma instanceof Book, emma.status]`,want:[true,'read']}]},

'ES6 Modules':{
 goal:'Split code over two files, and connect them with export and import.',
 todo:['In `prices.js`, export `addTax` by its name.','In `prices.js`, make `format` the default export.',
  'In `main.js`, import both from `\'./prices.js\'`. Use the tabs above the code to change file.',
  'Finish `label(price)`. It adds tax with `addTax`, turns the result into text with `format`, and returns that text.'],
 example:`label(10); // "$11.00"
label(20); // "$22.00"`,
 checks:[
  {name:'prices.js exports addTax',did:'Imported { addTax } from prices.js and ran addTax(10)',run:`const m = await load('./prices.js');\nm.addTax ? m.addTax(10) : 'there is no export called addTax'`,want:'11 (a tiny rounding difference is fine)',ok:'Math.abs(got-11)<1e-9'},
  {name:'prices.js has a default export',did:'Imported the default export of prices.js and ran it with 5.5',run:`const m = await load('./prices.js');\nm.default ? m.default(5.5) : 'there is no default export'`,want:'$5.50'},
  {name:'main.js imports from prices.js',did:'Looked for an import line in main.js',run:`/import[^;]*from\\s+['"]\\.\\/prices\\.js['"]/.test(files['main.js']) ? 'found it' : 'no import from \\'./prices.js\\''`,want:'found it'},
  {name:'label gives the price with tax',did:'Imported { label } from main.js and ran label(10)',run:`const m = await load('./main.js');\nm.label(10)`,want:'$11.00',tip:g=>g==='$10.00'?'The tax is missing. Use addTax before format.':''}]},

'npm':{
 goal:'Finish a package.json, the file that lists what a project needs.',
 todo:['Inside `"scripts"`, add a script called `"test"` that runs the command `jest`.',
  'After `"scripts"`, add `"dependencies"`. Put `date-fns` in it, with version `^4.1.0`. The app needs this one to run.',
  'Then add `"devDependencies"`. Put `jest` in it, with version `^29.7.0`. This one is only for testing.'],
 lookTitle:'What a list of packages looks like',
 look:['"dependencies": {\n  "some-package": "^1.0.0"\n}'],lookCode:true,
 checks:[
  {name:'The file is valid JSON',did:'Read package.json as JSON',run:`JSON.parse(files['package.json']);\n'it can be read'`,want:'it can be read',tip:()=>'JSON needs double quotes, a comma between parts, and no comma after the last one.'},
  {name:'npm test runs jest',did:'Looked at "test" inside "scripts"',run:`JSON.parse(files['package.json']).scripts?.test ?? 'nothing there'`,want:'jest'},
  {name:'date-fns is a dependency',did:'Looked at "date-fns" inside "dependencies"',run:`JSON.parse(files['package.json']).dependencies?.['date-fns'] ?? 'nothing there'`,want:'^4.1.0'},
  {name:'jest is a dev dependency',did:'Looked at "jest" inside "devDependencies"',run:`JSON.parse(files['package.json']).devDependencies?.jest ?? 'nothing there'`,want:'^29.7.0'},
  {name:'jest is not a normal dependency',did:'Checked that "dependencies" has date-fns and doesn’t have jest',run:`const d = JSON.parse(files['package.json']).dependencies;\n!d ? 'there is no "dependencies" yet' : Object.keys(d).join(', ')`,want:'date-fns'}]},

'JSON':{
 goal:'Read saved settings safely, even when the saved text is broken.',
 todo:['Finish the function `loadSettings(text)`. `text` is a string that should contain JSON.','Turn the text into an object, and return it.',
  'If a setting is missing from the text, use the one from `defaults`.','If the text is empty or isn’t valid JSON, return the default settings.',
  'Never change the `defaults` object. Return a new object each time.'],
 example:`loadSettings('{"theme":"light","lessons":5}'); // { theme: "light", lessons: 5 }
loadSettings('{"lessons":3}'); // { theme: "dark", lessons: 3 }
loadSettings('{ oops'); // { theme: "dark", lessons: 10 }`,
 checks:[
  {name:'Reads the saved settings',run:`loadSettings('{"theme":"light","lessons":5}')`,want:{theme:'light',lessons:5}},
  {name:'Fills in a missing setting',run:`loadSettings('{"lessons":3}')`,want:{theme:'dark',lessons:3},tip:g=>g.includes('10')?'The defaults replaced the saved value. Put defaults first, and the saved settings after them.':''},
  {name:'Broken text gives the defaults',run:`loadSettings('{ oops')`,want:{theme:'dark',lessons:10},tip:()=>'JSON.parse throws an error for broken text. Catch it with try and catch.'},
  {name:'Empty text gives the defaults',run:`loadSettings('')`,want:{theme:'dark',lessons:10}},
  {name:'The defaults never change',run:`const settings = loadSettings('');\nsettings.lessons = 99;\nloadSettings('{"theme":"light"}');\ndefaults`,want:{theme:'dark',lessons:10},tip:()=>'You returned or edited the defaults object itself. Return a copy: { ...defaults }.'}]},

'Asynchronous Code':{
 goal:'Make a promise that finishes later, then use it.',
 todo:['Finish `wait(ms, value)`. It returns a new promise.','The promise finishes after `ms` milliseconds, and gives back `value`.',
  'Finish `greet()`. It calls `wait(20, \'Aki\')`.','When the name arrives, use `.then` to turn it into `"Hello, Aki"`. Return that promise from `greet`.'],
 example:`await wait(5, 'rice'); // "rice"
await greet(); // "Hello, Aki"`,
 checks:[
  {name:'wait returns a promise',run:`wait(1, 'rice') instanceof Promise`,want:true},
  {name:'The promise gives back the value',run:`await wait(5, 'rice')`,want:'rice',tip:g=>g==='undefined'?'Pass the value to resolve: resolve(value).':''},
  {name:'It really waits',did:'Timed how long wait(60, 1) takes, in milliseconds',run:`const start = Date.now();\nawait wait(60, 1);\nDate.now() - start`,want:'about 60',ok:'got>=50',tip:()=>'It finished too early. Call resolve inside setTimeout, and give setTimeout the ms.'},
  {name:'greet gives the greeting',run:`await greet()`,want:'Hello, Aki'}]},

'Working with APIs':{
 goal:'Ask a server for a user, and keep only the parts you need.',
 todo:['Finish the function `getUser(id)`. Use `fetch` to ask for `/api/users/` followed by the id, such as `/api/users/1`.',
  'If `response.ok` is false, throw an error with the message `User not found`.','Otherwise, read the JSON from the response.',
  'Return an object with only `name` and `city`. The city is inside `address`.','Return the whole `fetch` chain, so other code can wait for it.'],
 note:'A practice server is built in. It knows users 1 and 2.',
 example:`await getUser(1); // { name: "Aki", city: "Osaka" }
await getUser(2); // { name: "Lena", city: "Berlin" }`,
 checks:[
  {name:'Asks for the right address',did:'Ran getUser(1) and looked at the address your code asked for',run:`await getUser(1);\n__asked.at(-1) ?? 'fetch was never called'`,want:'/api/users/1'},
  {name:'Gives the name and city, and nothing else',run:`await getUser(2)`,want:{name:'Lena',city:'Berlin'},tip:g=>g.includes('admin')?'This is everything the server sent. Build a new object with only name and city.':''},
  {name:'A missing user gives an error',did:'Ran getUser(99), a user that doesn’t exist',run:`await Promise.resolve().then(() => getUser(99)).then(() => 'no error', e => 'the error "' + e.message + '"')`,want:'the error "User not found"',tip:()=>'Check response.ok before you read the JSON. fetch doesn’t throw for a missing page.'}]},

'Async and Await':{
 goal:'Load two things at the same time, and handle it when one fails.',
 todo:['Finish the async function `loadHome()`.','Call `getUser()` and `getPosts()`, which are already written. Both return promises.',
  'Start both before you wait for either one. `Promise.all` does this.','Return an object with `name`, the user’s name, and `postCount`, the number of posts.',
  'If either one fails, return `{ name: \'Guest\', postCount: 0 }`.'],
 example:`await loadHome(); // { name: "Aki", postCount: 3 }`,
 checks:[
  {name:'Gives the name and the number of posts',run:`await loadHome()`,want:{name:'Aki',postCount:3}},
  {name:'Starts both at the same time',did:'Ran loadHome() and wrote down what happened first',run:`__log.length = 0;\nawait loadHome();\n__log.length < 4 ? 'getUser and getPosts were not both used' : __log[1].startsWith('start') ? 'both started, then both finished' : 'the second one waited for the first to finish'`,want:'both started, then both finished',tip:g=>g.startsWith('the second')?'Two awaits in a row run one after the other. Use await Promise.all([getUser(), getPosts()]).':''},
  {name:'Shows a guest if the user fails to load',did:'Made getUser() fail, then ran loadHome()',run:`__fail = 'user';\nawait loadHome().finally(() => __fail = false)`,want:{name:'Guest',postCount:0}},
  {name:'Shows a guest if the posts fail to load',did:'Made getPosts() fail, then ran loadHome()',run:`__fail = 'posts';\nawait loadHome().finally(() => __fail = false)`,want:{name:'Guest',postCount:0}}]},

'Project: Weather App':{
 goal:'Finish app.js, so the page can look up the weather.',
 todo:['When the form is submitted, stop the page from reloading.','Fetch `/weather/` followed by what was typed, such as `/weather/Tokyo`.',
  'Put the place’s name in `#place` and the temperature in `#temp`, such as `68°F`.','When the `#unit` button is clicked, switch the temperature between °F and °C. Celsius is `(f - 32) * 5 / 9`, rounded.',
  'If it is below 50°F, add the class `cold` to the body. Otherwise, remove it.','If the response isn’t ok, put `Place not found` in `#message`. Empty the message on the next search.'],
 note:'You only need to edit app.js. A practice weather service is built in. It knows Tokyo and Oslo.',
 look:['Search for Tokyo: “Tokyo, Japan” and “68°F”','Click the button: “20°C”','Search for Oslo: “23°F”, and the page turns blue','Search for Nowhere: “Place not found”'],
 checks:[
  {name:'Searching shows the place',did:'Searched for Tokyo and read #place',run:search('Tokyo')+textOf('place')+` || 'nothing'`,want:'text with Tokyo in it',ok:'/Tokyo/.test(got)'},
  {name:'Searching shows the temperature',did:'Searched for Tokyo and read #temp',run:search('Tokyo')+textOf('temp')+` || 'nothing'`,want:'68°F',ok:'/68/.test(got)&&/F/.test(got)'},
  {name:'The button switches to Celsius',did:'Searched for Tokyo, clicked the button and read #temp',run:search('Tokyo')+`const b = document.querySelector('#unit');\nb.click(); await wait(10);\nconst c = ${textOf('temp')};\nb.click(); await wait(10);\nc || 'nothing'`,want:'20°C',ok:'/20/.test(got)&&/C/.test(got)'},
  {name:'The button switches back',did:'Clicked the button twice and read #temp',run:search('Tokyo')+`const b = document.querySelector('#unit');\nb.click(); await wait(10);\nconst c = ${textOf('temp')};\nb.click(); await wait(10);\n!c ? 'nothing' : c === ${textOf('temp')} ? 'it never changed' : ${textOf('temp')}`,want:'68°F',ok:'/68/.test(got)&&/F/.test(got)'},
  {name:'Only a cold place looks cold',did:'Searched for Oslo, then Tokyo, and looked for the class cold',run:search('Oslo')+`const oslo = document.body.classList.contains('cold');\n`+search('Tokyo')+`'Oslo: ' + (oslo ? 'cold' : 'not cold') + ', Tokyo: ' + (document.body.classList.contains('cold') ? 'cold' : 'not cold')`,want:'Oslo: cold, Tokyo: not cold'},
  {name:'An unknown place shows a message',did:'Searched for Nowhere and read #message',run:search('Nowhere')+textOf('message')+` || 'nothing'`,want:'Place not found',ok:'/place not found/i.test(got)'},
  {name:'The message goes away after a good search',did:'Searched for Nowhere, then Oslo, and read #message',run:search('Nowhere')+`const before = ${textOf('message')};\n`+search('Oslo')+`!before ? 'the message never appeared' : ${textOf('message')}.trim() || 'empty'`,want:'empty'}]},

'Testing Basics':{
 goal:'Write tests that would catch mistakes in a function called shipping.',
 todo:['`shipping(total)` is already written. You only write its tests. The first one is there as a model.','Add a test that an order of exactly `50` costs `0`.',
  'Add a test that a total of `-1` throws an error. The comment in the file shows how.'],
 lookTitle:'The rules for shipping(total)',look:['50 or more: 0','Less than 50: 5','Less than 0: throws an error'],
 note:'We run your tests on a correct version, where they should pass. Then we run them on three broken versions, where at least one test should fail.',
 checks:[
  {name:'Your tests pass on the correct version',did:'Ran your tests on a correct shipping function',run:`const r = runTests(files['shipping.test.js'], {shipping: __good});\n!r.total ? 'no tests found' : r.failed ? r.results.find(x => x[1]).join(': ') : 'every test passed'`,want:'every test passed'},
  {name:'They catch a mistake at exactly 50',did:'Ran your tests on a broken version that charges 5 for an order of exactly 50',run:broken('limit'),want:caught,tip:()=>'Add a test for shipping(50).'},
  {name:'They catch a missing error',did:'Ran your tests on a broken version that accepts −1 without an error',run:broken('negative'),want:caught,tip:()=>'Add a test that shipping(-1) throws.'},
  {name:'They catch a wrong price',did:'Ran your tests on a broken version that charges 6 for small orders',run:broken('small'),want:caught,tip:()=>'Keep the first test, which checks that a small order costs 5.'}]},

'Project: Testing Practice':{
 goal:'Write five small functions that pass someone else’s tests.',
 todo:['`capitalize(text)`: returns the text with its first letter as a capital.','`reverseString(text)`: returns the text backwards.',
  '`calculator`: an object with `add`, `subtract`, `multiply` and `divide`. Each takes two numbers.',
  ['`caesarCipher(text, by)`: moves every letter forward by that many places in the alphabet.',['After z it starts again at a.','Capitals stay capitals.','Spaces and punctuation don’t change.']],
  '`analyzeArray(numbers)`: returns an object with `average`, `min`, `max` and `length`.'],
 example:`capitalize('tokyo'); // "Tokyo"
reverseString('abc'); // "cba"
calculator.divide(9, 2); // 4.5
caesarCipher('xyz', 3); // "abc"
caesarCipher('Hi!', 1); // "Ij!"
analyzeArray([1, 8, 3, 4, 2, 6]); // { average: 4, min: 1, max: 8, length: 6 }`,
 checks:[
  {name:'capitalize',run:`capitalize('tokyo')`,want:'Tokyo'},
  {name:'capitalize works with empty text',run:`capitalize('')`,want:''},
  {name:'reverseString',run:`reverseString('abc')`,want:'cba'},
  {name:'calculator',run:`[calculator.add(2, 3), calculator.subtract(2, 3), calculator.multiply(4, 3), calculator.divide(9, 2)]`,want:[5,-1,12,4.5]},
  {name:'caesarCipher goes from z back to a',run:`caesarCipher('xyz', 3)`,want:'abc'},
  {name:'caesarCipher keeps capitals and punctuation',run:`caesarCipher('Hello, World!', 3)`,want:'Khoor, Zruog!'},
  {name:'analyzeArray',run:`analyzeArray([1, 8, 3, 4, 2, 6])`,want:{average:4,min:1,max:8,length:6}}]},

'Passing Data Between Components':{
 goal:'Make a card that shows a product and tells its parent when someone buys it.',
 todo:['`ProductCard` gets four props: `name`, `price`, `onSale` and `onBuy`. If `onSale` is left out, it is `false`.','Show the name in an `<h2>`.',
  'Show the price with a dollar sign, such as `$5`.','Show the word `Sale` only when `onSale` is true.','When the button is clicked, call `onBuy` with the name.'],
 note:'App is already written. It shows two of your cards.',
 look:['Tea, $5, and a Buy button','Rice, $12, Sale, and a Buy button'],
 checks:[
  {name:'Shows the name in an h2',did:'Showed a card with name="Milk" and price={3}, and read its h2',run:`const v = await show(h(ProductCard, {name:'Milk',price:3}));\nv.el.querySelector('h2')?.textContent ?? 'there is no h2'`,want:'Milk'},
  {name:'Shows the price with a $',did:'Showed the same card and looked for the price',run:`const v = await show(h(ProductCard, {name:'Milk',price:3}));\nv.text().match(/\\$[\\d.]+/)?.[0] ?? 'no price with a $'`,want:'$3'},
  {name:'Shows "Sale" only when it is on sale',did:'Showed one card with onSale={true} and one without it',run:`const a = await show(h(ProductCard,{name:'Milk',price:3})), b = await show(h(ProductCard,{name:'Milk',price:3,onSale:true}));\nconst has = v => v.text().includes('Sale') ? 'Sale' : 'no Sale';\n'with onSale: ' + has(b) + ', without: ' + has(a)`,want:'with onSale: Sale, without: no Sale'},
  {name:'The button calls onBuy with the name',did:'Clicked the button on the Milk card',run:`const got = [];\nconst v = await show(h(ProductCard,{name:'Milk',price:3,onBuy:(...a)=>got.push(a[0])}));\nconst early = got.length;\nif (!early) await v.click('button');\nearly ? 'onBuy ran before the click' : !got.length ? 'onBuy was not called' : typeof got[0] === 'string' ? 'onBuy got ' + got[0] : 'onBuy got something other than the name'`,want:'onBuy got Milk',tip:g=>g.includes('before')?'onClick={onBuy(name)} runs at once. Wrap it in a function: onClick={() => onBuy(name)}.':g.includes('other')?'onClick={onBuy} passes the click event. Use onClick={() => onBuy(name)}.':''}]},

'Keys In React':{
 goal:'Show a list of tasks that React can keep track of.',
 todo:['`TaskList` gets one prop, `tasks`. It is an array of objects, each with `id`, `title` and `done`.','Show each title in its own `<li>`.',
  'If `done` is true, put `✓ ` in front of the title.','Give each `<li>` a key that belongs to the task and never changes.','If the array is empty, show the text `Nothing to do` instead of a list.'],
 note:'You can copy the ✓ from here. There is a space after it.',
 look:['✓ Review kanji','Learn keys'],
 checks:[
  {name:'Shows every title in an li',did:'Showed the tasks One and Two and read each li',run:`const v = await show(h(TaskList,{tasks:[{id:1,title:'One',done:false},{id:2,title:'Two',done:false}]}));\n[...v.el.querySelectorAll('li')].map(x=>x.textContent.trim()).join(', ') || 'no li on the page'`,want:'One, Two'},
  {name:'Marks finished tasks with ✓',did:'Showed One (done) and Two (not done)',run:`const v = await show(h(TaskList,{tasks:[{id:1,title:'One',done:true},{id:2,title:'Two',done:false}]}));\n[...v.el.querySelectorAll('li')].map(x=>x.textContent).join(', ') || 'no li on the page'`,want:'✓ One, Two'},
  {name:'Shows "Nothing to do" for an empty list',did:'Showed TaskList with an empty array',run:`const v = await show(h(TaskList,{tasks:[]}));\nv.text()${flat} || 'nothing'`,want:'Nothing to do'},
  {name:'Every item has its own key',did:'Showed two tasks with the same title but different ids',run:keyCheck(`warnings.length = 0;\nconst v = await show(h(TaskList,{tasks:[{id:71,title:'Same',done:false},{id:72,title:'Same',done:false}]}));`,'li',2),want:'no warnings about keys',tip:g=>g.includes('warned')?'Use key={task.id}. Two tasks can have the same title.':''},
  {name:'The keys follow the tasks when they move',did:'Swapped two tasks and checked whether React moved the same li',run:`const a = {id:81,title:'One',done:false}, b = {id:82,title:'Two',done:false};\nconst v = await show(h(TaskList,{tasks:[a,b]})), first = v.el.querySelector('li');\nawait v.update(h(TaskList,{tasks:[b,a]}));\n!first ? 'no li on the page' : v.el.querySelectorAll('li')[1] === first ? 'it moved' : 'React lost track of it'`,want:'it moved',tip:g=>g.includes('lost')?'The key is probably the position. Use the task’s id.':''}]},

'Introduction To State':{
 goal:'Build a counter for the lessons you finish.',
 todo:['Make a state variable for the count with `useState`. It starts at `0`.','Show the count in the `<p>`.','The `+` button adds 1.','The `−` button takes 1 away, but the count never goes below 0.',
  'The `Reset` button sets the count back to 0.','While the count is 3 or more, also show the text `Well done`.'],
 look:['At the start: 0','Click + three times: 3, and “Well done”','Click −: 2, and “Well done” is gone','Click Reset: 0'],
 checks:[
  {name:'Starts at 0',did:'Opened the page and read the number',run:`const v = await show(h(App));\nv.el.querySelector('p')?.textContent.trim() ?? 'there is no p on the page'`,want:'0'},
  {name:'+ adds 1 each time',did:'Clicked + twice',run:`const v = await show(h(App));\nawait v.press('+'); await v.press('+');\nv.el.querySelector('p').textContent.trim()`,want:'2',tip:g=>g==='0'?'The number didn’t change. Use onClick to call your set function, and show {count} in the p.':''},
  {name:'− takes 1 away',did:'Clicked + twice, then − once',run:`const v = await show(h(App));\nawait v.press('+'); await v.press('+'); await v.press('−');\nv.el.querySelector('p').textContent.trim()`,want:'1'},
  {name:'The count never goes below 0',did:'Clicked + once, then − three times',run:`const v = await show(h(App));\nawait v.press('+'); const up = v.el.querySelector('p').textContent.trim();\nfor (let i=0;i<3;i++) await v.press('−');\nup === '0' ? 'the + button doesn’t work yet' : v.el.querySelector('p').textContent.trim()`,want:'0'},
  {name:'Reset goes back to 0',did:'Clicked + once, then Reset',run:`const v = await show(h(App));\nawait v.press('+'); const up = v.el.querySelector('p').textContent.trim();\nawait v.press('Reset');\nup === '0' ? 'the + button doesn’t work yet' : v.el.querySelector('p').textContent.trim()`,want:'0'},
  {name:'"Well done" shows at 3, and goes away below it',did:'Clicked + three times, then − once',run:`const v = await show(h(App)), seen = [];\nfor (const b of ['+','+','+','−']) { await v.press(b); seen.push(v.text().includes('Well done') ? 'shown' : 'hidden'); }\n'at 1: ' + seen[0] + ', at 2: ' + seen[1] + ', at 3: ' + seen[2] + ', back at 2: ' + seen[3]`,want:'at 1: hidden, at 2: hidden, at 3: shown, back at 2: hidden'}]},

'More On State':{
 goal:'Build a to-do list that you can add to and tick off.',
 todo:['Finish `add`. It puts a new task at the end of `tasks`. A task looks like `{ id: nextId++, title: text, done: false }`.','After adding, empty the text box.','If the box is empty or only has spaces, don’t add anything.',
  'In the `<ul>`, show each task in an `<li>` with a checkbox and its title. Don’t forget the key.','Finish `toggle(id)`. It switches `done` for that task. Call it when the checkbox changes.',
  'Show how many tasks are not done, such as `2 left`.'],
 note:'Always make a new array. Don’t change the old one.',
 look:['Add Study and Rest: two items, and “2 left”','Tick Study: “1 left”','Untick it: “2 left”'],
 checks:[
  {name:'Add puts the task in the list',did:'Added Study, then Rest, and read each li',run:`const v = await show(h(App));\nfor (const x of ['Study','Rest']) { await v.type('form input',x); await v.press('Add'); }\n[...v.el.querySelectorAll('li')].map(x=>x.textContent.trim()).join(', ') || 'the list is empty'`,want:'Study, Rest',tip:g=>g==='the list is empty'?'Two things are needed: add must call setTasks with a new array, and the ul must show tasks.map(...).':''},
  {name:'The box is empty after adding',did:'Added Study and read the text box',run:`const v = await show(h(App));\nawait v.type('form input','Study'); await v.press('Add');\n!v.el.querySelector('li') ? 'nothing was added yet' : v.el.querySelector('form input').value || 'empty'`,want:'empty'},
  {name:'Blank tasks are ignored',did:'Tried to add three spaces, then added A, and counted the items',run:`const v = await show(h(App));\nfor (const x of ['   ','A']) { await v.type('form input',x); await v.press('Add'); }\nv.el.querySelectorAll('li').length`,want:1},
  {name:'The checkbox marks a task as done',did:'Added A and B, ticked A, and read the count',run:`const v = await show(h(App));\nfor (const x of ['A','B']) { await v.type('form input',x); await v.press('Add'); }\nif (v.el.querySelector('li input[type=checkbox]')) await v.click('li input[type=checkbox]');\nconst box = v.el.querySelector('li input[type=checkbox]');\n!box ? 'there is no checkbox in the list' : !box.checked ? 'the box didn’t stay ticked' : v.text().match(/\\d+ left/)?.[0] ?? 'no count'`,want:'1 left'},
  {name:'Clicking again marks it as not done',did:'Added A and B, clicked A’s checkbox twice, and read the count',run:`const v = await show(h(App));\nfor (const x of ['A','B']) { await v.type('form input',x); await v.press('Add'); }\nif (v.el.querySelector('li input[type=checkbox]')) { await v.click('li input[type=checkbox]'); await v.click('li input[type=checkbox]'); }\nconst box = v.el.querySelector('li input[type=checkbox]');\n!box ? 'there is no checkbox in the list' : box.checked ? 'the box is still ticked' : v.text().match(/\\d+ left/)?.[0] ?? 'no count'`,want:'2 left'},
  {name:'Every item has its own key',did:'Added two tasks with the same title',run:keyCheck(`warnings.length = 0;\nconst v = await show(h(App));\nfor (const x of ['Same','Same']) { await v.type('form input',x); await v.press('Add'); }`,'li',2),want:'no warnings about keys',tip:g=>g.includes('warned')?'Use key={task.id}.':''}]},

'How To Deal With Side Effects':{
 goal:'Build a stopwatch that starts and stops its own timer.',
 todo:['`Stopwatch` gets one prop, `running`, which is true or false. The `ticks` state and the `<p>` are already there.','Add a `useEffect`. While `running` is true, it uses `setInterval` to add 1 to `ticks` every 50 milliseconds.',
  'While `running` is false, it doesn’t start a timer. The number stays as it was.','Return a cleanup function that stops the timer with `clearInterval`.','Give the effect a dependency array, so it runs again only when `running` changes.'],
 note:'App is already written. Its button switches running on and off.',
 look:['At the start: 0','Click Start: the number climbs quickly','Click Stop: it stays where it is'],
 checks:[
  {name:'Waits at 0 while it isn’t running',did:'Showed it with running={false} for a moment',run:`const v = await show(h(Stopwatch,{running:false}));\nawait wait(130);\nNumber(v.el.querySelector('p').textContent)`,want:0},
  {name:'Counts up while it is running',did:'Showed it with running={true} for a third of a second',run:`const v = await show(h(Stopwatch,{running:true}));\nawait wait(330);\nNumber(v.el.querySelector('p').textContent)`,want:'about 6',ok:'got>=3&&got<=8',tip:g=>g==='1'?'The effect only sees the ticks from when it started. Use setTicks(n => n + 1).':g==='0'?'Nothing was counted. Start setInterval inside useEffect.':'It counts too fast. Is an old timer still running?'},
  {name:'Stops, and keeps the number',did:'Changed running from true to false, and watched the number',run:`const v = await show(h(Stopwatch,{running:true}));\nawait wait(180);\nawait v.update(h(Stopwatch,{running:false}));\nconst a = v.el.querySelector('p').textContent;\nawait wait(150);\nconst b = v.el.querySelector('p').textContent;\na === '0' ? 'it never counted' : a === b ? 'the number stayed' : 'it went on from ' + a + ' to ' + b`,want:'the number stayed',tip:g=>g.includes('went on')?'The timer wasn’t stopped. Return () => clearInterval(timer), and put running in the array.':''},
  {name:'Never leaves a timer running',did:'Removed the stopwatch while it was running, and looked for its timer',run:`const before = timers.size, v = await show(h(Stopwatch,{running:true}));\nawait wait(80);\nconst during = timers.size;\nawait v.gone();\nduring <= before ? 'no timer was started with setInterval' : timers.size > before ? 'its timer was still running' : 'its timer was stopped'`,want:'its timer was stopped',tip:g=>g.includes('still')?'Return a cleanup function from the effect.':''}]},

'Project: Memory Card':{
 goal:'Finish a game where you click every card once, without repeating any.',
 todo:['Show a `<Card>` for each name in `order`. Give each one a key, its `name`, and `onPick={pick}`.','Remember which cards have been clicked, and remember the best score.',
  'In `pick(name)`, a card that hasn’t been clicked yet adds 1 to the score. If the score is now higher than the best score, update the best score too.','If the card was clicked before, the score goes back to 0 and the clicked cards are forgotten. The best score stays.',
  'After every click, shuffle the cards. `shuffle` is already written, but it changes the array you give it, so give it a copy.','Show both scores, such as `Score: 2` and `Best: 3`.'],
 look:['Click 猫, then 犬: Score: 2, Best: 2','Click 犬 again: Score: 0, Best: 2'],
 checks:[
  {name:'Shows six cards',did:'Counted the buttons',run:`const v = await show(h(App));\nv.el.querySelectorAll('button').length`,want:6},
  {name:'New cards add to both scores',did:'Clicked 猫, then 犬',run:`const v = await show(h(App));\nfor (const c of ['猫','犬']) await v.press(c);\n(v.text().match(/(Score|Best): \\d+/g) ?? ['no scores']).join(', ')`,want:'Score: 2, Best: 2'},
  {name:'A repeated card resets only the score',did:'Clicked 猫, 犬, 鳥, then 犬 again',run:`const v = await show(h(App));\nfor (const c of ['猫','犬','鳥','犬']) await v.press(c);\n(v.text().match(/(Score|Best): \\d+/g) ?? ['no scores']).join(', ')`,want:'Score: 0, Best: 3'},
  {name:'The best score never goes down',did:'Clicked 猫, 犬, 犬 again, then 猫',run:`const v = await show(h(App));\nfor (const c of ['猫','犬','犬','猫']) await v.press(c);\n(v.text().match(/(Score|Best): \\d+/g) ?? ['no scores']).join(', ')`,want:'Score: 1, Best: 2',tip:g=>g.startsWith('Score: 0')?'After a repeat, 猫 should count as new again. Empty the list of clicked cards.':''},
  {name:'The cards are shuffled, and none go missing',did:'Clicked 猫 eight times and watched the order',run:`const v = await show(h(App)), now = () => [...v.el.querySelectorAll('button')].map(b=>b.textContent).join(''), seen = new Set([now()]);\nlet lost = '';\nfor (let i=0;i<8;i++) { await v.press('猫'); seen.add(now()); if ([...now()].sort().join() !== [...'猫犬鳥魚馬牛'].sort().join()) lost = now(); }\nlost ? 'the cards became ' + lost : seen.size > 1 ? 'the order changed' : 'the order never changed'`,want:'the order changed'},
  {name:'Every card has its own key',did:'Clicked 魚 and looked for warnings from React',run:keyCheck(`warnings.length = 0;\nconst v = await show(h(App));\nif (v.el.querySelector('button')) await v.press('魚');`,'button',6),want:'no warnings about keys'}]}
};
