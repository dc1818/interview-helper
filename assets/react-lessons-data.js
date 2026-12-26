// React lessons, written for this site. They start from zero and follow the course's topics in order.
// after: what the learner does before the question is asked. shows: tests render the code and compare the page's text.
const r=(say,code,ask,options,answer,because,after='')=>({say,code,ask,options,answer,because,after,react:true});
const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
const lesson='https://www.theodinproject.com/lessons/node-path-react-new-',learn='https://react.dev/learn/';
export const reactLessons=[
{title:'Passing Data Between Components',url:lesson+'passing-data-between-components',more:learn+'passing-props-to-a-component',
 why:'What a component is, and how one hands information to another.',
 steps:[
  r('React builds a page out of components. A component is a function that returns what should appear. The part that looks like HTML is called JSX. Inside it, curly braces mean "work this out in JavaScript".',
`function App() {
  const name = 'Aki';
  return <h1>Hello, {name.toUpperCase()}</h1>;
}`,'What does the page show?',['Hello, {name.toUpperCase()}','Hello, AKI','Hello, Aki'],1,'The braces run the JavaScript, and the result goes on the page.'),
  r('Once you have written a component, you can use it like a tag, as often as you like. The values you pass are called props. They arrive together as one object, which is usually unpacked with curly braces.',
`function Greeting({ name }) {
  return <p>Hi {name}</p>;
}

function App() {
  return (
    <div>
      <Greeting name="Mia" />
      <Greeting name="Ken" />
    </div>
  );
}`,'What does the page show?',['Hi Mia\nHi Ken','Hi Ken','Hi name\nHi name'],0,'Each use of Greeting gets its own props. Component names start with a capital, so React knows they aren’t normal HTML tags.'),
  r('Text goes in quotes. Anything else goes in braces: numbers, true or false, arrays and functions. You can give a prop a default for when it is left out.',
`function Price({ amount, currency = 'USD' }) {
  return <p>{amount * 2} {currency}</p>;
}

function App() {
  return (
    <div>
      <Price amount={5} />
      <Price amount={3} currency="JPY" />
    </div>
  );
}`,'What does the page show?',['10 USD\n6 USD','55 USD\n33 JPY','10 USD\n6 JPY'],2,'The first one has no currency, so it uses the default.'),
  q('Props only travel down, from parent to child, and a child must never change them. When a child has something to tell its parent, the parent passes down a function for the child to call.','What happens when the button is clicked?',['Child changes save','Parent’s handleSave runs','Nothing, because props only go down'],1,'The function belongs to Parent, and Child just calls it. This is how information goes back up.',
`function Child({ onSave }) {
  return <button onClick={onSave}>Save</button>;
}

function Parent() {
  function handleSave() {
    console.log('Saved');
  }
  return <Child onSave={handleSave} />;
}`)],
 task:{react:true,page:true,files:{'App.jsx':`export function ProductCard() {
  return (
    <div>
      <button>Buy</button>
    </div>
  );
}

export default function App() {
  function handleBuy(name) {
    console.log('Bought ' + name);
  }

  return (
    <div>
      <ProductCard name="Tea" price={5} onBuy={handleBuy} />
      <ProductCard name="Rice" price={12} onSale={true} onBuy={handleBuy} />
    </div>
  );
}
`},hint:'Unpack the props: function ProductCard({ name, price, onSale = false, onBuy }). Use {onSale && <p>Sale</p>} to show something only sometimes. For the button: onClick={() => onBuy(name)}.',
  solution:`export function ProductCard({ name, price, onSale = false, onBuy }) {
  return (
    <div>
      <h2>{name}</h2>
      <p>\${price}</p>
      {onSale && <p>Sale</p>}
      <button onClick={() => onBuy(name)}>Buy</button>
    </div>
  );
}

export default function App() {
  function handleBuy(name) {
    console.log('Bought ' + name);
  }

  return (
    <div>
      <ProductCard name="Tea" price={5} onBuy={handleBuy} />
      <ProductCard name="Rice" price={12} onSale={true} onBuy={handleBuy} />
    </div>
  );
}`},
 question:'What are props, and how does a child component send something back to its parent?',answer:'Props are the values a parent passes to a child. The child can read them but must not change them. To send something back, the parent passes a function as a prop, and the child calls it with the information.'},

{title:'Keys In React',url:lesson+'keys-in-react',more:learn+'rendering-lists',
 why:'Show lists, and help React keep track of which item is which.',
 steps:[
  r('To show a list, turn each item into JSX with map. React puts the resulting array on the page in order.',
`const drinks = ['tea', 'milk', 'water'];

function App() {
  return (
    <ul>
      {drinks
        .filter(drink => drink !== 'milk')
        .map(drink => <li key={drink}>{drink}</li>)}
    </ul>
  );
}`,'What does the page show?',['tea\nmilk\nwater','tea\nwater','milk'],1,'It is ordinary JavaScript: filter drops milk, and map makes an li for each one left.'),
  q('Each item in a list needs a key. When the list changes, React compares the old and new keys to see what was added, removed or moved.','What makes a good key?',['Something that belongs to the item, such as its id','A new random number each time','The item’s colour'],0,'A key must stay the same for the same item, and be different from the others in that list. A random key makes React rebuild everything every time.'),
  q('Using the position (0, 1, 2) as the key looks fine until the list changes. Remove the first item, and every other item gets a new position.','Three rows each have a text box with something typed in it. The keys are positions. You delete the first row. What goes wrong?',['Nothing','React shows an error and stops','The typed text ends up beside the wrong rows'],2,'React thinks the last row went away, because key 2 is the one missing. The boxes stay where they were while the names move up.'),
  q('The key goes on the outermost element inside map. It is only for React: your component can’t read it as a prop.','Where does the key belong?',['On the <p> inside Row','On <Row /> inside map','On the <div> around the list'],1,'map creates the Row elements, so each Row needs the key. If Row also needs the id, pass it again as a normal prop.',
`function Row({ user }) {
  return <div><p>{user.name}</p></div>;
}

function List({ users }) {
  return <div>{users.map(user => <Row user={user} />)}</div>;
}`)],
 task:{react:true,page:true,files:{'App.jsx':`export function TaskList({ tasks }) {
  return <ul></ul>;
}

const today = [
  { id: 'a1', title: 'Review kanji', done: true },
  { id: 'b2', title: 'Learn keys', done: false },
];

export default function App() {
  return <TaskList tasks={today} />;
}
`},hint:'First: if (tasks.length === 0) return <p>Nothing to do</p>; Then map each task to <li key={task.id}>. Two tasks may have the same title, so the title isn’t a safe key.',
  solution:`export function TaskList({ tasks }) {
  if (tasks.length === 0) return <p>Nothing to do</p>;
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>{task.done ? '✓ ' : ''}{task.title}</li>
      ))}
    </ul>
  );
}

const today = [
  { id: 'a1', title: 'Review kanji', done: true },
  { id: 'b2', title: 'Learn keys', done: false },
];

export default function App() {
  return <TaskList tasks={today} />;
}`},
 question:'Why does React need keys, and why can the array index be a bad one?',answer:'Keys tell React which item is which between renders, so it can move, add or remove the right ones. An index describes a position, not an item. If the list is reordered or something is removed, state and typed text can end up on the wrong item.'},

{title:'Introduction To State',url:lesson+'introduction-to-state',more:learn+'state-a-components-memory',
 why:'State is a component’s memory. Changing it is how the page changes.',
 steps:[
  r('React draws a component by calling its function. That is a render. After that, React doesn’t watch your ordinary variables, so changing one does nothing to the page.',
`function App() {
  let count = 0;
  function add() {
    count = count + 1;
  }
  return <button onClick={add}>Clicked {count} times</button>;
}`,'You click the button twice. What does it show?',['Clicked 2 times','Clicked 1 times','Clicked 0 times'],2,'count really did become 2, but nobody told React to draw again. This is the problem state solves.',`document.querySelector('button').click();await wait(20);document.querySelector('button').click();await wait(20);`),
  r('useState gives a component a value that React remembers. It hands you two things: the value now, and a function that changes it. Calling that function also asks React to draw the component again.',
`import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,'You click the button twice. What does it show?',['Clicked 2 times','Clicked 0 times','Clicked 1 times'],0,'Each click stores a new number, and React calls App again. This time useState returns the stored number. The 0 is only used the first time.',`document.querySelector('button').click();await wait(20);document.querySelector('button').click();await wait(20);`),
  r('Each component on the page has its own separate state, even if two come from the same function.',
`import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

function App() {
  return (
    <div>
      <p><Counter /></p>
      <p><Counter /></p>
    </div>
  );
}`,'You click the first button three times. What do the two buttons show?',['3\n3','3\n0','0\n3'],1,'The state belongs to that one Counter on the page. If both should match, the parent keeps the state and passes it down as props.',`for(let i=0;i<3;i++){document.querySelector('button').click();await wait(20)}`),
  q('useState is a hook, a special function that starts with use. React matches hooks by the order they are called, so they must run in the same order every time.','Which is allowed?',['Calling useState inside an if','Calling useState inside a click handler','Calling useState at the top of the component'],2,'At the top it runs on every render, always in the same order. Put the if after your hooks.')],
 task:{react:true,page:true,files:{'App.jsx':`import { useState } from 'react';

export default function App() {
  // Make the state here.

  return (
    <div>
      <p>0</p>
      <button>−</button>
      <button>+</button>
      <button>Reset</button>
    </div>
  );
}
`},hint:'You need one piece of state: const [count, setCount] = useState(0). For −, Math.max(0, count - 1) stops at zero. "Well done" doesn’t need state of its own, because count >= 3 already tells you.',
  solution:`import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{count}</p>
      <button onClick={() => setCount(Math.max(0, count - 1))}>−</button>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(0)}>Reset</button>
      {count >= 3 && <p>Well done</p>}
    </div>
  );
}`},
 question:'What is state in React, and why can’t you just change a normal variable?',answer:'State is data a component remembers between renders. Calling its set function stores the new value and makes React render again, so the page matches the data. Changing a normal variable doesn’t tell React anything, and the variable starts over on the next render.'},

{title:'More On State',url:lesson+'more-on-state',more:learn+'queueing-a-series-of-state-updates',
 why:'The parts of state that catch almost everyone.',
 steps:[
  r('State doesn’t change in the middle of a render. During one click, count is a fixed snapshot, however many times you call setCount.',
`import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);
  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }
  return <button onClick={addThree}>{count}</button>;
}`,'You click once. What does the button show?',['3','0','1'],2,'count is 0 all through this click, so you asked for 1 three times.',`document.querySelector('button').click();await wait(20);`),
  r('If the new value depends on the old one, pass a function instead. React gives it the latest value each time.',
`import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);
  function addThree() {
    setCount(n => n + 1);
    setCount(n => n + 1);
    setCount(n => n + 1);
  }
  return <button onClick={addThree}>{count}</button>;
}`,'You click once. What does the button show?',['3','1','0'],0,'React runs the three functions in turn: 0 to 1, 1 to 2, 2 to 3.',`document.querySelector('button').click();await wait(20);`),
  r('React decides whether something changed by checking if it is a different object or array. If you edit the old one, it looks the same to React.',
`import { useState } from 'react';

