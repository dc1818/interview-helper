// Web development lessons beyond the course: what interviews ask about JavaScript, Python, HTML, CSS, TypeScript and React. Written for this site.
import {q,py,code,lesson} from './lesson-parts.js';
import {reactGapLessons} from './react-gaps-data.js';
const mdn='https://developer.mozilla.org/en-US/docs/',docs='https://docs.python.org/3/',hand='https://www.typescriptlang.org/docs/handbook/';
const js=(say,code,options,answer,because)=>({say,code,js:true,options,answer,because});
const ask=(name,run,want,tip)=>({name,run,want,tip:got=>typeof tip==='function'?tip(got):tip||''}),see=(name,did,run,want,tip)=>({...ask(name,run,want,tip),did});
/** A JavaScript exercise in one file. */
const task=(goal,todo,example,starter,hint,checks,solution,note)=>({goal,todo,example,hint,note,files:{'main.js':starter},checks,solution});
/** A page exercise. The files that are not listed in the solution stay as they are. */
const page=(goal,todo,look,files,hint,checks,solution,note)=>({page:true,goal,todo,look,hint,note,files,checks,solution:{...files,...solution}});
const typed=(goal,todo,look,starter,hint,checks,solution,note)=>({types:true,goal,todo,look,hint,note,files:{'main.ts':starter},checks,solution});
const accepts=(name,code,tip)=>({name,did:'Added this line and asked TypeScript: '+code,try:code,want:'accepted',tip:()=>tip||''}),rejects=(name,code,tip)=>({name,did:'Added this line and asked TypeScript: '+code,try:code,want:'rejected',tip:got=>got==='accepted'?tip||'TypeScript should notice this mistake.':''});
const clean={name:'Your code has no type errors',did:'Asked TypeScript to check your code in strict mode',clean:true,want:'no errors',tip:()=>''},noAny={name:'No way around the check',did:'Looked for any, as, and comments such as @ts-ignore',noAny:true,want:'none of these',tip:()=>'These switch the check off, so mistakes get through.'};
const dark=':root { color-scheme: dark; }\nbody { background: #1d1e20; color: #e6e6e1; font: 17px sans-serif; margin: 0; padding: 16px; }\n';
const javascript=[
lesson('Scope And Hoisting','Software','Why does this loop print 3 three times? One of the oldest interview questions, and it is about scope.',
 [['scope','the part of the code in which a name is known'],['block','the code between `{` and `}`'],['hoisting','names are known from the start of their scope, even before their line'],['temporal dead zone','the part before a `let` or `const` line, where using the name is an error']],
 [['hoisting, on MDN',mdn+'Glossary/Hoisting'],['closures, on MDN',mdn+'Web/JavaScript/Guide/Closures']],[
 js('`let` and `const` belong to the block. `var` belongs to the whole function, and ignores blocks.',`function f() {
  if (true) {
    var a = 1;
    let b = 2;
  }
  return typeof a + ' ' + typeof b;
}
console.log(f());`,['number number','number undefined','undefined number'],1,'`a` lives in the whole function. `b` ended with its block, and `typeof` says “undefined” for an unknown name.'),
 js('A `var` is known from the start of its function, but has no value yet: it is `undefined`. This is hoisting.',`console.log(x);
var x = 5;`,['5','An error','undefined'],2,'The name `x` moves up, but `= 5` stays in its place.'),
 js('`let` and `const` are also known from the start, but you may not touch them before their line.',`try {
  console.log(y);
  let y = 5;
} catch (error) {
  console.log(error.name);
}`,['ReferenceError','undefined','5'],0,'This helps you: you see the mistake at once. The area before the line is called the temporal dead zone.'),
 js('Now the famous loop. With `var`, there is one `i` for all rounds. With `let`, each round gets its own.',`const old = [], modern = [];
for (var i = 0; i < 3; i++) old.push(() => i);
for (let j = 0; j < 3; j++) modern.push(() => j);
console.log(old.map(f => f()).join(''), modern.map(f => f()).join(''));`,['012 012','222 012','333 012'],2,'The functions run after the loop, when the single `i` is already 3. With `setTimeout`, you see the same thing.'),
 js('A function written as `function name() {}` is hoisted completely. One in a `const` is not.',`console.log(early());
function early() { return 'works'; }
try { late(); } catch (e) { console.log('fails'); }
const late = () => 'works';`,['works\nworks','works\nfails','fails\nfails'],1,'`late` follows the rules of `const`.')],
 task('Make a list of functions that each remember their own number.',['`makeButtons(labels)` should return one function for each label.','Calling the function returns its position and its label, such as `\'1: Tea\'`. Positions start at 1.','The code below has the old bug: all functions return the same.','Repair it. Don’t change what the functions are called with.'],
`const buttons = makeButtons(['Tea', 'Milk']);
buttons[0](); // "1: Tea"
buttons[1](); // "2: Milk"`,
`function makeButtons(labels) {
  var buttons = [];
  for (var i = 0; i < labels.length; i++) {
    buttons.push(function () {
      return i + 1 + ': ' + labels[i];
    });
  }
  return buttons;
}
`,'How many variables called `i` are there? How can each round get its own?',
 [ask('The first one',"makeButtons(['Tea', 'Milk'])[0]()",'1: Tea','All functions share one `i`, and the loop has already finished.'),ask('The second one',"makeButtons(['Tea', 'Milk'])[1]()",'2: Milk'),ask('Three at once',"makeButtons(['a', 'b', 'c']).map(f => f())",['1: a','2: b','3: c']),ask('No labels','makeButtons([])',[])],
`function makeButtons(labels) {
  const buttons = [];
  for (let i = 0; i < labels.length; i++) {
    buttons.push(function () {
      return i + 1 + ': ' + labels[i];
    });
  }
  return buttons;
}
`),
 'What is the difference between var, let and const?','var belongs to the whole function, and is undefined before its line. let and const belong to the block, and using them before their line is an error. const can’t be assigned again, but an object in it can still change. In a loop, let gives each round its own variable, so functions created in the loop remember the right value. I use const, and let only if the value has to change.'),
lesson('Types, Equality And Coercion','Software','`==` or `===`? And why is an empty array truthy? These small questions come up again and again.',
 [['primitive','a simple value: string, number, bigint, boolean, undefined, null or symbol'],['coercion','JavaScript changes a value into another type by itself'],['falsy','counts as false in a condition'],['NaN','“not a number”, the result of a calculation that makes no sense']],
 [['equality, on MDN',mdn+'Web/JavaScript/Guide/Equality_comparisons_and_sameness']],[
 js('`===` compares type and value. `==` first tries to make the types equal, by rules that nobody remembers.',`console.log(1 == '1', 1 === '1', null == undefined, null === undefined);`,['true false true false','false false true false','true true true true'],0,'Use `===`. The one common exception is `x == null`, which is true for both null and undefined.'),
 js('Only a few values are falsy: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined` and `NaN`. Everything else is truthy.',`console.log([0, '0', '', [], {}, null].filter(Boolean).length);`,['2','4','3'],2,'`\'0\'`, `[]` and `{}` are truthy. For an empty array, ask for its `length`.'),
 js('`+` joins as soon as one side is a string. The other signs always calculate.',`console.log('5' + 1, '5' - 1, 1 + 2 + '3');`,['6 4 6','51 4 33','51 4 123'],1,'It goes from left to right: 1 + 2 is 3, then 3 + \'3\' is \'33\'. What comes from a text box is always a string, so use `Number(…)`.'),
 js('`||` takes the right side if the left one is falsy. `??` only does so for null and undefined.',`const settings = { volume: 0 };
console.log(settings.volume || 50, settings.volume ?? 50);`,['50 0','0 0','50 50'],0,'Someone chose the volume 0. With `||`, they would get 50. That is a common bug.'),
 js('`typeof` has two surprises, and NaN isn’t even equal to itself.',`console.log(typeof null, typeof [], NaN === NaN, Number.isNaN(NaN));`,['null array true true','object object false true','object array false true'],1,'Use `x === null`, `Array.isArray(x)` and `Number.isNaN(x)`.')],
 task('Write a check for “nothing was filled in”.',['Finish `isEmpty(value)`. It returns `true` or `false`.','Empty are: `null`, `undefined`, `NaN`, a text with nothing or only spaces, an array without values, and a plain object without keys.','Not empty are all other values. `0` and `false` are real answers, so they are not empty.'],
`isEmpty('  '); // true
isEmpty(0); // false
isEmpty([]); // true`,
`function isEmpty(value) {
}
`,'Start with `value == null`. Then ask for the type: string, array, object. For an object, `Object.keys` helps.',
 [ask('null','isEmpty(null)',true),ask('undefined','isEmpty(undefined)',true),ask('Only spaces',"isEmpty('  ')",true),ask('Zero is an answer','isEmpty(0)',false,g=>g==='true'?'0 is falsy, so `!value` isn’t enough.':''),ask('false is an answer','isEmpty(false)',false),ask('NaN','isEmpty(NaN)',true,'NaN isn’t equal to anything. Is there a function that asks for it?'),ask('An empty array','isEmpty([])',true),ask('An array with a zero','isEmpty([0])',false),ask('An empty object','isEmpty({})',true),ask('An object with something in it','isEmpty({ a: null })',false)],
`function isEmpty(value) {
  if (value == null || Number.isNaN(value)) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}
`),
 'What is the difference between == and ===?','=== is only true if type and value are the same. == first converts the types, so 1 == "1" is true, and the rules are hard to remember. I always use ===, except perhaps x == null to check for null and undefined at once. Objects are compared by reference in both cases: two empty arrays are never equal.'),
lesson('What this Means','Software','`this` depends on how a function is called, not on where it is written. That is the whole secret.',
 [['`this`','the object a function works for in this call'],['`bind`','makes a new function with a fixed `this`'],['`call` and `apply`','call a function at once, with a `this` that you choose'],['arrow function','has no `this` of its own, and uses the one from outside']],
 [['this, on MDN',mdn+'Web/JavaScript/Reference/Operators/this']],[
 js('With a dot, `this` is what stands before the dot.',`const cat = {
  name: 'Momo',
  hello() { return 'I am ' + this.name; }
};
const dog = { name: 'Rex', hello: cat.hello };
console.log(dog.hello());`,['I am Momo','I am undefined','I am Rex'],2,'It is the same function, but this time `dog` stands before the dot.'),
 js('If you pass on a method, the object gets lost. In strict mode, which modules and classes use, `this` is then undefined.',`'use strict';
const cat = { name: 'Momo', hello() { return this?.name ?? 'nobody'; } };
const hello = cat.hello;
console.log(hello(), cat.hello());`,['nobody Momo','Momo Momo','nobody nobody'],0,'`hello()` has nothing before a dot. That is what happens with `setTimeout(cat.hello)` and with event listeners.'),
 js('`call` and `apply` choose `this` for one call. `apply` takes the values as an array. `bind` gives you a new function that keeps it.',`function add(a, b) { return this.start + a + b; }
const box = { start: 10 };
console.log(add.call(box, 1, 2), add.apply(box, [1, 2]), add.bind(box, 1)(2));`,['13 13 11','13 13 13','3 3 3'],1,'`bind` can also fix the first values.'),
 js('An arrow function takes `this` from the place where it was written. That is good for a callback inside a method.',`const team = {
  name: 'Blue',
  people: ['Aki', 'Mia'],
  list() { return this.people.map(p => p + ' ' + this.name).join(', '); }
};
console.log(team.list());`,['Aki undefined, Mia undefined','An error','Aki Blue, Mia Blue'],2,'The arrow uses the `this` of `list`. As a method itself, an arrow would be wrong, because it wouldn’t get the object.')],
 task('Write your own version of bind.',['Finish `myBind(fn, self, ...first)`.','It returns a new function.','When it is called, it calls `fn` with `self` as `this`.','`fn` first gets the values in `first`, then those of the call. Return what `fn` returns.','Don’t use the built-in `bind`.'],
`const add = function (a, b) { return this.start + a + b; };
myBind(add, { start: 10 }, 1)(2); // 13`,
`function myBind(fn, self, ...first) {
}
`,'Return `(...later) => …`. Which of `call` and `apply` do you need?',
 [ask('this is right',"myBind(function () { return this.name; }, { name: 'Momo' })()",'Momo'),ask('Values from the call','myBind(function (a, b) { return a + b; }, null)(2, 3)',5),ask('Values from both sides',"myBind((...all) => all, null, 1, 2)(3)",[1,2,3]),ask('Called twice',"const f = myBind(function (n) { return this.x * n; }, { x: 2 });\n[f(1), f(5)]",[2,10]),see('Without the built-in one','Looked for .bind in your code','/\\.bind\\b/.test(String(myBind)) ? "it uses bind" : "no bind"','no bind')],
`function myBind(fn, self, ...first) {
  return (...later) => fn.call(self, ...first, ...later);
}
`),
 'How does this work in JavaScript?','It depends on how the function is called. With a dot, it is the object before the dot. With new, it is the new object. With call, apply or bind, it is what I pass in. In a plain call, it is undefined in strict mode. An arrow function has no this of its own, and uses the one from outside. If I pass on a method as a callback, I wrap it in an arrow or use bind.'),
lesson('Prototypes','Software','Classes in JavaScript are built on prototypes. Interviewers ask to see whether you know what is underneath.',
 [['prototype','the object in which JavaScript goes on searching if a property is missing'],['prototype chain','prototype of the prototype, and so on, until null'],['own property','a property on the object itself'],['`instanceof`','asks whether a class is somewhere in the chain']],
 [['the prototype chain, on MDN',mdn+'Web/JavaScript/Guide/Inheritance_and_the_prototype_chain']],[
 js('If an object doesn’t have a property, JavaScript looks in its prototype, then in the prototype of that one.',`const animal = { legs: 4 };
const cat = Object.create(animal);
cat.name = 'Momo';
console.log(cat.name, cat.legs, Object.keys(cat).length);`,['Momo 4 1','Momo undefined 1','Momo 4 2'],0,'`legs` was found in the prototype. It isn’t one of the cat’s own properties.'),
 js('Writing always happens on the object itself. The prototype stays as it was.',`const animal = { legs: 4 };
const bird = Object.create(animal);
bird.legs = 2;
console.log(bird.legs, animal.legs);`,['2 2','4 4','2 4'],2,'The own property hides the one behind it.'),
 js('The methods of a class are stored once, in `Class.prototype`. All objects share them.',`class Cat {
  constructor(name) { this.name = name; }
  hello() { return 'Meow'; }
}
const a = new Cat('A'), b = new Cat('B');
console.log(a.hello === b.hello, Object.hasOwn(a, 'hello'), Object.hasOwn(a, 'name'));`,['false true true','true false true','true true true'],1,'The name is their own, and the method is shared. This saves memory if there are many objects.'),
 js('That is why arrays have methods such as `map`: they come from `Array.prototype`.',`console.log(Object.getPrototypeOf([]) === Array.prototype, [] instanceof Object);`,['false false','true false','true true'],2,'The chain is: your array, `Array.prototype`, `Object.prototype`, null. Never add your own methods to these. They could collide with new ones in the language.')],
 task('Write your own version of instanceof.',['Finish `isA(object, Class)`.','Go along the prototype chain of `object`.','If one of the prototypes is `Class.prototype`, return `true`.','At the end of the chain comes `null`. Then return `false`.','For values that aren’t objects, such as `5` or `null`, return `false`. Don’t use `instanceof`.'],
`isA([], Array); // true
isA([], Map); // false
isA(5, Number); // false`,
`function isA(object, Class) {
}
`,'`Object.getPrototypeOf(x)` gives the next one. A `while` loop goes on until it is null.',
 [ask('A direct one','isA([], Array)',true),ask('Further along','isA([], Object)',true),ask('Not in the chain','isA([], Map)',false),ask('A class that extends another','class A {}\nclass B extends A {}\n[isA(new B(), A), isA(new A(), B)]',[true,false]),ask('Not an object','isA(5, Number)',false,'5 has a prototype, too. Check with typeof first.'),ask('null','isA(null, Object)',false),ask('Without a prototype','isA(Object.create(null), Object)',false)],
`function isA(object, Class) {
  if (object === null || (typeof object !== 'object' && typeof object !== 'function')) return false;
  let next = Object.getPrototypeOf(object);
  while (next !== null) {
    if (next === Class.prototype) return true;
    next = Object.getPrototypeOf(next);
  }
  return false;
}
`),
 'What is the prototype chain?','Every object has a link to another object, its prototype. If a property is missing, JavaScript goes on looking there, then in the next one, until it reaches null. The methods of a class are in its prototype, so all objects share them. A class with extends just makes the chain longer. Writing always creates a property on the object itself.'),
lesson('Debounce And Throttle','Software','“Write a debounce function” is one of the most common practical JavaScript questions.',
 [['debounce','wait until nothing has happened for a while, then run once'],['throttle','run at most once in a certain time'],['closure','a function that remembers the variables around it'],['timer','the number you get from `setTimeout`, with which you can cancel it']],
 [['debounce, on MDN',mdn+'Glossary/Debounce'],['closures, on MDN',mdn+'Web/JavaScript/Guide/Closures']],[
 js('A closure keeps a value between two calls, and nobody outside can change it. Debounce needs this for its timer.',`function once(fn) {
  let done = false, result;
  return () => {
    if (!done) { result = fn(); done = true; }
    return result;
  };
}
let n = 0;
const start = once(() => ++n);
start(); start();
console.log(start(), n);`,['3 3','1 1','1 3'],1,'`done` and `result` stay alive as long as the inner function does.'),
 q('While someone types, an event comes for each letter. A search for each one would be a waste.','Someone types “react” quickly, with a debounce of 300 ms. How many searches are there?',['One, 300 ms after the last letter','Five, one for each letter','One, right after the first letter'],0,'Every new letter starts the waiting time again.'),
 q('Throttle is different: it also runs in between, but not too often.','You want to show how far someone has scrolled, while they scroll. What fits?',['Debounce, so that it runs at the end','Neither, scrolling has no events','Throttle, for example every 100 ms'],2,'With debounce, nothing would move until they stop.'),
 js('`clearTimeout` cancels a timer. It does no harm if the timer has already run, or never existed.',`let timer;
clearTimeout(timer);
timer = setTimeout(() => console.log('first'), 0);
clearTimeout(timer);
timer = setTimeout(() => console.log('second'), 0);`,['first','first\nsecond','second'],2,'The first one was cancelled in time. That is already the core of debounce.')],
 task('Write debounce.',['Finish `debounce(fn, ms)`. It returns a new function.','When the new function is called, wait `ms` milliseconds, then call `fn`.','If it is called again before that, start the waiting time again. `fn` runs only once.','`fn` gets the values of the last call, and the right `this`.'],
`const search = debounce(text => console.log(text), 300);
typeof search; // "function"`,
`function debounce(fn, ms) {
}
`,'Keep the timer in a variable outside the inner function. For `this`, the inner function must not be an arrow, but the one inside `setTimeout` can be.',
 [see('Not at once','Called it, and looked straight away',"let n = 0;\nconst f = debounce(() => n++, 20);\nf();\nn",0),see('Once, after the time','Called it three times in a row, then waited',"let n = 0;\nconst f = debounce(() => n++, 20);\nf(); f(); f();\nawait new Promise(r => setTimeout(r, 60));\nn",1),see('With the last values','Called it with a, b and c, then waited',"const seen = [];\nconst f = debounce(x => seen.push(x), 20);\nf('a'); f('b'); f('c');\nawait new Promise(r => setTimeout(r, 60));\nseen.join() || 'nothing'",'c'),see('The waiting time starts again','Called it again after half of the time',"let n = 0;\nconst f = debounce(() => n++, 60);\nf();\nawait new Promise(r => setTimeout(r, 35)); f();\nawait new Promise(r => setTimeout(r, 35)); const early = n;\nawait new Promise(r => setTimeout(r, 60));\nearly + ' too early, ' + n + ' in the end'",'0 too early, 1 in the end'),see('It works again later','Called it, waited, and called it again',"let n = 0;\nconst f = debounce(() => n++, 10);\nf(); await new Promise(r => setTimeout(r, 40));\nf(); await new Promise(r => setTimeout(r, 40));\nn",2),see('this is right','Used it as a method of an object',"let name = 'nothing';\nconst cat = { name: 'Momo', hello: debounce(function () { name = this?.name ?? 'no object'; }, 10) };\ncat.hello(); await new Promise(r => setTimeout(r, 40));\nname",'Momo','Is the function you return an arrow? Then it has no `this` of its own.')],
`function debounce(fn, ms) {
  let timer;
  return function (...values) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, values), ms);
  };
}
`),
 'What is the difference between debounce and throttle?','Debounce waits until nothing has happened for a certain time, then runs once. That fits a search while typing. Throttle runs at most once per period, but also in between. That fits scrolling or dragging. Both use a closure that keeps a timer or the time of the last run. In React, the debounced function has to stay the same between renders, or it doesn’t work.'),
lesson('The Event Loop','Software','“In which order does this print?” is a favorite question. With two rules, you can answer all of them.',
 [['call stack','the functions that are running at the moment'],['task','a piece of work for later, such as a timer or a click'],['microtask','work that comes before the next task, such as `then` and what follows an `await`'],['blocking','the stack isn’t empty for a long time, so nothing else can happen']],
 [['tasks and microtasks, on MDN',mdn+'Web/API/HTML_DOM_API/Microtask_guide']],[
 js('Rule 1: the current code always runs to its end first.',`setTimeout(() => console.log('timer'), 0);
console.log('one');
console.log('two');`,['timer\none\ntwo','one\ntwo\ntimer','one\ntimer\ntwo'],1,'0 milliseconds means “as soon as you can”, not “now”.'),
 js('Rule 2: then all microtasks, and only after that the next task.',`setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
console.log('now');`,['now\npromise\ntimer','now\ntimer\npromise','promise\nnow\ntimer'],0,'The promise comes before the timer, although it was written later.'),
 js('An `async` function runs normally until its first `await`. The rest is a microtask.',`async function f() {
  console.log('a');
  await null;
  console.log('b');
}
f();
console.log('c');`,['a\nb\nc','c\na\nb','a\nc\nb'],2,'After `await`, the function gives control back, and `c` is next.'),
 js('The function that you give to `new Promise` runs at once. Only `then` is for later.',`new Promise(done => { console.log('1'); done(); })
  .then(() => console.log('3'));
console.log('2');`,['2\n1\n3','1\n2\n3','1\n3\n2'],1,'Many people get this one wrong.'),
 q('Browsers usually draw the page between two tasks.','A click starts a calculation of three seconds. You show “Please wait” just before it. What does the user see?',['Nothing changes for three seconds, then the result appears','“Please wait” appears at once, then the result','The result appears at once'],0,'The page can only be drawn when the stack is empty. Move the calculation into a worker, or start it after the next drawing.')],
 task('Predict the order, as you would in an interview.',['Finish `order(jobs)`. Each job is `[kind, name]`, in the order in which the code starts them.','`now` runs at once. `promise` is a microtask. `timer` is a task with 0 milliseconds.','`promise+timer` is a microtask that starts a new timer with the same name plus `!`. The microtask itself is also printed.','Return the names in the order in which they are printed.'],
`order([['timer', 'a'], ['promise', 'b'], ['now', 'c']]); // ["c", "b", "a"]`,
`function order(jobs) {
}
`,'Three lists: now, microtasks, timers. Where does the new timer of `promise+timer` go, compared with timers that were started before?',
 [ask('All three kinds',"order([['timer', 'a'], ['promise', 'b'], ['now', 'c']])",['c','b','a']),ask('Equal ones keep their order',"order([['promise', 'a'], ['now', 'b'], ['promise', 'c'], ['now', 'd']])",['b','d','a','c']),ask('A microtask that starts a timer',"order([['promise+timer', 'p'], ['timer', 't']])",['p','t','p!'],'The timer t was started first, while the code was still running.'),ask('Nothing','order([])',[])],
`function order(jobs) {
  const now = [], micro = [], timers = [], late = [];
  for (const [kind, name] of jobs) {
    if (kind === 'now') now.push(name);
    else if (kind === 'timer') timers.push(name);
    else {
      micro.push(name);
      if (kind === 'promise+timer') late.push(name + '!');
    }
  }
  return [...now, ...micro, ...timers, ...late];
}
`),
 'What does the event loop do?','JavaScript runs one thing at a time. The current code runs to its end. Then come all microtasks, such as then and the code after an await. After that, the event loop takes the next task, such as a timer or a click, and the page can be drawn in between. So a promise comes before a timer with 0 milliseconds, and a long calculation blocks everything.'),
lesson('Events And Delegation','Software','How a click travels through the page, and how one listener can serve a thousand buttons.',
 [['bubbling','an event goes from the element up through its parents'],['`target`','the element where it began'],['`currentTarget`','the element whose listener is running'],['delegation','one listener on the parent, instead of one on each child'],['`preventDefault`','stops what the browser would normally do, such as sending a form']],
 [['bubbling and delegation, on MDN',mdn+'Learn_web_development/Core/Scripting/Event_bubbling']],[
 q('A click on a button first reaches the button, then its parent, then the parent of that one. This is called bubbling.','A button is inside a card. Both have a click listener. You click the button. Which ones run?',['Only the one on the button','First the button’s, then the card’s','First the card’s, then the button’s'],1,'With `event.stopPropagation()`, it wouldn’t go on. Use that rarely, because others may be waiting for the event.'),
 q('`event.target` is where the click began. `event.currentTarget` is where the listener is.','The listener is on the card, and you click a picture in it. What is `event.target`?',['The card','The whole page','The picture'],2,'So with delegation, use `event.target.closest(\'button\')`. It finds the button, even if you hit the icon inside it.'),
 q('Delegation: one listener on the list. It also works for entries that are added later.','You add a new entry to a list. Each old entry has its own listener. What about the new one?',['It has none, until you add one','It copies the listener of the one before','It gets all of them'],0,'With a listener on the list, you wouldn’t have to do anything.'),
 q('`preventDefault` and `stopPropagation` are often mixed up.','A form shouldn’t reload the page. What do you call?',['`event.stopPropagation()`','`event.preventDefault()`','`return` at the start'],1,'It stops the browser’s own action. The event still goes on to the parents.')],
 page('Make a list in which you can delete each entry, with a single listener.',['Edit only app.js. The page has a form and a list, `#list`.','When the form is sent, add an `<li>` to the list: the text, and a button with the text `Delete`. Empty the box.','Don’t reload the page. Ignore an empty text.','Add one single click listener, on `#list`. It removes the entry whose `Delete` button was clicked.','A click on the text itself must not delete anything.'],['Add Tea: the list has three entries','Delete Tea: it is gone','Click on the word Milk: nothing happens'],
 {'index.html':`<h1>Shopping</h1>
<form><label>New <input></label> <button>Add</button></form>
<ul id="list">
  <li>Milk <button><b>Delete</b></button></li>
  <li>Rice <button><b>Delete</b></button></li>
</ul>
`,'style.css':dark+'li { padding: 6px 0; }\nbutton, input { font: inherit; padding: 4px 10px; }\n','app.js':`const list = document.querySelector('#list');
const form = document.querySelector('form');
`},'`event.target.closest(\'button\')` is null if no button was hit. From the button, `closest(\'li\')` finds the entry. Use `textContent` for the text, not `innerHTML`.',
 [see('Deletes an entry that was there','Clicked the word Delete next to Milk',"document.querySelector('#list li b').click();\n[...document.querySelectorAll('#list li')].map(x => x.firstChild.textContent.trim()).join(', ')",'Rice','You may have hit the <b> inside the button. closest finds the button around it.'),see('Adds an entry','Typed Tea and sent the form',"const input = document.querySelector('form input');\ninput.value = 'Tea';\ndocument.querySelector('form button').click();\nawait wait(10);\ndocument.querySelector('#list li:last-child').firstChild.textContent.trim() + ', box ' + (input.value ? 'not empty' : 'empty')",'Tea, box empty'),see('Deletes the new entry, too','Clicked Delete next to Tea',"const last = document.querySelector('#list li:last-child'), was = last.textContent.includes('Tea');\nlast.querySelector('button')?.click();\n!was ? 'Tea was never added' : document.querySelector('#list').textContent.includes('Tea') ? 'still there' : 'gone'",'gone'),see('Only the button deletes','Clicked the first entry itself, then its button',"const n = document.querySelectorAll('#list li').length, first = document.querySelector('#list li');\nfirst.click(); const m = document.querySelectorAll('#list li').length;\nfirst.querySelector('button').click(); const k = document.querySelectorAll('#list li').length;\nm < n ? 'a click on the text deletes it' : k === n - 1 ? 'only the button deletes' : 'the button doesn’t work'",'only the button deletes'),see('Text stays text','Added <i>x</i> and looked for a real <i> on the page',"const input = document.querySelector('form input');\ninput.value = '<i>x</i>';\ndocument.querySelector('form button').click();\nawait wait(10);\ndocument.querySelector('#list i') ? 'it became HTML' : document.querySelector('#list').textContent.includes('<i>x</i>') ? 'it stayed text' : 'it wasn’t added'",'it stayed text','What users type must never go into innerHTML.')],
 {'app.js':`const list = document.querySelector('#list');
const form = document.querySelector('form');

form.addEventListener('submit', event => {
  event.preventDefault();
  const input = form.querySelector('input');
  const text = input.value.trim();
  if (!text) return;
  const entry = document.createElement('li');
  entry.textContent = text + ' ';
  const button = document.createElement('button');
  button.textContent = 'Delete';
  entry.append(button);
  list.append(entry);
  input.value = '';
});

list.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) button.closest('li').remove();
});
`}),
 'What is event delegation?','Events bubble: a click goes from the element up through its parents. So instead of a listener on each button, I put one on the list. It looks at event.target, finds the button with closest, and knows which entry is meant. That needs less memory, and also works for entries that are added later. React does something similar: it listens at the root of the app.'),
lesson('Copies, Maps And Sets','Software','Why did changing the copy change the original? And when is a Map better than an object?',
 [['shallow copy','a new outer object, but the things inside are shared'],['deep copy','everything inside is copied, too'],['Map','keys of any type, in the order in which they were added'],['Set','a collection in which each value is there only once'],['WeakMap','a Map whose entries go away when nobody else uses the key'],['iterable','something you can go through with `for…of`']],
 [['deep copies, on MDN',mdn+'Glossary/Deep_copy'],['Map, on MDN',mdn+'Web/JavaScript/Reference/Global_Objects/Map']],[
 js('`{...object}` and `[...array]` make a shallow copy.',`const a = { name: 'Aki', tags: ['new'] };
const b = { ...a };
b.name = 'Mia';
b.tags.push('vip');
console.log(a.name, a.tags.length);`,['Mia 2','Aki 1','Aki 2'],2,'The name was copied, but both objects share the same `tags` array. In React, this is a typical reason why something doesn’t update.'),
 js('`structuredClone` makes a deep copy. The old trick with JSON loses some things.',`const x = { when: new Date(0), note: undefined };
const y = JSON.parse(JSON.stringify(x));
console.log(typeof y.when, 'note' in y);`,['string false','object true','object false'],0,'The date became a string, and undefined is gone. `structuredClone` keeps both, but can’t copy functions.'),
 js('The keys of an object are strings (or symbols). A Map takes anything.',`const seen = {};
seen[1] = 'number';
seen['1'] = 'text';
const map = new Map([[1, 'number'], ['1', 'text']]);
console.log(Object.keys(seen).length, map.size);`,['2 2','1 2','1 1'],1,'A Map also knows its size, and is made for adding and removing often. An object is good for a fixed set of fields.'),
 js('A Set keeps each value once. `has` finds it at once, while `includes` goes through the whole array.',`const names = ['b', 'a', 'b'];
console.log([...new Set(names)].join(''), new Set(names).has('a'));`,['aab true','ab true','ba true'],2,'A Set keeps the order in which values were added.'),
 js('You can go through arrays, strings, Maps and Sets with `for…of`. A generator, `function*`, makes your own such sequence.',`function* upTo(n) {
  for (let i = 1; i <= n; i++) yield i;
}
console.log([...upTo(3)].join('+'));`,['1+2+3','0+1+2','3'],0,'It calculates each value only when it is needed.')],
 task('Write a deep copy, another classic.',['Finish `deepCopy(value)`.','Simple values, such as numbers and texts, come back as they are.','For arrays and plain objects, make a new one, and copy everything inside in the same way.','If the same object appears twice, or contains itself, the copy has to have the same shape. Otherwise you would never finish.','Don’t use `structuredClone` or `JSON`.'],
`const a = { tags: ['new'] };
const b = deepCopy(a);
b.tags.push('vip');
a.tags.length; // 1`,
`function deepCopy(value, seen = new Map()) {
}
`,'The Map `seen` remembers the copy of each object. Put it in before you copy what is inside.',
 [ask('A simple value','deepCopy(5)',5),ask('null','deepCopy(null)',null,'typeof null is “object”.'),ask('The same content',"deepCopy({ a: [1, { b: 2 }] })",{a:[1,{b:2}]}),ask('The original stays as it was',"const a = { tags: [{ n: 1 }] };\nconst b = deepCopy(a);\nb.tags[0].n = 9;\na.tags[0].n",1),ask('An array is still an array','Array.isArray(deepCopy([1]))',true),ask('An object that contains itself',"const a = { name: 'x' };\na.self = a;\nconst b = deepCopy(a);\nb !== a && b.self === b",true,'Have you seen this object before? Then return its copy.'),see('Without the ready-made ones','Looked for structuredClone and JSON in your code','/structuredClone|JSON\\./.test(String(deepCopy)) ? "it uses one of them" : "neither"','neither')],
`function deepCopy(value, seen = new Map()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepCopy(value[key], seen);
  return copy;
}
`),
 'What is the difference between a shallow and a deep copy?','A shallow copy, such as {...object}, has new outer fields, but shares the arrays and objects inside. If I change something inside, both change. A deep copy copies everything, for example with structuredClone. In React I usually make a shallow copy of each level that changes. I use a Map when keys aren’t strings or change often, and a Set when each value should be there only once.')
];
const python=[
lesson('Lists, Dictionaries And Comprehensions','Algorithms','You solve LeetCode in Python. These tools make your answers shorter, and leave more time for thinking.',
 [['comprehension','a list, set or dictionary, built in one line'],['slice','a part of a list, such as `a[1:4]`'],['tuple','like a list, but it can’t be changed, so it can be a key'],['unpacking','giving several names at once, such as `a, b = b, a`']],
 [['lists and dictionaries, in the Python tutorial',docs+'tutorial/datastructures.html']],[
 py('A comprehension says what goes into the list, where it comes from, and under which condition.',`print([n * n for n in range(5) if n % 2 == 0])`,['[0, 4, 16]','[4, 16]','[0, 1, 4, 9, 16]'],0,'0, 2 and 4 are left, and each one is squared.'),
 py('A slice takes the start, but not the end. Negative numbers count from the back.',`a = [10, 20, 30, 40, 50]
print(a[1:3], a[-1], a[::-1][0])`,['[20, 30, 40] 50 50','[20, 30] 50 10','[20, 30] 50 50'],2,'`a[::-1]` is the list backwards. A slice is always a copy, and that costs O(n).'),
 py('`enumerate` gives the position as well, and `zip` goes through two lists at once.',`names = ['Aki', 'Mia']
ages = [30, 25]
for i, (name, age) in enumerate(zip(names, ages), start=1):
    print(i, name, age)`,['0 Aki 30\n1 Mia 25','1 Aki 30\n2 Mia 25','1 Aki Mia\n2 30 25'],1,'`zip` stops at the end of the shorter list.'),
 py('`Counter` counts, and `defaultdict` creates missing entries by itself.',`from collections import Counter, defaultdict
groups = defaultdict(list)
for word in ['tea', 'ox', 'cat']:
    groups[len(word)].append(word)
print(dict(groups), Counter('hello').most_common(1))`,["{3: ['tea', 'cat'], 2: ['ox']} [('l', 2)]","{3: ['cat'], 2: ['ox']} [('l', 2)]","{2: ['ox'], 3: ['tea', 'cat']} [('h', 1)]"],0,'A dictionary keeps the order in which keys were added.')],
 code('Turn a list of orders into an overview.',['Finish `totals(orders)`. Each order is `[customer, product, cents]`.','Return a list of `[customer, sum, products]`.','`sum` is everything this customer paid. `products` are the different products, sorted from a to z.','Sort the customers by sum, the largest first. If equal, by name.'],
`totals([['Mia', 'tea', 300], ['Aki', 'rice', 500], ['Mia', 'tea', 400]])  # [['Mia', 700, ['tea']], ['Aki', 500, ['rice']]]`,
`def totals(orders):
    pass`,'One dictionary for the sums, one for the products, with a set for each customer. Sort with key=lambda row: (-row[1], row[0]).',
 [['Two customers',[[['Mia','tea',300],['Aki','rice',500],['Mia','tea',400]]],[['Mia',700,['tea']],['Aki',500,['rice']]]],['Equal sums',[[['B','x',1],['A','y',1]]],[['A',1,['y']],['B',1,['x']]]],['Several products',[[['A','rice',1],['A','milk',2]]],[['A',3,['milk','rice']]]],['No orders',[[]],[]]],
`from collections import defaultdict

def totals(orders):
    sums = defaultdict(int)
    products = defaultdict(set)
    for customer, product, cents in orders:
        sums[customer] += cents
        products[customer].add(product)
    rows = [[c, sums[c], sorted(products[c])] for c in sums]
    return sorted(rows, key=lambda row: (-row[1], row[0]))`),
 'When do you use a list, a tuple, a set and a dictionary?','A list for things in an order that can change. A tuple for a fixed group of values, also as a key in a dictionary. A set if I only ask whether something is in it, or want each value once. A dictionary to find a value by its key. Looking something up takes O(n) in a list, but O(1) on average in a set or dictionary.'),
lesson('Python Traps','Algorithms','A few surprises that cost people their interview. Once you have seen them, they are harmless.',
 [['mutable','can be changed, such as a list, a dictionary or a set'],['default value','the value a parameter has if you don’t pass one'],['identity','whether two names mean the same object: `is`'],['reference','a name points to an object. Assigning doesn’t copy it']],
 [['common questions, from the Python documentation',docs+'faq/programming.html']],[
 py('A default value is created once, when the function is defined, and not at each call.',`def add(item, items=[]):
    items.append(item)
    return items

add('a')
print(add('b'))`,["['b']","['a', 'b']","['a']"],1,'Both calls share the same list. The usual solution: `items=None`, and create the list inside.'),
 py('`==` compares the content, and `is` asks whether it is the same object.',`a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b, a is c)`,['True True True','False False True','True False True'],2,'Use `is` for `None`: `if x is None`. For numbers and texts, use `==`.'),
 py('`*` repeats the reference, and doesn’t make copies.',`grid = [[0] * 2] * 2
grid[0][0] = 5
print(grid)`,['[[5, 0], [5, 0]]','[[5, 0], [0, 0]]','[[5, 5], [0, 0]]'],0,'Both rows are the same list. For a grid, write `[[0] * 2 for _ in range(2)]`. You need this in many LeetCode problems.'),
 py('If you remove something from a list while you go through it, you skip values.',`numbers = [2, 4, 5, 6]
for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)
print(numbers)`,['[5]','[4, 5]','[4, 5, 6]'],1,'After 2 is gone, 4 moves to its place, and the loop goes on to the next position. Build a new list instead.'),
 py('`//` rounds down, also below zero. And `sort()` changes the list, but returns nothing.',`print(-7 // 2, int(-7 / 2), [3, 1].sort())`,['-3 -3 [1, 3]','-4 -4 None','-4 -3 None'],2,'`int()` cuts off towards zero. If you want the sorted list, use `sorted()`.')],
 code('Repair a function with three traps.',['`run(calls)` is finished. It calls `clean` once for each list, and collects the results.','`clean(names, removed=[])` should return `[left, removed]`.','`left`: all names except the empty ones, in the same order. `removed`: how many were empty, for this call only.','The list that was passed in must not change.','Repair the function. You may rewrite all of it.'],
`run([['a', '', '', 'b']])  # [[['a', 'b'], 2, 4]]`,
`def run(calls):
    results = []
    for names in calls:
        left, removed = clean(names)
        results.append([left, removed, len(names)])
    return results

def clean(names, removed=[]):
    for name in names:
        if name is '':
            names.remove(name)
            removed.append(name)
    return [names, len(removed)]`,'Which list is shared between the calls? What happens to the second of two empty names? And does the caller’s list change?',
 [['Two empty ones in a row',[[['a','','','b']]],[[['a','b'],2,4]]],['Twice, independent of each other',[[['','a'],['','b']]],[[['a'],1,2],[['b'],1,2]]],['Nothing to remove',[[['x']]],[[['x'],0,1]]],['Only empty ones',[[['','','']]],[[[],3,3]]]],
`def run(calls):
    results = []
    for names in calls:
        left, removed = clean(names)
        results.append([left, removed, len(names)])
    return results

def clean(names):
    left = [name for name in names if name != '']
    return [left, len(names) - len(left)]`),
 'Why is a list as a default value a problem in Python?','The default value is created once, when the function is defined. If the function changes it, the next call sees the change. So I use None as the default, and create the list inside the function. Related traps: [[0] * n] * m repeats the same row, removing from a list during a loop skips values, and is compares identity, not content.'),
lesson('Generators And Decorators','Algorithms','Two Python features that interviewers like to ask about, because many people have used them without understanding them.',
 [['generator','a function with `yield`. It gives one value after the other, and pauses in between'],['lazy','calculated only when it is needed'],['decorator','a function that wraps another one: `@name` above it'],['iterator','an object from which you can take the next value with `next()`']],
 [['generators, in the Python documentation',docs+'howto/functional.html#generators'],['functools, with ready-made decorators',docs+'library/functools.html']],[
 py('A function with `yield` doesn’t run when you call it. It runs up to the next `yield` each time a value is needed.',`def count():
    print('start')
    yield 1
    yield 2

g = count()
print('ready')
print(next(g))`,['start\nready\n1','ready\n1','ready\nstart\n1'],2,'`count()` only creates the generator. The code begins with the first `next`.'),
 py('So a generator can describe endless things, and needs hardly any memory.',`from itertools import islice

def even():
    n = 0
    while True:
        yield n
        n += 2

print(list(islice(even(), 3)), sum(n for n in range(4)))`,['[0, 2, 4] 6','[2, 4, 6] 10','It never ends'],0,'With round brackets, a comprehension is a generator as well. You can read a file of 10 GB like this, line by line.'),
 py('You can go through a generator only once.',`squares = (n * n for n in [1, 2, 3])
print(sum(squares), sum(squares))`,['14 14','14 0','0 14'],1,'After the first time, it is empty. If you need the values again, make a list.'),
 py('A decorator takes a function and returns another one. `@lru_cache` remembers results.',`from functools import lru_cache
calls = 0

@lru_cache(maxsize=None)
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(10), calls)`,['55 177','89 11','55 11'],2,'Each number from 0 to 10 is calculated once. That turns 2ⁿ into n, and is allowed in most interviews if you can explain it.')],
 code('Write a generator and a decorator.',['`run(items, n)` is finished. It uses both.','`chunks(items, n)` is a generator. It gives lists of `n` values each, in order. The last one can be shorter.','`counted(f)` is a decorator. It returns a new function that does the same as `f`.','The new function has an attribute `calls` that says how often it was called. It starts at 0.'],
`run([1, 2, 3, 4, 5], 2)  # [[[1, 2], [3, 4], [5]], 3, True]
run([], 3)  # [[], 0, True]`,
`def run(items, n):
    @counted
    def copy(part, extra=None):
        return list(part)
    parts = [copy(part, extra=1) for part in chunks(items, n)]
    return [parts, copy.calls, hasattr(chunks([], 1), '__next__')]

def chunks(items, n):
    pass

def counted(f):
    pass`,'range(0, len(items), n) gives the start of each part. A function can have attributes: inner.calls = 0. Pass on everything with *args, **kwargs.',
 [['A shorter end',[[1,2,3,4,5],2],[[[1,2],[3,4],[5]],3,true]],['Nothing',[[],3],[[],0,true]],['It fits exactly',[['a','b'],1],[[['a'],['b']],2,true]],['One large part',[[1,2],9],[[[1,2]],1,true]]],
`def run(items, n):
    @counted
    def copy(part, extra=None):
        return list(part)
    parts = [copy(part, extra=1) for part in chunks(items, n)]
    return [parts, copy.calls, hasattr(chunks([], 1), '__next__')]

def chunks(items, n):
    for start in range(0, len(items), n):
        yield items[start:start + n]

def counted(f):
    def inner(*args, **kwargs):
        inner.calls += 1
        return f(*args, **kwargs)
    inner.calls = 0
    return inner`),
 'What is a generator, and what is a decorator?','A generator is a function with yield. It calculates one value at a time, when it is needed, so it uses little memory and can even be endless. You can go through it only once. A decorator takes a function and returns a new one that does something before or after, such as measuring time, checking rights or remembering results. @lru_cache is an example I use for recursion.'),
lesson('Classes And Type Hints In Python','Algorithms','Design questions in Python need classes. A few special methods make them pleasant to use.',
 [['`__init__`','sets up a new object'],['`__repr__`','how the object looks when you print it'],['`__eq__` and `__lt__`','what `==` and `<` mean for your objects'],['dataclass','a class for which Python writes these methods'],['type hint','says which type is expected. Python itself doesn’t check it']],
 [['dataclasses, in the Python documentation',docs+'library/dataclasses.html'],['type hints, in the Python documentation',docs+'library/typing.html']],[
 py('Without `__eq__`, two objects are only equal if they are the same one. A dataclass compares the content.',`from dataclasses import dataclass

class A:
    def __init__(self, x):
        self.x = x

@dataclass
class B:
    x: int

print(A(1) == A(1), B(1) == B(1), B(1))`,['False True B(x=1)','True True B(x=1)','False False B(1)'],0,'The dataclass also gets `__init__` and a readable `__repr__`.'),
 py('A value in the class itself is shared by all objects. What belongs to one object goes into `__init__`.',`class Team:
    people = []

    def join(self, name):
        self.people.append(name)

a, b = Team(), Team()
a.join('Aki')
print(b.people)`,['[]',"['Aki']",'An error'],1,'It is the trap with the default list again. Write `self.people = []` in `__init__`.'),
 py('Type hints are for people and tools, such as mypy or your editor. Python ignores them when it runs.',`def double(n: int) -> int:
    return n * 2

print(double('ab'))`,['An error','4','abab'],2,'It runs, although the hint says int. A type checker would report it. `int | None` means that None is possible, too.'),
 py('`@property` makes a method look like a field.',`class Box:
    def __init__(self, side):
        self.side = side

    @property
    def area(self):
        return self.side ** 2

box = Box(3)
box.side = 4
print(box.area)`,['9','16','An error'],1,'It is calculated each time you ask, so it always fits the current side.')],
 code('Write a class for a waiting list with priorities.',['`run(steps)` is finished. It calls your methods.','Write the class `Waiting`. Use `heapq`.','`add(name, urgency)` adds someone. A larger number is more urgent.','`next()` removes and returns the name of the most urgent one. If equal, whoever came first. If nobody is waiting, return `None`.','`len(waiting)` has to give the number of people. That is the method `__len__`.'],
`run([['add', 'Aki', 1], ['add', 'Mia', 5], ['next']])  # ['Mia', 1]
run([['next']])  # [None, 0]`,
`def run(steps):
    waiting = Waiting()
    results = []
    for name, *values in steps:
        answer = getattr(waiting, name)(*values)
        if name == 'next':
            results.append(answer)
    return results + [len(waiting)]

class Waiting:
    pass`,'heapq always gives the smallest. So push (-urgency, number, name), where number counts up with each add.',
 [['The most urgent first',[[['add','Aki',1],['add','Mia',5],['next']]],['Mia',1]],['Nobody there',[[['next']]],[null,0]],['Equally urgent',[[['add','Z',2],['add','A',2],['next'],['next']]],['Z','A',0]],['Mixed',[[['add','A',1],['next'],['add','B',1],['add','C',3],['next'],['next'],['next']]],['A','C','B',null,0]]],
`import heapq

def run(steps):
    waiting = Waiting()
    results = []
    for name, *values in steps:
        answer = getattr(waiting, name)(*values)
        if name == 'next':
            results.append(answer)
    return results + [len(waiting)]

class Waiting:
    def __init__(self):
        self.heap = []
        self.count = 0

    def add(self, name: str, urgency: int) -> None:
        heapq.heappush(self.heap, (-urgency, self.count, name))
        self.count += 1

    def next(self) -> str | None:
        return heapq.heappop(self.heap)[2] if self.heap else None

    def __len__(self) -> int:
        return len(self.heap)`),
 'What does a dataclass do, and what are type hints for?','A dataclass writes __init__, __repr__ and __eq__ for me, from the list of fields. It is good for objects that mainly hold data. Type hints say which types are expected. Python doesn’t check them when it runs, but editors and tools such as mypy do, so mistakes are found before the program starts.')
];
const styles=[
lesson('Semantic HTML And Accessibility','Software','Use the element that means what you want. Then keyboards, screen readers and search engines understand your page.',
 [['semantic','the element says what it is: `nav`, `main`, `button`'],['screen reader','a program that reads the page aloud'],['`alt`','the text that stands for a picture'],['ARIA','extra attributes for the cases in which HTML has no fitting element'],['focus','the element that gets what you type']],
 [['semantics, on MDN',mdn+'Glossary/Semantics'],['an introduction to accessibility, from the W3C','https://www.w3.org/WAI/fundamentals/accessibility-intro/']],[
 q('A `<button>` can be reached with Tab, reacts to Enter and Space, and is announced as a button.','You use `<div onclick>` instead. What is missing?',['The color','All of that','Only the text'],1,'You would have to rebuild it yourself. So: a button does something, and a link goes somewhere.'),
 q('Screen readers can jump from heading to heading, and to `main` or `nav`.','How do you choose between `h2` and `h3`?',['By their place in the outline of the page','By the size of the letters','At random'],0,'You change the size in CSS. Don’t skip a level.'),
 q('Every field needs a `<label>`. A placeholder isn’t enough, because it disappears when you type.','What do you gain from a label, besides the name for screen readers?',['The form is sent faster','The field gets longer','A click on the text also selects the field'],2,'That helps everyone, above all on a phone with a small checkbox.'),
 q('`alt` says what the picture means here. If it is only decoration, leave the text empty: `alt=""`.','A picture shows your logo and leads to the home page. What is a good `alt`?',['“image.png”','“Tea shop, home page”','“A round green picture with a white cup”'],1,'What counts is what it is for. Without any `alt`, some programs read the file name aloud.'),
 q('Text needs enough contrast: at least 4.5 to 1 for normal text. And color alone must not carry the meaning.','A wrong field is only marked with a red frame. What is better?',['A brighter red','A larger frame','A text next to it as well: “Enter a valid email”'],2,'About one in twelve men sees colors differently.')],
 page('Turn a pile of divs into a page that everyone can use.',['Edit only index.html.','The large text becomes the only `<h1>`. The part around the links becomes a `<nav>`, and the main part a `<main>`.','The two “links” become real `<a href>` elements that lead to `#menu` and `#contact`.','The email box gets a `<label>` with the text `Email`, and the type `email`.','The clickable div `Subscribe` becomes a `<button>`. The picture gets an `alt` that says what it shows.'],['It looks nearly the same as before','You can reach everything with the Tab key'],
 {'index.html':`<div class="big">Tea house</div>
<div>
  <span>Menu</span>
  <span>Contact</span>
</div>
<div>
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='60'%3E%3Crect width='90' height='60' rx='8' fill='%233a9d70'/%3E%3C/svg%3E">
  <p>News by email, once a month.</p>
  <input placeholder="Email">
  <div class="button">Subscribe</div>
</div>
`,'style.css':dark+`h1, .big { font-size: 30px; font-weight: bold; margin: 0 0 12px; }
a { color: #8ec5ff; margin-right: 12px; }
button, .button { font: inherit; display: inline-block; padding: 8px 14px; background: #1f4d3a; color: white; border: 1px solid #3a9d70; border-radius: 6px; }
`},'A label can go around the field: <label>Email <input type="email"></label>. Or connect them with for and id.',
 [see('One main heading','Looked for h1',"[...document.querySelectorAll('h1')].map(x => x.textContent.trim()).join(', ') || 'no h1'",'Tea house'),see('Areas have names','Looked for nav and main',"['nav', 'main'].filter(x => document.querySelector(x)).join(' and ') || 'neither'",'nav and main'),see('Real links','Read the links in nav',"[...document.querySelectorAll('nav a')].map(a => a.textContent.trim() + ' ' + a.getAttribute('href')).join(', ') || 'no links in nav'",'Menu #menu, Contact #contact'),see('The field has a name','Read the label and the type of the field',"const i = document.querySelector('input');\n(i?.labels?.[0]?.textContent.trim() || 'no label') + ', ' + (i?.type || 'no field')",'Email, email'),see('A real button','Looked for the button',"document.querySelector('button')?.textContent.trim() || 'no button'",'Subscribe'),see('The picture has a text','Read alt',"(document.querySelector('img')?.getAttribute('alt') || '').trim().length > 2 ? 'a text' : 'nothing'",'a text')],
 {'index.html':`<h1>Tea house</h1>
<nav>
  <a href="#menu">Menu</a>
  <a href="#contact">Contact</a>
</nav>
<main>
  <img alt="A green cup of tea" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='60'%3E%3Crect width='90' height='60' rx='8' fill='%233a9d70'/%3E%3C/svg%3E">
  <p>News by email, once a month.</p>
  <label>Email <input type="email"></label>
  <button>Subscribe</button>
</main>
`}),
 'How do you make a page accessible?','I start with the right elements: button, a, nav, main, headings in order, and a label for each field. That gives me keyboard use and names for screen readers. Pictures get a useful alt. I check the contrast, and never use color alone. I try the page with only the keyboard, and see where the focus is. ARIA is for what HTML can’t say. An automatic check such as Lighthouse finds part of the problems, but not all.'),
lesson('The Box Model And Specificity','Software','Why is this box wider than I said, and why does my rule not work? Two questions that explain most CSS trouble.',
 [['padding','space inside the border'],['margin','space outside the border'],['`box-sizing`','says whether `width` includes padding and border'],['specificity','which rule wins if several fit'],['stacking context','a group in which `z-index` is compared']],
 [['the box model, on MDN',mdn+'Learn_web_development/Core/Styling_basics/Box_model'],['specificity, on MDN',mdn+'Web/CSS/CSS_cascade/Specificity']],[
 q('Normally, `width` is only the content. Padding and border come on top.','`width: 200px; padding: 20px; border: 5px solid`. How wide is the box?',['250 pixels','200 pixels','225 pixels'],0,'200 + 2 × 20 + 2 × 5. With `box-sizing: border-box`, it would be 200. Most projects set that for everything.'),
 q('An id counts more than a class, and a class more than an element. If equal, the later rule wins.','`#menu a { color: red }` and `.link { color: blue }` both fit. Which color?',['Blue','Red','A mix of both'],1,'One id beats any number of classes. So use classes for styling, and `!important` almost never.'),
 q('`relative` stays in place, but children can refer to it. `absolute` leaves the flow and refers to the nearest parent that isn’t `static`. `fixed` refers to the window. `sticky` scrolls along until it sticks.','A badge should sit in the corner of a card. What do you need?',['`fixed` on the badge','`absolute` on both','`relative` on the card, `absolute` on the badge'],2,'Without `relative` on the card, the badge would go to the corner of the page.'),
 q('`z-index` is only compared within the same stacking context. A parent with `opacity` below 1, `transform`, or a position with a `z-index` starts a new one.','A menu has `z-index: 9999`, and is still behind something. Why?',['9999 is too small','Its parent is in a context that lies further back as a whole','z-index only works for pictures'],1,'Then a larger number doesn’t help. Look at the parents.'),
 q('`display: none` removes an element completely. `visibility: hidden` leaves its place empty. `opacity: 0` only makes it transparent.','Which one can still be clicked?',['`opacity: 0`','`display: none`','`visibility: hidden`'],0,'For screen readers, too, the first two are gone, but not the transparent one.')],
 page('Repair a card, without touching the HTML.',['Edit only style.css.','`.card` is 240 pixels wide in total, with 20 pixels of padding and a border of 2 pixels.','The card is in the middle of the page, with the same space on the left and right.','`.badge` sits in the top right corner of the card, 8 pixels from the inner edge of the border, whatever the text says.','The title in the card should have the color `rgb(111, 207, 151)`. Something stronger is in the way at the moment. Don’t use `!important`.'],['The card is in the middle','“New” is in its top right corner','The title is green'],
 {'index.html':`<div class="card" id="card">
  <span class="badge">New</span>
  <h2 class="title">Green tea</h2>
  <p>Fresh from Kyoto.</p>
</div>
`,'style.css':dark+`#card h2 { color: white; margin: 0; }

.card { width: 240px; padding: 20px; border: 2px solid #484b50; }
.badge { background: #e5482d; padding: 2px 8px; }
.title { color: rgb(111, 207, 151); }
`},'border-box, margin: 0 auto, position. For the title, you can write the rule at the top without the id, or repeat the id in yours.',
 [see('240 pixels in total','Measured the card',"Math.round(document.querySelector('.card').getBoundingClientRect().width) + ' wide, padding ' + getComputedStyle(document.querySelector('.card')).paddingLeft",'240 wide, padding 20px'),see('In the middle','Compared the space on both sides',"const c = document.querySelector('.card').getBoundingClientRect(), w = document.documentElement.clientWidth;\nMath.abs(c.left - (w - c.right)) < 2 ? 'the same on both sides' : Math.round(c.left) + ' left, ' + Math.round(w - c.right) + ' right'",'the same on both sides'),see('The badge is in the corner','Measured from the inner edge of the border',"const c = document.querySelector('.card').getBoundingClientRect(), b = document.querySelector('.badge').getBoundingClientRect();\nMath.round(b.top - c.top - 2) + ' from the top, ' + Math.round(c.right - 2 - b.right) + ' from the right'",'8 from the top, 8 from the right','What does an absolute element refer to?'),see('The title is green','Read its color',"getComputedStyle(document.querySelector('.title')).color",'rgb(111, 207, 151)'),see('Without !important','Looked at the rules',"[...document.styleSheets].some(s => /!important/.test([...s.cssRules].map(r => r.cssText).join())) ? 'there is one' : 'none'",'none')],
 {'style.css':dark+`.card { box-sizing: border-box; width: 240px; padding: 20px; border: 2px solid #484b50; margin: 0 auto; position: relative; }
.badge { background: #e5482d; padding: 2px 8px; position: absolute; top: 8px; right: 8px; }
.card h2 { margin: 0; }
.title { color: rgb(111, 207, 151); }
`}),
 'Explain the box model, and how CSS decides which rule wins.','Each element is a box: content, padding, border, margin. Normally, width is only the content. With border-box, it includes padding and border, so I set that everywhere. If several rules fit, the more specific one wins: id before class before element. If they are equal, the later one wins. Inline styles are stronger, and !important is stronger still, which is why I avoid it.'),
lesson('Flexbox And Grid','Software','Almost every layout is one of these two. Know which one to take, and the most important properties.',
 [['flex container','an element with `display: flex`. Its children line up in a row or column'],['main axis','the direction in which they line up'],['`justify-content`','spreads them along the main axis'],['`align-items`','places them across the main axis'],['`fr`','a share of the free space in a grid']],
 [['Flexbox, on MDN',mdn+'Learn_web_development/Core/CSS_layout/Flexbox'],['Grid, on MDN',mdn+'Learn_web_development/Core/CSS_layout/Grids']],[
 q('Flexbox works in one direction: a row or a column. Grid works in both: rows and columns at once.','A gallery of cards in even rows and columns. What fits better?',['Flexbox','Grid','A table'],1,'A menu bar, on the other hand, is a typical case for Flexbox. You can use one inside the other.'),
 q('In a row, `justify-content` works from left to right, and `align-items` from top to bottom.','`flex-direction: column` is set. What does `justify-content: center` do now?',['It centers from top to bottom','It centers from left to right','Nothing'],0,'The main axis is vertical now. That is what confuses most people.'),
 q('`flex: 1` means: take what is left. If several have it, they share.','A search bar: a box and a button. The box should fill the rest. What do you do?',['`width: 100%` on both','`flex: 1` on the button','`flex: 1` on the box'],2,'The button keeps its natural size.'),
 q('`grid-template-columns: 200px 1fr` makes two columns: one fixed, one for the rest.','What does `repeat(3, 1fr)` make?',['Three columns of the same width','Three rows','One column, three times as wide'],0,'`gap` puts space between them, but not around the outside.')],
 page('Lay out a small page with Flexbox and Grid.',['Edit only style.css.','`header` uses Flexbox. The logo is on the far left, and the menu on the far right. Both are centered vertically.','`.items` uses Grid, with three columns of the same width and 10 pixels between the items.','The first item, `.wide`, takes up two columns.','`.hello` is centered in `.stage`, in both directions.'],['The logo is on the left, and the menu on the right','Three columns, and the first item is twice as wide','“Hello” is in the middle of its box'],
 {'index.html':`<header>
  <b class="logo">茶</b>
  <nav>Menu</nav>
</header>
<div class="items">
  <div class="wide">1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
  <div>5</div>
</div>
<div class="stage"><span class="hello">Hello</span></div>
`,'style.css':dark+`.logo { font-size: 40px; }
.items > div { background: #1f4d3a; padding: 10px; }
.stage { height: 120px; border: 1px solid #484b50; margin-top: 16px; }

header { }
.items { }
.wide { }
`},'space-between, align-items: center, repeat(3, 1fr), span 2. For the stage, place-items: center in a grid does both at once.',
 [see('Left and right','Measured the header',"const h = document.querySelector('header').getBoundingClientRect(), a = document.querySelector('.logo').getBoundingClientRect(), b = document.querySelector('nav').getBoundingClientRect();\nMath.round(a.left - h.left) < 2 && Math.round(h.right - b.right) < 2 && b.left > a.right ? 'at both ends' : 'not at both ends'",'at both ends'),see('Centered vertically','Compared the middle of the logo with the middle of the menu',"const a = document.querySelector('.logo').getBoundingClientRect(), b = document.querySelector('nav').getBoundingClientRect(), d = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2);\nd < 2 ? 'the same height' : Math.round(d) + ' pixels apart'",'the same height'),see('Three equal columns','Measured the last three items',"const r = [...document.querySelectorAll('.items > div')].slice(2).map(x => x.getBoundingClientRect());\nr.every(x => Math.abs(x.top - r[0].top) < 2 && Math.abs(x.width - r[0].width) < 2) ? 'side by side, equally wide' : 'not in one row, or not equally wide'",'side by side, equally wide'),see('10 pixels between them','Measured the space between items 3 and 4',"const r = [...document.querySelectorAll('.items > div')].map(x => x.getBoundingClientRect());\nMath.round(r[3].left - r[2].right)",10),see('The first one is wide','Compared items 1 and 2',"const [a, b] = [...document.querySelectorAll('.items > div')].map(x => x.getBoundingClientRect());\nMath.abs(a.width - 2 * b.width - 10) < 2 && Math.abs(a.top - b.top) < 2 ? 'two columns' : 'not two columns'",'two columns'),see('Hello is in the middle','Compared the middle of the box and of the text',"const s = document.querySelector('.stage').getBoundingClientRect(), t = document.querySelector('.hello').getBoundingClientRect();\nMath.abs(s.left + s.right - t.left - t.right) < 4 && Math.abs(s.top + s.bottom - t.top - t.bottom) < 4 ? 'in the middle' : 'not in the middle'",'in the middle')],
 {'style.css':dark+`.logo { font-size: 40px; }
.items > div { background: #1f4d3a; padding: 10px; }
.stage { height: 120px; border: 1px solid #484b50; margin-top: 16px; display: grid; place-items: center; }

header { display: flex; justify-content: space-between; align-items: center; }
.items { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.wide { grid-column: span 2; }
`}),
 'How do you center something, and when do you use Flexbox or Grid?','To center, I use display: grid with place-items: center on the parent, or display: flex with justify-content and align-items. Flexbox is for one direction, such as a menu bar, where the content decides the size. Grid is for rows and columns at once, where the layout decides. Often the page is a grid, and the parts inside use Flexbox.'),
lesson('Responsive Pages','Software','One page for a phone, a tablet and a wide screen. It is easier if you begin with the small one.',
 [['media query','CSS that only applies under a condition, such as a minimum width'],['mobile first','the basic rules are for small screens, and wider ones add something'],['viewport','the visible part of the page'],['`rem`','the font size of the page, often 16 pixels'],['`srcset`','a list of pictures in several sizes, from which the browser chooses']],
 [['responsive design, on MDN',mdn+'Learn_web_development/Core/CSS_layout/Responsive_Design']],[
 q('Mobile first: the normal rules fit a phone. `@media (min-width: 700px)` adds what wider screens get.','Why not the other way round?',['Phones don’t understand media queries','A single column is the simplest layout, so you add less than you would have to undo','Wide screens are rare'],1,'And a phone that ignores something still gets a working page.'),
 q('Without `<meta name="viewport" content="width=device-width, initial-scale=1">`, phones pretend to be about 980 pixels wide.','What do you see then?',['The normal page, but very small','A white page','Only the first column'],0,'And your media queries don’t work as you expect. It is a small line that is often forgotten.'),
 q('`px` is fixed. `rem` follows the font size that the user has chosen in the browser. `em` follows the font size of the element. `%` follows the parent, and `vw` the window.','Someone has set a larger font in the browser. Which text grows?',['`font-size: 16px`','Both','`font-size: 1rem`'],2,'So use `rem` for text.'),
 q('Often you need no media query at all: `repeat(auto-fit, minmax(150px, 1fr))` makes as many columns as fit.','The box is 500 pixels wide, without gaps. How many columns are there?',['5','3','1'],1,'Three times 150 fits, and they share the rest: about 167 pixels each.')],
 page('Make a page that fits every width.',['Edit only style.css.','`.cards` has as many columns as fit. Each one is at least 140 pixels wide, and they share the rest. The gap is 10 pixels.','The picture is never wider than its parent, and keeps its proportions.','The heading has the size `1.5rem`. From a window width of 700 pixels, it has `2.5rem`, with a media query.','Nothing may stick out to the side.'],['Make the window narrower: the columns become fewer','The picture shrinks along with it'],
 {'index.html':`<h1>Gallery</h1>
<img class="photo" alt="A green hill" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='300' viewBox='0 0 1200 300'%3E%3Crect width='1200' height='300' fill='%231f4d3a'/%3E%3Ccircle cx='600' cy='420' r='320' fill='%233a9d70'/%3E%3C/svg%3E">
<div class="cards">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
  <div>Four</div>
</div>
`,'style.css':dark+`.cards > div { background: #292b2e; padding: 14px; }

h1 { }
.photo { }
.cards { }
`},'max-width: 100% together with height: auto. auto-fit and minmax for the columns.',
 [see('Columns on a narrow screen','Made .cards 320 pixels wide and counted the columns',"const c = document.querySelector('.cards');\nc.style.width = '320px';\nconst r = [...c.children].map(x => x.getBoundingClientRect()), n = r.filter(x => Math.abs(x.top - r[0].top) < 2).length;\nc.style.width = '';\nn",2),see('Columns on a wide screen','Made .cards 640 pixels wide and counted the columns',"const c = document.querySelector('.cards');\nc.style.width = '640px';\nconst r = [...c.children].map(x => x.getBoundingClientRect()), n = r.filter(x => Math.abs(x.top - r[0].top) < 2).length, gap = Math.round(r[1].left - r[0].right);\nc.style.width = '';\nn + ', gap ' + gap",'4, gap 10'),see('The picture fits','Compared the picture with the page',"const p = document.querySelector('.photo').getBoundingClientRect();\ndocument.body.style.width = '260px';\nconst s = document.querySelector('.photo').getBoundingClientRect();\ndocument.body.style.width = '';\ns.width <= 261 && Math.abs(s.width / s.height - 4) < 0.1 ? 'it shrinks and keeps its proportions' : s.width > 261 ? 'it sticks out' : 'it is distorted'",'it shrinks and keeps its proportions'),see('A media query from 700 pixels','Read your media queries',"const m = [...document.styleSheets[0].cssRules].filter(r => r.media).map(r => r.media.mediaText);\nm.some(x => /min-width:\\s*700px|width\\s*>=\\s*700px/.test(x)) ? 'found' : m.length ? m.join() : 'none'",'found'),see('The size of the heading','Compared the heading with the width of the window',"const size = parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize), wide = innerWidth >= 700;\nsize === (wide ? 2.5 : 1.5) ? 'right for this width' : size + 'rem'",'right for this width'),see('Nothing sticks out','Compared the page with the window',"document.documentElement.scrollWidth > document.documentElement.clientWidth ? 'something sticks out' : 'everything fits'",'everything fits')],
 {'style.css':dark+`.cards > div { background: #292b2e; padding: 14px; }

h1 { font-size: 1.5rem; }
.photo { max-width: 100%; height: auto; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }

@media (min-width: 700px) {
  h1 { font-size: 2.5rem; }
}
`}),
 'How do you make a page responsive?','I begin with the narrow layout, and add rules for wider screens with min-width. The viewport line has to be in the head. Many layouts need no media query: a grid with auto-fit and minmax, or Flexbox with wrap. Pictures get max-width: 100%, and srcset so that phones load smaller files. For text I use rem, so that the user’s own setting counts. I test at several widths and with a larger font.'),
lesson('Fast Pages','Software','A slow page loses visitors. Know what to measure, and the few things that help most.',
 [['LCP','how long until the largest part is visible. Good: up to 2.5 seconds'],['INP','how long the page takes to react to a click. Good: up to 200 milliseconds'],['CLS','how much things jump while loading. Good: up to 0.1'],['`defer`','load the script at the same time, but run it only when the HTML is ready'],['bundle','the JavaScript files, packed together for the browser']],
 [['the three Web Vitals, from Google','https://web.dev/articles/vitals']],[
 q('Measure first, with Lighthouse or the browser’s Performance tab, and with real visitors.','Your own laptop shows the page in half a second. What does that tell you?',['Little. Try a slow phone and a slow network, too','The page is fast','The server is slow'],0,'Many visitors have an older phone and a weak connection.'),
 q('A normal `<script>` in the head stops the browser: it loads and runs the script before it goes on reading the HTML. `defer` runs it at the end, in order. `async` runs it as soon as it is there.','A script needs the finished page and another script. What do you choose?',['`async`','`defer`','Neither, in the head'],1,'`async` is for independent things, such as counting visitors. Scripts with `type="module"` are deferred anyway.'),
 q('Things jump if the browser doesn’t know how large a picture will be.','What prevents that?',['A smaller file','A loading animation','`width` and `height` on the picture'],2,'Then the browser keeps the place free. The same goes for ads and for text that comes later.'),
 q('`loading="lazy"` loads a picture only when it is nearly visible.','Which picture should not have it?',['The large one at the top','The tenth one in the gallery','The one in the footer'],0,'It is needed at once, and is often the LCP. It can even get `fetchpriority="high"`.'),
 q('Often the largest part is JavaScript. Load only what this page needs: this is called code splitting.','The chart library is 400 KB, and only one page uses it. What do you do?',['Load it on every page, so that it is in the cache','Load it with `import()` when that page is opened','Write your own'],1,'In React, that is what `lazy` is for. Compression and caching help as well.')],
 page('Repair the HTML of a slow page.',['Edit only index.html.','Every picture gets a `width` and a `height`. The first one is 600 × 200, and the others are 300 × 200.','The two pictures in the gallery are only loaded when they are nearly visible.','The first picture must not wait, so it doesn’t get this attribute.','`shop.js` runs only when the HTML is ready. `count.js` is independent of everything, and runs as soon as it is there.'],['The page looks the same','All five checks are green'],
 {'index.html':`<script src="shop.js"></script>
<script src="count.js"></script>
<h1>Tea shop</h1>
<img class="hero" alt="Tea fields" src="hero.jpg">
<p>Fresh tea, sent today.</p>
<section class="gallery">
  <img alt="Green tea" src="green.jpg">
  <img alt="Black tea" src="black.jpg">
</section>
`,'style.css':dark+'img { max-width: 100%; height: auto; background: #1f4d3a; }\n'},'The attributes are width, height, loading, defer and async. In HTML, width has no unit.',
 [see('The first picture has its size','Read width and height',"const i = document.querySelector('.hero');\ni.getAttribute('width') + ' × ' + i.getAttribute('height')",'600 × 200'),see('So do the others','Read width and height in the gallery',"[...document.querySelectorAll('.gallery img')].map(i => i.getAttribute('width') + ' × ' + i.getAttribute('height')).join(', ')",'300 × 200, 300 × 200'),see('The gallery can wait','Read loading',"[...document.querySelectorAll('.gallery img')].map(i => i.loading).join(', ')",'lazy, lazy'),see('The first one doesn’t wait','Read loading',"document.querySelector('.hero').loading === 'lazy' ? 'it waits' : 'it loads at once'",'it loads at once'),see('The scripts','Read defer and async',"const f = n => { const s = document.querySelector('script[src=\"' + n + '\"]'); return !s ? 'missing' : s.hasAttribute('defer') ? 'defer' : s.hasAttribute('async') ? 'async' : 'neither'; };\nf('shop.js') + ', ' + f('count.js')",'defer, async')],
 {'index.html':`<script src="shop.js" defer></script>
<script src="count.js" async></script>
<h1>Tea shop</h1>
<img class="hero" alt="Tea fields" src="hero.jpg" width="600" height="200">
<p>Fresh tea, sent today.</p>
<section class="gallery">
  <img alt="Green tea" src="green.jpg" width="300" height="200" loading="lazy">
  <img alt="Black tea" src="black.jpg" width="300" height="200" loading="lazy">
</section>
`},'The pictures don’t exist here, so you only see their texts. The checks read your HTML.'),
 'A page is slow. What do you do?','I measure first, with Lighthouse and with data from real visitors: LCP, INP and CLS. Then I look at the largest things. Pictures get the right size and format, width and height, and lazy loading further down. JavaScript is split, so that each page loads only what it needs, and scripts get defer. Files are compressed and cached, ideally from a CDN. After each change, I measure again.')
];
const typescript=[
lesson('Types And Inference','Software','Most React jobs today use TypeScript. It is JavaScript with types that are checked before the program runs.',
 [['inference','TypeScript works out the type by itself'],['annotation','you write the type down: `name: string`'],['`interface` and `type`','names for the shape of an object'],['strict','the setting that checks everything properly, null as well'],['`any` and `unknown`','`any` switches the check off. `unknown` makes you check first']],
 [['the most common types, in the TypeScript handbook',hand+'2/everyday-types.html']],[
 q('The types disappear when the code is translated into JavaScript. In the browser, there are none.','A server sends a text where your type says `number`. What happens when the program runs?',['TypeScript throws an error','The text becomes a number','Nothing checks it, so you have a text'],2,'TypeScript only checks your code. What comes from outside, you have to check yourself.'),
 q('You don’t have to write every type. For `const n = 5`, TypeScript knows it.','Where should you write types?',['At the parameters of functions, and at data from outside','At every variable','Nowhere'],0,'For the result of a function, a type is often good, too: then a mistake shows up in the function, and not at the caller.','function double(n: number) {\n  return n * 2; // TypeScript knows: number\n}'),
 q('A `?` means that a field may be missing. In strict mode, you then have to deal with undefined.','What does TypeScript say?',['Nothing, it is fine','`user.email` is possibly undefined','`toLowerCase` doesn’t exist'],1,'With `user.email?.toLowerCase()` it works. This check alone prevents a large part of typical errors.','interface User { name: string; email?: string }\n\nfunction clean(user: User) {\n  return user.email.toLowerCase();\n}'),
 q('`interface` and `type` can both describe an object. `type` can also name other things, such as “this or that”. An `interface` can be extended later.','Which one do you use?',['Only `interface` is allowed','Only `type` is allowed','What the team uses. For objects, both work'],2,'What counts is that it is the same everywhere in a project.'),
 q('With `any`, everything is allowed. With `unknown`, you may only use a value after you have checked it.','You get data that you know nothing about. What do you choose?',['`any`, because it is shorter','`unknown`, because then nobody forgets the check','`never`'],1,'One `any` spreads: everything that comes from it is unchecked as well.')],
 typed('Describe an order, and calculate its total.',['Write an `interface` called `Item`: `name` is a text, `cents` a number, and `amount` a number that may be missing.','`total(items)` gets a list of `Item`, and returns a number.','Add up `cents` times `amount`. If the amount is missing, it is 1.','Don’t use `any` or `as`.'],['`total([{ name: \'Tea\', cents: 300 }])` gives 300','A price in quotation marks is reported as a mistake'],
`function total(items) {
}
`,'items: Item[]. For a missing amount, ?? helps.',
 [clean,noAny,accepts('An order without an amount',"total([{ name: 'Tea', cents: 300 }]);"),accepts('An order with an amount',"const n: number = total([{ name: 'Tea', cents: 300, amount: 2 }]);"),rejects('A price as text is a mistake',"total([{ name: 'Tea', cents: '300' }]);"),rejects('A missing price is a mistake',"total([{ name: 'Tea' }]);"),ask('It calculates correctly',"total([{ name: 'Tea', cents: 300, amount: 2 }, { name: 'Rice', cents: 500 }])",1100),ask('An amount of 0','total([{ name: \'Tea\', cents: 300, amount: 0 }])',0,'0 is a real amount. Did you use || instead of ??')],
`interface Item {
  name: string;
  cents: number;
  amount?: number;
}

function total(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.cents * (item.amount ?? 1), 0);
}
`),
 'What does TypeScript give you, and what doesn’t it?','It finds mistakes before the program runs: wrong names, missing fields, values that could be undefined. The editor can help more, and large changes are safer. But the types are gone when it runs, so data from a server or a form still has to be checked. I use strict mode, avoid any, and take unknown when I don’t know what I get.'),
lesson('Unions And Narrowing','Software','“Either this or that” is where TypeScript becomes really useful, for example for loading, error and success.',
 [['union','one of several types: `string | number`'],['literal type','an exact value as a type, such as `\'small\'`'],['narrowing','after a check, TypeScript knows the type more exactly'],['discriminated union','each variant has a field that says which one it is'],['`never`','a type without any value. It shows that you forgot a case']],
 [['narrowing, in the TypeScript handbook',hand+'2/narrowing.html']],[
 q('With a union, you may only do what works for all of its types. After a check, you may do more.','What may you write in the last line?',['Nothing, `x` is still both','`x.toFixed(2)`','`x.toUpperCase()`'],1,'The text has already left the function, so only the number remains.','function show(x: string | number) {\n  if (typeof x === \'string\') return x;\n  // here\n}'),
 q('Literal types list what is allowed.','What does TypeScript say about `resize(\'larg\')`?',['It is an error, and it often suggests “large”','It is fine, because it is a string','It becomes “large” by itself'],0,'With a plain `string`, you would only notice when nothing happens.','type Size = \'small\' | \'large\';\nfunction resize(size: Size) {}'),
 q('Give each variant a field that says what it is. Then impossible combinations can’t even be written.','What is better than `{ loading: boolean, error?: string, data?: User }`?',['Three separate variables','The same, with `any`','A union with `status: \'loading\' | \'error\' | \'done\'`, in which only “done” has data'],2,'With the first one, loading and error could both be there at once.'),
 q('`never` helps you not to forget a case.','Later, someone adds a third shape. What happens?',['TypeScript reports this line, because `shape` is no longer `never`','Nothing, until a user finds it','The function returns 0'],0,'So the compiler shows you every place that you have to change.','switch (shape.kind) {\n  case \'circle\': return 3.14 * shape.r ** 2;\n  case \'square\': return shape.side ** 2;\n  default: { const forgotten: never = shape; return forgotten; }\n}')],
 typed('Describe the state of a request, so that nothing impossible can happen.',['Write a type `State`, a union of three objects. Each has the field `status`.','`\'loading\'` has nothing else. `\'error\'` has `message`, a text. `\'done\'` has `names`, a list of texts.','`describe(state)` returns a text.','For loading: `Loading…`. For an error: `Error: ` and the message. When it is done: the names, with `, ` between them, or `Nobody` if the list is empty.'],['`describe({ status: \'loading\' })` gives “Loading…”','An error without a message is reported as a mistake'],
`type State = { status: string };

function describe(state: State): string {
  return '';
}
`,'type State = { status: \'loading\' } | { … } | { … }. After if (state.status === …), TypeScript knows the fields.',
 [clean,noAny,accepts('Loading',"const a: State = { status: 'loading' };"),accepts('Done',"const b: State = { status: 'done', names: ['Aki'] };"),rejects('An error needs a message',"const c: State = { status: 'error' };"),rejects('Loading has no names',"const d: State = { status: 'loading', names: ['Aki'] };"),rejects('Only these three',"const e: State = { status: 'waiting' };"),ask('Texts for all three',"[describe({ status: 'loading' }), describe({ status: 'error', message: 'offline' }), describe({ status: 'done', names: ['Aki', 'Mia'] })]",['Loading…','Error: offline','Aki, Mia']),ask('Nobody',"describe({ status: 'done', names: [] })",'Nobody')],
`type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; names: string[] };

function describe(state: State): string {
  if (state.status === 'loading') return 'Loading…';
  if (state.status === 'error') return 'Error: ' + state.message;
  return state.names.join(', ') || 'Nobody';
}
`,'You can copy “Loading…” from here. The … is one character.'),
 'What is a discriminated union, and what is it good for?','It is a union of several object types that all have a field with a fixed value, such as status. When I check this field, TypeScript knows which variant I have, and which other fields there are. I use it for the state of a request: loading, error or done. Then there can’t be data and an error at once, and with never, the compiler tells me if I forget a case.'),
lesson('Generics','Software','A generic function works with many types, and still knows which one it has.',
 [['generic','a type with a gap: `<T>` is filled in when you use it'],['type parameter','the name for the gap, usually `T`'],['constraint','what the type has to have at least: `T extends { id: number }`'],['`keyof`','the names of all fields of a type'],['utility type','a ready-made helper, such as `Partial`, `Pick`, `Omit` or `Record`']],
 [['generics, in the TypeScript handbook',hand+'2/generics.html'],['utility types, in the TypeScript handbook',hand+'utility-types.html']],[
 q('With `any`, you lose the type. With `T`, it goes through the function.','What type does `first([\'a\', \'b\'])` have?',['`any`','`T`','`string | undefined`'],2,'TypeScript sees texts, and fills in `string` for `T`. You don’t have to write it.','function first<T>(list: T[]): T | undefined {\n  return list[0];\n}'),
 q('You know generics already: `Array<string>` is the same as `string[]`.','What is `Promise<User>`?',['A user that promises something','A promise that will give a `User`','A list of users'],1,'`useState<User | null>(null)` works in the same way.'),
 q('Inside the function, you know nothing about `T`, unless you demand something.','What does `<T extends { id: number }>` allow?',['Using `item.id`','Only objects that have nothing but `id`','Only numbers'],0,'More fields are allowed. They aren’t lost, either: you get back the full type.'),
 q('Utility types make new types from old ones, so you don’t have to repeat yourself.','A form changes some fields of a user. What type does the change have?',['`User`','`any`','`Partial<User>`'],2,'All fields become optional. `Omit<User, \'id\'>` leaves out one, and `Pick<User, \'name\'>` takes only one.')],
 typed('Write two generic helpers that you will really use.',['`groupBy(list, key)` puts a list into groups. `key` is a function that returns a text for each entry.','It returns an object: each text leads to a list of the entries that belong to it. Use the type `Record<string, T[]>`.','`pluck(list, name)` gets the name of a field, and returns a list of its values.','`name` may only be a field that really exists, and the result has the right type. Don’t use `any` or `as`.'],['`pluck(people, \'age\')` is a `number[]`','`pluck(people, \'agee\')` is reported as a mistake'],
`function groupBy(list, key) {
}

function pluck(list, name) {
}
`,'For pluck, you need two gaps: <T, K extends keyof T>. The type of one value is then T[K].',
 [clean,noAny,accepts('The type of a field is kept',"const ages: number[] = pluck([{ name: 'Aki', age: 30 }], 'age');"),rejects('A field that doesn’t exist',"pluck([{ name: 'Aki' }], 'agee');"),rejects('The type isn’t mixed up',"const wrong: string[] = pluck([{ name: 'Aki', age: 30 }], 'age');"),accepts('Groups know their entries',"const n: number = groupBy([{ name: 'Aki', age: 30 }], p => p.name)['Aki'][0].age;"),rejects('key has to return a text',"groupBy([{ age: 30 }], p => p.age);"),ask('Makes groups',"groupBy(['tea', 'ox', 'cat'], w => String(w.length))",{3:['tea','cat'],2:['ox']}),ask('Takes out a field',"pluck([{ a: 1 }, { a: 2 }], 'a')",[1,2])],
`function groupBy<T>(list: T[], key: (entry: T) => string): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const entry of list) {
    const name = key(entry);
    groups[name] ??= [];
    groups[name].push(entry);
  }
  return groups;
}

function pluck<T, K extends keyof T>(list: T[], name: K): T[K][] {
  return list.map(entry => entry[name]);
}
`),
 'What are generics good for?','They let me write a function or type once for many types, without losing the information. With first<T>(list: T[]), a list of users gives me a user. With any, I would get anything. With extends, I demand what I need, such as an id. keyof makes sure that a field really exists. And for everyday work, there are ready-made ones, such as Partial, Pick, Omit and Record.'),
lesson('Checking Data From Outside','Software','TypeScript believes what you say about a server’s answer. So how do you make sure that it is true?',
 [['type guard','a function that checks a value and tells TypeScript its type'],['`x is User`','the return type of such a function'],['type assertion','`as User`: you claim it, and nobody checks'],['schema','a description of the data from which checks can be made, for example with Zod']],
 [['type guards, in the TypeScript handbook',hand+'2/narrowing.html#using-type-predicates']],[
 q('`await response.json()` gives you `any`. TypeScript doesn’t know what the server sends.','What does `const user = (await response.json()) as User` check?',['That all fields are there','Nothing at all','Only the name'],1,'If a field is missing, you notice much later, in a completely different place.'),
 q('Better: take it as `unknown`, check it once at the border, and then rely on it everywhere.','What is the advantage?',['The error appears where the wrong data comes in','The program needs no types any more','The server gets faster'],0,'And all code behind it needs no further checks.'),
 q('A type guard returns true or false, and its return type says what that means.','What does TypeScript know after `if (isUser(x))`?',['That `x` isn’t null, but nothing more','Only that `isUser` returned something','That `x` is a `User`, inside this block'],2,'But it believes your function. If you forget a field in it, the mistake gets through.','function isUser(x: unknown): x is User { … }'),
 q('For large data, people use a library such as Zod. You describe the data once, and get both: the check and the type.','Why is that better than a type and a separate check?',['Both can’t drift apart','It needs no memory','Types are then checked by the server'],0,'`z.infer<typeof schema>` gives you the type.')],
 typed('Write a guard for data that you can’t trust.',['The type `User` is given. Don’t change it.','`isUser(value)` gets `unknown`. It returns `true` only if `id` is a number, `name` is a text, and `tags` is a list that contains only texts.','Its return type has to tell TypeScript that it is a `User`.','`readUsers(value)` gets `unknown`. If it is a list, return the entries that are users. Otherwise, return an empty list.','Don’t use `any` or `as`.'],['After `isUser(x)`, you may write `x.name`','`readUsers(\'broken\')` gives an empty list'],
`interface User {
  id: number;
  name: string;
  tags: string[];
}

function isUser(value: unknown) {
  return false;
}

function readUsers(value: unknown) {
  return [];
}
`,'First: typeof value === \'object\' && value !== null. Then \'id\' in value, and after that TypeScript lets you look at value.id. list.filter(isUser) keeps the type.',
 [clean,noAny,accepts('TypeScript knows it is a User',"const x: unknown = 1; if (isUser(x)) { const n: string = x.name; }"),accepts('readUsers returns users',"const names: string[] = readUsers([]).map(u => u.name);"),ask('A right one',"isUser({ id: 1, name: 'Aki', tags: ['new'] })",true),ask('An id as text',"isUser({ id: '1', name: 'Aki', tags: [] })",false),ask('A wrong tag',"isUser({ id: 1, name: 'Aki', tags: ['a', 5] })",false),ask('null, and missing fields',"[isUser(null), isUser({}), isUser('Aki')]",[false,false,false]),ask('Only the right ones stay',"readUsers([{ id: 1, name: 'Aki', tags: [] }, { id: 2 }, null]).map(u => u.name)",['Aki']),ask('Not a list',"readUsers('broken')",[])],
`interface User {
  id: number;
  name: string;
  tags: string[];
}

function isUser(value: unknown): value is User {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'number'
    && 'name' in value && typeof value.name === 'string'
    && 'tags' in value && Array.isArray(value.tags)
    && value.tags.every(tag => typeof tag === 'string');
}

function readUsers(value: unknown): User[] {
  return Array.isArray(value) ? value.filter(isUser) : [];
}
`),
 'How do you handle an API’s answer in TypeScript?','I treat it as unknown, and check it once, where it comes in. For small data, I write a type guard with the return type x is User. For larger data, I use a schema library such as Zod, which gives me the check and the type at once. I don’t use as, because it checks nothing. If the data is wrong, I show an error there, and the rest of the code can rely on the types.')
];
/** stage: which group of the course it belongs to. New groups are described in index.html. */
export const gapLessons=[...javascript.map(l=>({...l,stage:0})),...reactGapLessons.map(l=>({...l,stage:1})),...styles.map(l=>({...l,stage:12})),...typescript.map(l=>({...l,stage:13})),...python.map(l=>({...l,stage:14}))];