function App() {
  const [items, setItems] = useState(['tea']);
  function add() {
    items.push('rice');
    setItems(items);
  }
  return <button onClick={add}>{items.join(', ')}</button>;
}`,'You click once. What does the button show?',['tea, rice','tea','rice'],1,'It is still the same array, so React skips the render. Make a new one: setItems([...items, \'rice\']).',`document.querySelector('button').click();await wait(20);`),
  q('To change one thing inside an object, copy the object and replace that part. For an array, use map to change an item, filter to remove one, and spread to add one.','user is { name: \'Aki\', level: 38 }. Which line correctly raises the level?',['user.level = 39; setUser(user);','setUser({ ...user, level: 39 });','setUser({ level: 39 });'],1,'The first edits the old object. The last one loses the name, because setUser replaces the whole value.'),
  q('Keep as little state as you can. If a value can be worked out from what you already have, work it out while rendering.','You have tasks in state. How should you get the number left to do?',['const left = tasks.filter(task => !task.done).length;','A second useState that you update on every change','A global variable'],0,'Two copies of the same fact can disagree. One calculated from the other can’t.')],
 task:{react:true,page:true,files:{'App.jsx':`import { useState } from 'react';

let nextId = 1;

export default function App() {
  const [text, setText] = useState('');
  const [tasks, setTasks] = useState([]);

  function add(event) {
    event.preventDefault();

  }

  function toggle(id) {

  }

  return (
    <div>
      <form onSubmit={add}>
        <input aria-label="New task" value={text} onChange={event => setText(event.target.value)} />
        <button>Add</button>
      </form>
      <ul>
      </ul>
      <p>0 left</p>
    </div>
  );
}
`},hint:'add: if (!text.trim()) return; then setTasks([...tasks, { id: nextId++, title: text, done: false }]) and setText(\'\'). toggle: setTasks(tasks.map(task => task.id === id ? { ...task, done: !task.done } : task)).',
  solution:`import { useState } from 'react';

let nextId = 1;

export default function App() {
  const [text, setText] = useState('');
  const [tasks, setTasks] = useState([]);
  const left = tasks.filter(task => !task.done).length;

  function add(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setTasks([...tasks, { id: nextId++, title: text, done: false }]);
    setText('');
  }

  function toggle(id) {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, done: !task.done } : task
    ));
  }

  return (
    <div>
      <form onSubmit={add}>
        <input aria-label="New task" value={text} onChange={event => setText(event.target.value)} />
        <button>Add</button>
      </form>
      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggle(task.id)} />
              {task.title}
            </label>
          </li>
        ))}
      </ul>
      <p>{left} left</p>
    </div>
  );
}`},
 question:'Why should you never change a state object or array directly?',answer:'React compares the old and new value to decide whether to render. If you edit the same object, nothing looks different, so the page may not update. Make a copy with the change and pass that to the set function. It also keeps earlier renders correct.'},

{title:'How To Deal With Side Effects',url:lesson+'how-to-deal-with-side-effects',more:learn+'synchronizing-with-effects',
 why:'Connect a component to things outside React, such as timers and servers.',
 steps:[
  q('Rendering should only work out what to show. Anything that reaches outside, such as starting a timer or fetching data, is a side effect. useEffect runs that code after React has updated the page.','Which of these is a side effect?',['Adding two props together','Starting a timer','Choosing which text to show'],1,'The timer lives outside the component and keeps going after the render is finished.'),
  r('The array at the end lists the values the effect depends on. React runs the effect after the first render, and again only when one of those values changes. An empty array means only at the start.',
`import { useState, useEffect } from 'react';

let runs = 0;

function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    runs = runs + 1;
  }, []);
  return <button onClick={() => setCount(count + 1)}>{count} clicks, {runs} runs</button>;
}`,'You click twice. What does the button show?',['2 clicks, 3 runs','2 clicks, 0 runs','2 clicks, 1 runs'],2,'App rendered three times, but the empty array let the effect run only once. With no array at all, it would run after every render.',`document.querySelector('button').click();await wait(20);document.querySelector('button').click();await wait(20);`),
  q('If an effect starts something, it should also stop it. Return a function from the effect: React calls it before running the effect again, and when the component leaves the page.','What happens without the cleanup line?',['The timer never starts','The timer keeps running after the component is gone','React stops it for you'],1,'Old timers pile up, waste work and cause strange bugs. The cleanup function prevents that.',
`useEffect(() => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}, []);`),
  q('Many effects aren’t needed. If you can work something out from props or state, do it while rendering. If it happens because of a click, put it in the click handler.','You have firstName and lastName in state. How do you get the full name?',['An effect that sets a fullName state','A timer that checks for changes','const fullName = firstName + \' \' + lastName;'],2,'An effect would draw the page once with the old name, then again with the new one. Working it out is simpler and always right.')],
 task:{react:true,page:true,files:{'App.jsx':`import { useState, useEffect } from 'react';

export function Stopwatch({ running }) {
  const [ticks, setTicks] = useState(0);

  return <p>{ticks}</p>;
}

export default function App() {
  const [running, setRunning] = useState(false);
  return (
    <div>
      <Stopwatch running={running} />
      <button onClick={() => setRunning(!running)}>{running ? 'Stop' : 'Start'}</button>
    </div>
  );
}
`},hint:'Inside useEffect: if (!running) return; then start setInterval(() => setTicks(n => n + 1), 50) and return a function that clears it. The dependency array is [running]. Use n => n + 1, because the effect only sees the ticks from when it started.',
  solution:`import { useState, useEffect } from 'react';

export function Stopwatch({ running }) {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTicks(n => n + 1), 50);
    return () => clearInterval(timer);
  }, [running]);

  return <p>{ticks}</p>;
}

export default function App() {
  const [running, setRunning] = useState(false);
  return (
    <div>
      <Stopwatch running={running} />
      <button onClick={() => setRunning(!running)}>{running ? 'Stop' : 'Start'}</button>
    </div>
  );
}`},
 question:'What does the dependency array in useEffect do, and what is the cleanup function for?',answer:'The array lists the values the effect uses, so React runs it again only when one of them changes. An empty array means once, after the first render. The cleanup function undoes what the effect started, such as a timer. It runs before the effect runs again and when the component is removed.'},

{title:'Project: Memory Card',url:lesson+'memory-card',more:learn+'thinking-in-react',
 why:'A small game that uses props, keys and state together.',
 steps:[
  q('The rules: click every card once. After each click the cards are shuffled. Click the same card twice and your score goes back to 0, but your best score stays.','Which facts have to be in state?',['Score, best score, clicked cards and whether you lost','Which cards were clicked, the best score and the card order','Only the score'],1,'The score is just how many cards you have clicked, so it can be worked out. Keeping state small leaves fewer things to go wrong.'),
  q('State should live in the closest component above everything that needs it. This is called lifting state up.','The score text and the cards both need to know what was clicked. Where does that state go?',['In each Card','In a file outside React','In App, which passes it down'],2,'App sits above both. Each Card only gets its name and a function to call when clicked.'),
  q('sort and many shuffles change the array they are given. State must not be edited, so shuffle a copy.','Which line is safe?',['setOrder(shuffle([...order]));','shuffle(order); setOrder(order);','order.sort(); setOrder([]);'],0,'[...order] is a new array, so the old state stays untouched and React sees the change.')],
 task:{react:true,page:true,files:{'App.jsx':`import { useState } from 'react';

const cards = ['猫', '犬', '鳥', '魚', '馬', '牛'];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function Card({ name, onPick }) {
  return <button onClick={() => onPick(name)}>{name}</button>;
}

export default function App() {
  const [order, setOrder] = useState(cards);

  function pick(name) {

  }

  return (
    <div>
      <p>Score: 0</p>
      <p>Best: 0</p>
    </div>
  );
}
`},hint:'Add const [clicked, setClicked] = useState([]) and a best score. In pick: if clicked.includes(name), setClicked([]). Otherwise make next = [...clicked, name], save it, and setBest(Math.max(best, next.length)). Shuffle a copy each time. The score is clicked.length.',
  solution:`import { useState } from 'react';

const cards = ['猫', '犬', '鳥', '魚', '馬', '牛'];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function Card({ name, onPick }) {
  return <button onClick={() => onPick(name)}>{name}</button>;
}

export default function App() {
  const [order, setOrder] = useState(cards);
  const [clicked, setClicked] = useState([]);
  const [best, setBest] = useState(0);

  function pick(name) {
    if (clicked.includes(name)) {
      setClicked([]);
    } else {
      const next = [...clicked, name];
      setClicked(next);
      setBest(Math.max(best, next.length));
    }
    setOrder(shuffle([...order]));
  }

  return (
    <div>
      <p>Score: {clicked.length}</p>
      <p>Best: {best}</p>
      {order.map(name => <Card key={name} name={name} onPick={pick} />)}
    </div>
  );
}`},
 question:'How did you decide what to keep in state, and where to keep it?',answer:'I kept only what can’t be worked out: the clicked cards, the best score and the order. The score is the number of clicked cards. It all lives in App, the closest parent of everything that needs it. The cards only get their name and a function to call.'}
];
