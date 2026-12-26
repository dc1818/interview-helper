// React lessons beyond the course: what interviews ask about rendering, sharing state, hooks and errors. Written for this site.
import {q,lesson} from './lesson-parts.js';
const learn='https://react.dev/learn/',ref='https://react.dev/reference/',clear='\n__errors.length = 0;';
const r=(say,code,ask,options,answer,because)=>({say,code,ask,options,answer,because,react:true});
const see=(name,did,run,want,tip)=>({name,did,run,want,tip:()=>tip||''});
const react=(goal,todo,look,starter,hint,checks,solution,note)=>({page:true,react:true,goal,todo,look,hint,note,files:{'App.jsx':starter},checks,solution});
const typed=(goal,todo,look,starter,hint,checks,solution,note)=>({types:true,goal,todo,look,hint,note,files:{'main.tsx':starter},checks,solution});
const accepts=(name,code)=>({name,did:'Added this line and asked TypeScript: '+code,try:code,want:'accepted',tip:()=>''}),rejects=(name,code)=>({name,did:'Added this line and asked TypeScript: '+code,try:code,want:'rejected',tip:got=>got==='accepted'?'TypeScript should notice this mistake.':''});
export const reactGapLessons=[
lesson('How React Updates The Page','Software','“What is the virtual DOM?” Know what happens between `setState` and the changed page.',
 [['render','React calls your component and gets a description of the page'],['virtual DOM','this description, made of plain objects'],['reconciliation','comparing the new description with the old one'],['commit','changing only what is different in the real page'],['one-way data flow','data goes down through props, and changes come up through functions']],
 [['render and commit, from React',learn+'render-and-commit'],['keeping and resetting state, from React',learn+'preserving-and-resetting-state']],[
 q('When state changes, React calls the component again, and all components inside it. Then it compares, and changes only the differences in the real page.','A component renders again, but the result is the same. What happens to the real page?',['It is built again','The browser reloads it','Nothing'],2,'So rendering isn’t the same as changing the page. Most renders are quick and harmless.'),
 r('React remembers state by the place in the tree and the type of component.',`import { useState } from 'react';

function Counter({ name }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{name}: {n}</button>;
}

export default function App() {
  const [who, setWho] = useState('Aki');
  return (
    <div>
      <Counter name={who} />
      <button onClick={() => setWho('Mia')}>Switch to Mia</button>
    </div>
  );
}`,'You click the counter three times, then “Switch to Mia”. What does it show?',['Mia: 0','Mia: 3','Aki: 3'],1,'It is the same kind of component in the same place, so its state stays.'),
 q('With a `key`, you tell React who is who. Another key means another component: the old state is thrown away.','How do you make the counter start again for each person?',['`<Counter key={who} name={who} />`','`<Counter name={who} reset />`','It isn’t possible'],0,'This is a simple way to empty a form when someone else is chosen.'),
 q('Don’t define a component inside another one. At each render, it would be a new type for React.','What happens to a text box in such an inner component?',['It gets faster','It works normally','It is built again each time, and loses its state and the focus'],2,'A typical complaint: “I can only type one letter at a time.”')],
 react('Repair a form that loses what you type.',['You type a note, click `+1`, and the note is gone. Find out why, and repair it.','The note must still be there after `+1`.','When you click `Next person`, the note should be empty again, because it belongs to another person.','`Note` still shows `Note for` and the name, and the count stays when the person changes.'],['Type something, click +1: the text stays','Click Next person: the box is empty, and the count is the same'],
`import { useState } from 'react';

const people = ['Aki', 'Mia', 'Ken'];

export default function App() {
  const [count, setCount] = useState(0);
  const [index, setIndex] = useState(0);

  function Note({ name }) {
    const [text, setText] = useState('');
    return <label>Note for {name} <input value={text} onChange={e => setText(e.target.value)} /></label>;
  }

  return (
    <div>
      <p>Count: {count}</p>
      <Note name={people[index]} />
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setIndex((index + 1) % people.length)}>Next person</button>
    </div>
  );
}
`,'Where is Note defined? And what tells React that this is now another person?',
 [see('The note stays after +1','Typed “hello”, then clicked +1',"const v = await show(h(App));\nawait v.type('input', 'hello'); await v.press('+1');\nv.el.querySelector('input').value || 'empty'",'hello','Note is created again at each render, so React thinks it is a new component.'),see('Another person has an empty note','Typed “hello”, then clicked Next person',"const v = await show(h(App));\nawait v.press('+1'); await v.type('input', 'hello'); const typed = v.el.querySelector('input').value;\nawait v.press('Next person');\nconst name = v.text().includes('Note for Mia') ? 'Mia' : 'wrong name';\nname + ', ' + (v.el.querySelector('input').value || 'empty')",'Mia, empty','Which attribute tells React that it is another one?'),see('The count stays','Clicked +1 twice, then Next person',"const v = await show(h(App));\nawait v.press('+1'); await v.press('+1'); await v.press('Next person');\nv.el.querySelector('p').textContent",'Count: 2')],
`import { useState } from 'react';

const people = ['Aki', 'Mia', 'Ken'];

function Note({ name }) {
  const [text, setText] = useState('');
  return <label>Note for {name} <input value={text} onChange={e => setText(e.target.value)} /></label>;
}

export default function App() {
  const [count, setCount] = useState(0);
  const [index, setIndex] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <Note key={people[index]} name={people[index]} />
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setIndex((index + 1) % people.length)}>Next person</button>
    </div>
  );
}
`),
 'What is the virtual DOM, and what happens when state changes?','When state changes, React calls the component and those inside it, and gets a new description of the page made of plain objects. That is the virtual DOM. React compares it with the last one and changes only the differences in the real page. State belongs to a place in the tree and a type of component. A different key means a new component with fresh state.'),
lesson('Forms In React','Software','Every company has forms. Interviewers like to ask for a small one with checks.',
 [['controlled','React’s state decides what is in the field'],['uncontrolled','the field keeps its own value, and you read it when you need it'],['validation','checking whether the input makes sense'],['derived value','something you calculate from state, instead of storing it']],
 [['fields in React, from React',ref+'react-dom/components/input']],[
 q('A controlled field has `value` and `onChange`. The state is the single source of truth.','You give a field `value={name}`, but no `onChange`. What happens?',['You can’t type anything into it','It works normally','React saves it by itself'],0,'React always writes the state back, and the state never changes. If you only want a starting value, use `defaultValue`.'),
 q('Don’t store what you can calculate.','`email` is in the state. Where does `isValid` belong?',['In a second state, kept up to date with an effect','In the parent component','Nowhere: `const isValid = email.includes(\'@\')`'],2,'Two states that belong together soon contradict each other.'),
 q('For several fields, one object in the state is often enough.','What is right for changing the name?',['`form.name = e.target.value`','`setForm({ ...form, name: e.target.value })`','`setForm({ name: e.target.value })`'],1,'The first one changes the old object, so React sees no difference. The third one loses the other fields.'),
 q('Show errors at the right time: usually after someone has left the field, or has tried to send the form.','And who checks the data in the end?',['The server, always. The check in the browser is only for convenience','Only the browser','React does it by itself'],0,'Anyone can send a request without your form.')],
 react('Build a sign-up form that helps with mistakes.',['`SignUp` gets one prop, `onSend`. It is a function.','There are two fields with a label: `Email` and `Password`, and a button `Sign up`.','After the first try to send, show `Enter a valid email` if the email has no `@`, and `Use at least 8 characters` if the password is too short.','Before the first try, show no errors. After it, an error goes away as soon as the field is right.','If all is well, call `onSend({ email, password })`. The page must not reload.'],['Click Sign up at once: two errors','Fix the email: only one error is left'],
`import { useState } from 'react';

export function SignUp({ onSend }) {
  return (
    <form>
      <label>Email <input name="email" /></label>
      <label>Password <input name="password" type="password" /></label>
      <button>Sign up</button>
    </form>
  );
}

export default function App() {
  const [sent, setSent] = useState('');
  return sent ? <p>Welcome, {sent}</p> : <SignUp onSend={form => setSent(form.email)} />;
}
`,'Three states are enough: email, password, and whether someone has tried. The errors are calculated.',
 [see('No errors at the start','Opened the form',"const v = await show(h(SignUp, { onSend() {} }));\n/valid email|8 characters/.test(v.text()) ? 'errors' : 'no errors'",'no errors'),see('Both errors after the first try','Clicked Sign up without typing',"const v = await show(h(SignUp, { onSend() {} }));\nawait v.press('Sign up');\n[/Enter a valid email/, /Use at least 8 characters/].filter(x => x.test(v.text())).length + ' errors'",'2 errors'),see('An error goes away','Then typed a right email',"const v = await show(h(SignUp, { onSend() {} }));\nawait v.press('Sign up'); const first = /valid email/.test(v.text());\nawait v.type('input[name=email]', 'a@b.c');\n!first ? 'it was never there' : /valid email/.test(v.text()) ? 'still there' : /8 characters/.test(v.text()) ? 'only the password is left' : 'both are gone'",'only the password is left'),see('Wrong data isn’t sent','Tried to send a short password',"const got = [], v = await show(h(SignUp, { onSend: x => got.push(x) }));\nawait v.type('input[name=email]', 'a@b.c'); await v.type('input[name=password]', 'short'); await v.press('Sign up');\ngot.length ? 'it was sent' : /8 characters/.test(v.text()) ? 'not sent, with an error' : 'not sent, but no error'",'not sent, with an error'),see('Right data is sent once','Typed a right email and password, and sent them',"const got = [], v = await show(h(SignUp, { onSend: x => got.push(x) }));\nawait v.type('input[name=email]', 'a@b.c'); await v.type('input[name=password]', 'long enough'); await v.press('Sign up');\ngot.length + ': ' + JSON.stringify(got[0])",'1: {"email":"a@b.c","password":"long enough"}')],
`import { useState } from 'react';

export function SignUp({ onSend }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const badEmail = !email.includes('@');
  const badPassword = password.length < 8;

  function handleSubmit(event) {
    event.preventDefault();
    setTried(true);
    if (!badEmail && !badPassword) onSend({ email, password });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label>Email <input name="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      {tried && badEmail && <p>Enter a valid email</p>}
      <label>Password <input name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      {tried && badPassword && <p>Use at least 8 characters</p>}
      <button>Sign up</button>
    </form>
  );
}

export default function App() {
  const [sent, setSent] = useState('');
  return sent ? <p>Welcome, {sent}</p> : <SignUp onSend={form => setSent(form.email)} />;
}
`),
 'What is the difference between controlled and uncontrolled inputs?','In a controlled input, the value comes from React’s state, and onChange updates it. So I always know the value, and can check it while someone types. An uncontrolled input keeps its own value, and I read it with a ref or from the form when it is sent. That is less code, and fine for simple forms or files. Errors I calculate from the state, instead of storing them.'),
lesson('Sharing Data With Context','Software','The user, the language, the theme: some data is needed everywhere. Passing it through ten components is tiring.',
 [['prop drilling','passing a prop through many components that don’t use it themselves'],['context','a value that a component offers to everything inside it'],['provider','the component that gives the value'],['store','a place for state outside the components, for example with Redux or Zustand']],
 [['context, from React',learn+'passing-data-deeply-with-context']],[
 r('`createContext` makes the context, the provider gives a value, and `useContext` reads it.',`import { createContext, useContext } from 'react';

const Language = createContext('English');

function Greeting() {
  const language = useContext(Language);
  return <p>{language === 'Japanese' ? 'こんにちは' : 'Hello'}</p>;
}

export default function App() {
  return (
    <div>
      <Greeting />
      <Language.Provider value="Japanese">
        <Greeting />
      </Language.Provider>
    </div>
  );
}`,'What does the page show?',['Twice こんにちは','Hello, then こんにちは','Twice Hello'],1,'The first one is outside of the provider, so it gets the default value.'),
 q('`useContext` takes the nearest provider above it.','Two providers are inside each other. Which value do you get?',['The outer one','Both, as a list','The inner one, which is closer'],2,'So one part of the page can have another theme.'),
 q('If the value changes, everything that reads this context renders again.','`value={{ user, setUser }}` makes a new object at each render. What follows?',['All readers render again, even if the user is the same','Nothing','An error'],0,'`useMemo` helps if it becomes a problem. You can also use two contexts: one for the data, one for the functions.'),
 q('Context isn’t the first choice. Often it is enough to pass props through two components, or to pass a finished component as `children`.','What fits context well?',['The text in a search box','Who is logged in','Whether a menu is open'],1,'It is needed in many places, and rarely changes. For data from a server, use a library such as TanStack Query. For much state that changes often, use a store.')],
 react('Share a theme with a component far below.',['Export a component `ThemeProvider`. It keeps the theme in its state, `dark` at first, and offers it to its `children`.','Export a hook `useTheme()`. It returns `{ theme, toggle }`. `toggle` switches between `dark` and `light`.','If someone uses `useTheme` outside of the provider, throw an error with the text `useTheme needs a ThemeProvider`.','Finish `ThemeButton`: a button with the text `Theme: dark` or `Theme: light`. A click switches it.','Don’t change `Page` and `Toolbar`. They know nothing about the theme.'],['Click the button: the text changes'],
`import { createContext, useContext, useState } from 'react';

export function ThemeButton() {
  return <button>Theme: ?</button>;
}

function Toolbar() {
  return <div><ThemeButton /></div>;
}

function Page() {
  return <main><Toolbar /></main>;
}

export default function App() {
  return <Page />;
}
`,'createContext(null) lets you notice when there is no provider. Don’t forget to put the provider around Page.',
 [see('Dark at first','Opened the page',"const v = await show(h(App));\nv.text().trim()",'Theme: dark'),see('It switches','Clicked twice',"const v = await show(h(App)), seen = [];\nfor (let i = 0; i < 2; i++) { await v.click('button'); seen.push(v.text().trim()); }\nseen.join(', ')",'Theme: light, Theme: dark'),see('Two buttons share one theme','Put two buttons into one provider and clicked the first',"const v = await show(h(ThemeProvider, null, h(ThemeButton), h(ThemeButton)));\nawait v.click('button');\n[...v.el.querySelectorAll('button')].map(b => b.textContent).join(', ')",'Theme: light, Theme: light'),see('Two providers are independent','Used two providers and clicked a button in the first',"const v = await show(h('div', null, h(ThemeProvider, null, h(ThemeButton)), h(ThemeProvider, null, h(ThemeButton))));\nawait v.click('button');\n[...v.el.querySelectorAll('button')].map(b => b.textContent).join(', ')",'Theme: light, Theme: dark'),see('A clear error without a provider','Used the hook outside of a provider',"let message = 'no error';\nfunction Try() { try { useTheme(); } catch (e) { message = e.message; } return null; }\nawait show(h(Try));"+clear+"\nmessage",'useTheme needs a ThemeProvider')],
`import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('dark');
  const toggle = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme needs a ThemeProvider');
  return value;
}

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Theme: {theme}</button>;
}

function Toolbar() {
  return <div><ThemeButton /></div>;
}

function Page() {
  return <main><Toolbar /></main>;
}

export default function App() {
  return <ThemeProvider><Page /></ThemeProvider>;
}
`),
 'When do you use context, and when a state library?','First I keep state where it is used, or lift it to the nearest common parent. Context is for things that many components need and that rarely change, such as the user, the theme or the language. Every reader renders again when the value changes, so it isn’t good for state that changes all the time. For that, there are stores such as Redux Toolkit or Zustand. Data from a server belongs in a library such as TanStack Query.'),
lesson('State With useReducer','Software','When several states change together, one function that knows all the rules is easier than many `useState`s.',
 [['reducer','a function that gets the old state and an action, and returns the new state'],['action','an object that says what happened, such as `{ type: \'added\' }`'],['dispatch','sends an action to the reducer'],['pure','the same input always gives the same result, and nothing else is changed']],
 [['reducers, from React',learn+'extracting-state-logic-into-a-reducer']],[
 q('The component only says what happened. The reducer decides what that means for the state.','Which action is better?',['`{ type: \'set_three_fields\' }`','`{ type: \'item_added\', name: \'Tea\' }`','`{ type: \'x\' }`'],1,'It says what the user did. Reading the list of actions is then like reading a diary.'),
 q('A reducer is pure: it changes nothing, fetches nothing, and uses no random numbers.','Why?',['React may call it twice, and the result has to be the same','It would be too slow','`dispatch` doesn’t allow objects'],0,'In Strict Mode, React does so on purpose during development, so that you notice mistakes. Fetching belongs in an event or an effect.'),
 q('You always return a new object.','What is wrong with `state.items.push(action.item); return state;`?',['Nothing','`push` returns the wrong value','It is the same object, so React sees no change'],2,'Return `{ ...state, items: [...state.items, action.item] }`.'),
 q('You can test a reducer without React: it is a normal function.','When is `useReducer` worth it?',['Always','If several values change together, or many events change the same state','Only with Redux'],1,'For a single switch, `useState` is simpler. Redux works with the same idea, but for the whole app.')],
 react('Write a cart with a reducer.',['Export the function `reducer(cart, action)`. `cart` is a list of `{ name, amount }`.','`{ type: \'added\', name }`: raises the amount of this product by 1. If it isn’t there, add it at the end with the amount 1.','`{ type: \'removed\', name }`: lowers the amount by 1. At 0, the product disappears.','`{ type: \'emptied\' }`: gives an empty list. For any other action, throw an error.','Finish `App`: the buttons send actions, and each product is an `<li>`, such as `Tea × 2`. Never change the old list.'],['Click Tea twice: “Tea × 2”','Click Empty: the list is gone'],
`import { useReducer } from 'react';

export function reducer(cart, action) {
  return cart;
}

export default function App() {
  return (
    <div>
      <button>Add tea</button>
      <button>Remove tea</button>
      <button>Add rice</button>
      <button>Empty</button>
      <ul></ul>
    </div>
  );
}
`,'const [cart, dispatch] = useReducer(reducer, []). map makes a new list with one changed entry, and filter leaves out those with 0.',
 [see('Adding','Sent added three times to the reducer',"let c = [];\nfor (const name of ['Tea', 'Rice', 'Tea']) c = reducer(c, { type: 'added', name });\nJSON.stringify(c)",'[{"name":"Tea","amount":2},{"name":"Rice","amount":1}]'),see('Removing','Removed one of two, then the last one',"let c = [{ name: 'Tea', amount: 2 }];\nc = reducer(c, { type: 'removed', name: 'Tea' }); const one = JSON.stringify(c);\nc = reducer(c, { type: 'removed', name: 'Tea' });\none + ' then ' + JSON.stringify(c)",'[{"name":"Tea","amount":1}] then []'),see('The old list stays as it was','Froze the old list, then added and removed',"const old = Object.freeze([Object.freeze({ name: 'Tea', amount: 1 })]);\nconst a = reducer(old, { type: 'added', name: 'Tea' }), b = reducer(old, { type: 'removed', name: 'Tea' });\na !== old && b !== old && old[0].amount === 1 ? 'unchanged' : 'nothing new was returned'",'unchanged'),see('An unknown action','Sent the type “eaten”',"let got = 'no error';\ntry { reducer([], { type: 'eaten' }); } catch (e) { got = 'an error'; }\ngot",'an error'),see('The buttons work','Clicked Add tea twice, Add rice, then Remove tea',"const v = await show(h(App));\nfor (const b of ['Add tea', 'Add tea', 'Add rice', 'Remove tea']) await v.press(b);\n[...v.el.querySelectorAll('li')].map(x => x.textContent.trim()).join(', ') || 'the list is empty'",'Tea × 1, Rice × 1'),see('Empty','Added something, then clicked Empty',"const v = await show(h(App));\nawait v.press('Add tea'); const n = v.el.querySelectorAll('li').length;\nawait v.press('Empty');\nn + ', then ' + v.el.querySelectorAll('li').length",'1, then 0')],
`import { useReducer } from 'react';

export function reducer(cart, action) {
  if (action.type === 'added') {
    return cart.some(item => item.name === action.name)
      ? cart.map(item => (item.name === action.name ? { ...item, amount: item.amount + 1 } : item))
      : [...cart, { name: action.name, amount: 1 }];
  }
  if (action.type === 'removed') {
    return cart
      .map(item => (item.name === action.name ? { ...item, amount: item.amount - 1 } : item))
      .filter(item => item.amount > 0);
  }
  if (action.type === 'emptied') return [];
  throw new Error('Unknown action: ' + action.type);
}

export default function App() {
  const [cart, dispatch] = useReducer(reducer, []);
  return (
    <div>
      <button onClick={() => dispatch({ type: 'added', name: 'Tea' })}>Add tea</button>
      <button onClick={() => dispatch({ type: 'removed', name: 'Tea' })}>Remove tea</button>
      <button onClick={() => dispatch({ type: 'added', name: 'Rice' })}>Add rice</button>
      <button onClick={() => dispatch({ type: 'emptied' })}>Empty</button>
      <ul>{cart.map(item => <li key={item.name}>{item.name} × {item.amount}</li>)}</ul>
    </div>
  );
}
`,'You can copy the × from here.'),
 'When do you use useReducer instead of useState?','When several values change together, or many events change the same state in different ways. The component sends an action that says what happened, and the reducer returns the new state. All rules are in one pure function, which I can test without React. For a simple value, useState is shorter. Together with context, it is a small store, and Redux works by the same idea.'),
lesson('Refs And The Real Page','Software','Sometimes you need the real element, or want to remember something without a new render.',
 [['ref','an object with a field `current` that stays the same between renders'],['`useRef`','creates one'],['imperative','you say how: “set the focus”. React is otherwise declarative: you say what'],['portal','shows something in another place of the page, such as a dialog']],
 [['the real page and refs, from React',learn+'manipulating-the-dom-with-refs']],[
 q('With `<input ref={box} />`, React puts the real element into `box.current`.','When may you use it?',['While rendering','In an event or an effect','Never'],1,'During the first render, the element doesn’t exist yet, so `current` is still null.'),
 r('Changing a ref doesn’t cause a render.',`import { useRef, useState } from 'react';

export default function App() {
  const clicks = useRef(0);
  const [shown, setShown] = useState(0);
  return (
    <div>
      <p>{clicks.current}</p>
      <button onClick={() => { clicks.current += 1; }}>Click</button>
      <button onClick={() => setShown(shown + 1)}>Show</button>
    </div>
  );
}`,'You click “Click” three times. What is in the paragraph?',['0','3','1'],0,'The ref already is 3, but nobody has rendered again. Click “Show”, and you see it. What should be visible belongs in state.'),
 q('Refs are good for things the page doesn’t show: the number of a timer, or an element.','Where do you store the number that `setInterval` returns, so that a button can stop it?',['In a variable in the component','In the text of the button','In a ref'],2,'A normal variable is new at each render. State would cause a render that nobody needs.'),
 q('Leave the content of the page to React. Use the element for focus, scrolling, measuring and videos.','What is a bad idea?',['`box.current.focus()`','`list.current.innerHTML = \'\'`','`video.current.play()`'],1,'React doesn’t know that something has changed, and gets confused.')],
 react('Build a search box that you can reach with one click.',['The button `Search` sets the focus on the field.','The button `Clear` empties the field, and then sets the focus on it.','Count how often `Search` was clicked, in a ref. This must not cause a render.','When someone clicks `Report`, show the number in the `<p>`, such as `2 searches`. Before that, it is empty.'],['Click Search: the cursor is in the field','Click Report: “1 searches”'],
`import { useRef, useState } from 'react';

export const renders = [];

export default function App() {
  renders.push(1);
  const [text, setText] = useState('');
  const [report, setReport] = useState('');

  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button>Search</button>
      <button>Clear</button>
      <button>Report</button>
      <p>{report}</p>
    </div>
  );
}
`,'You need two refs: one for the element, one for the number.',
 [see('Search sets the focus','Clicked Search',"const v = await show(h(App));\nlet last = null; const real = HTMLElement.prototype.focus;\nHTMLElement.prototype.focus = function (...x) { last = this; return real.apply(this, x); };\nawait v.press('Search');\nHTMLElement.prototype.focus = real;\nlast === v.el.querySelector('input') ? 'the field has the focus' : 'something else has it'",'the field has the focus'),see('Clear empties the field and sets the focus','Typed something, then clicked Clear',"const v = await show(h(App));\nawait v.type('input', 'tea'); let last = null; const real = HTMLElement.prototype.focus;\nHTMLElement.prototype.focus = function (...x) { last = this; return real.apply(this, x); };\nawait v.press('Clear');\nHTMLElement.prototype.focus = real;\n(v.el.querySelector('input').value || 'empty') + ', ' + (last === v.el.querySelector('input') ? 'focus' : 'no focus')",'empty, focus'),see('Report shows the number','Clicked Search twice, then Report',"const v = await show(h(App));\nconst before = v.el.querySelector('p').textContent; await v.press('Search'); await v.press('Search'); await v.press('Report');\n(before || 'empty') + ', then ' + v.el.querySelector('p').textContent",'empty, then 2 searches'),see('Searching causes no render','Counted the renders during three clicks',"const v = await show(h(App)), n = renders.length;\nfor (let i = 0; i < 3; i++) await v.press('Search');\nconst more = renders.length - n; await v.press('Report');\n!/3/.test(v.el.querySelector('p').textContent) ? 'the clicks weren’t counted' : more + ' renders'",'0 renders')],
`import { useRef, useState } from 'react';

export const renders = [];

export default function App() {
  renders.push(1);
  const [text, setText] = useState('');
  const [report, setReport] = useState('');
  const box = useRef(null);
  const searches = useRef(0);

  function search() {
    searches.current += 1;
    box.current.focus();
  }

  function clear() {
    setText('');
    box.current.focus();
  }

  return (
    <div>
      <input ref={box} value={text} onChange={e => setText(e.target.value)} />
      <button onClick={search}>Search</button>
      <button onClick={clear}>Clear</button>
      <button onClick={() => setReport(searches.current + ' searches')}>Report</button>
      <p>{report}</p>
    </div>
  );
}
`),
 'What is the difference between a ref and state?','Both keep a value between renders. Changing state causes a render, so it is for everything the page shows. Changing a ref causes nothing, so it is for things such as timers or real elements. I read and change refs in events and effects, and not while rendering. I use the real element for focus, scrolling or measuring, and leave the content to React.'),
lesson('Avoiding Needless Work','Software','“How do you make a React app faster?” First you measure. Then there are three tools.',
 [['`memo`','a component only renders again if its props have changed'],['`useMemo`','remembers a result until something it depends on changes'],['`useCallback`','remembers a function, so that it stays the same one'],['Profiler','the tool in React’s browser extension that shows what renders, and how long it takes'],['React Compiler','a tool that adds most of this by itself']],
 [['memo, from React',ref+'react/memo'],['useMemo, from React',ref+'react/useMemo']],[
 q('If a component renders, everything inside it renders as well. Usually, that is fast enough.','What do you do first if a page is slow?',['Put `memo` everywhere','Measure with the Profiler','Rewrite it without React'],1,'Often the reason is something else, such as a list with 5,000 rows. Then show only those that are visible.'),
 q('`memo` compares each prop with `===`.','`<Row style={{ color: \'red\' }} />`, and `Row` is wrapped in `memo`. Does it help?',['Yes, the color is the same','Yes, but only the first time','No, the object is a new one each time'],2,'The same goes for functions: `onClick={() => …}` is a new one at each render.'),
 q('`useCallback(f, [a])` gives you the same function until `a` changes. `useMemo(() => …, [a])` does so for a result.','When is `useCallback` pointless?',['If the component that gets it isn’t wrapped in `memo`, and no effect depends on it','If the function has parameters','If the list isn’t empty'],0,'Then it renders anyway, and you have only made the code longer.'),
 q('Often you don’t need any of it.','A slow list is next to a text box, and each letter is slow. What is the simplest way?',['`useMemo` for every value','Move the text box and its state into a component of its own','A faster computer'],1,'Then only this small component renders while you type.')],
 react('Make sure that only the clicked row renders.',['`log` records which row renders. Don’t change it, or the line that uses it.','At the moment, every row renders when you click one, and when you type.','Change the code so that a click on a row only renders this row, and typing renders none.','It still has to work: a click raises the number of that row by 1.'],['Click a row: its number goes up'],
`import { memo, useCallback, useState } from 'react';

export const log = [];

function Row({ item, onAdd }) {
  log.push(item.name);
  return <li><button onClick={() => onAdd(item.id)}>{item.name}: {item.count}</button></li>;
}

export default function App() {
  const [text, setText] = useState('');
  const [items, setItems] = useState([
    { id: 1, name: 'Tea', count: 0 },
    { id: 2, name: 'Rice', count: 0 },
    { id: 3, name: 'Milk', count: 0 },
  ]);

  function add(id) {
    setItems(items.map(item => (item.id === id ? { ...item, count: item.count + 1 } : item)));
  }

  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <ul>{items.map(item => <Row key={item.id} item={item} onAdd={add} />)}</ul>
    </div>
  );
}
`,'memo alone isn’t enough, because add is a new function each time. With setItems(old => …), it no longer needs items.',
 [see('Clicks still work','Clicked Rice twice and Tea once',"const v = await show(h(App));\nfor (const n of [1, 1, 0]) { v.el.querySelectorAll('button')[n].click(); await wait(20); }\nv.text().replace(/\\s+/g, ' ').trim()",'Tea: 1 Rice: 2 Milk: 0'),see('Only one row renders','Clicked Rice and read the log',"const v = await show(h(App));\nlog.length = 0;\nv.el.querySelectorAll('button')[1].click(); await wait(20);\nlog.join(', ') || 'nothing'",'Rice'),see('Typing renders no row','Typed into the field and read the log',"const v = await show(h(App));\nlog.length = 0;\nawait v.type('input', 'abc');\nv.el.querySelector('input').value !== 'abc' ? 'the field doesn’t work' : log.join(', ') || 'nothing'",'nothing')],
`import { memo, useCallback, useState } from 'react';

export const log = [];

const Row = memo(function Row({ item, onAdd }) {
  log.push(item.name);
  return <li><button onClick={() => onAdd(item.id)}>{item.name}: {item.count}</button></li>;
});

export default function App() {
  const [text, setText] = useState('');
  const [items, setItems] = useState([
    { id: 1, name: 'Tea', count: 0 },
    { id: 2, name: 'Rice', count: 0 },
    { id: 3, name: 'Milk', count: 0 },
  ]);

  const add = useCallback(id => {
    setItems(old => old.map(item => (item.id === id ? { ...item, count: item.count + 1 } : item)));
  }, []);

  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <ul>{items.map(item => <Row key={item.id} item={item} onAdd={add} />)}</ul>
    </div>
  );
}
`),
 'What do memo, useMemo and useCallback do?','memo skips a component if its props are the same. useMemo remembers a result, and useCallback a function, until something in the list changes. They belong together: memo is useless if it gets a new function or object each time. I measure with the Profiler first, because most renders are cheap. Often it is better to move the state closer to where it is used. The React Compiler can do much of this by itself.'),
lesson('Writing Your Own Hooks','Software','A hook of your own shares behavior between components. This is a popular task in React interviews.',
 [['hook','a function whose name starts with `use`, and that may use other hooks'],['rules of hooks','only at the top level, and only in components or hooks'],['cleanup','the function an effect returns, which stops what the effect started'],['stale closure','an old function that still sees old values']],
 [['your own hooks, from React',learn+'reusing-logic-with-custom-hooks']],[
 q('React knows hooks only by their order. So they must run in the same order at each render.','Where may you call `useState`?',['In an `if`','In a loop','At the top of the component, before any early `return`'],2,'If one were missing, React would mix up the states.'),
 q('A hook shares the behavior, but not the state.','Two components use `useCounter()`. What about the count?',['Each one has its own','They share one','The second one gets an error'],0,'To share the state itself, lift it up, or use context.'),
 q('Older code uses other ways for the same purpose: a component that wraps another one (HOC), or a function as a prop (render prop).','Why do people prefer hooks now?',['The others were removed from React','Hooks don’t add extra layers to the tree, and are easier to combine','Hooks are written in TypeScript'],1,'You should still recognize the others. `memo(Component)` is a HOC, for example.'),
 r('An effect sees the values from the render in which it was made.',`import { useEffect, useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setN(n + 1), 300);
    return () => clearInterval(timer);
  }, []);
  return <p>{n}</p>;
}`,'What does the page show after a few seconds?',['It counts up','It stays at 1','It stays at 0'],1,'The function always sees `n` as 0, and sets 1 again and again. That is a stale closure. `setN(old => old + 1)` solves it.')],
 react('Write two hooks that you will need again and again.',['Export `useToggle(start)`. It returns `[on, toggle]`. `toggle()` switches between `true` and `false`, and `start` is the first value.','Export `useDebounced(value, ms)`. It returns the value, but late: only when it hasn’t changed for `ms` milliseconds.','At the first render, `useDebounced` returns the value at once.','Stop the timer when the value changes, or when the component disappears.','`App` already uses both. Don’t change it.'],['Type quickly: “Searching for” only changes when you stop','Click Details: the text appears'],
`import { useEffect, useState } from 'react';

export function useToggle(start) {
  return [start, () => {}];
}

export function useDebounced(value, ms) {
  return value;
}

export default function App() {
  const [text, setText] = useState('');
  const late = useDebounced(text, 400);
  const [open, toggle] = useToggle(false);
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <p>Searching for: {late}</p>
      <button onClick={toggle}>Details</button>
      {open && <p>Here they are.</p>}
    </div>
  );
}
`,'useDebounced has a state for the late value, and an effect with setTimeout. Its cleanup calls clearTimeout.',
 [see('useToggle switches','Used it with the start value true, and clicked twice',"function T() { const [on, toggle] = useToggle(true); return h('button', { onClick: toggle }, String(on)); }\nconst v = await show(h(T)), seen = [v.text().trim()];\nfor (let i = 0; i < 2; i++) { await v.click('button'); seen.push(v.text().trim()); }\nseen.join(', ')",'true, false, true'),see('Two switches in one click','Called toggle twice in one event',"function T() { const [on, toggle] = useToggle(false); return h('button', { onClick() { toggle(); toggle(); } }, String(on)); }\nconst v = await show(h(T));\nawait v.click('button');\nv.text().trim()",'false','Both calls see the same old value. Use the form with a function: set(old => !old).'),see('The first value comes at once','Showed the value a',"function D({ x }) { return h('p', null, useDebounced(x, 60)); }\nconst v = await show(h(D, { x: 'a' }));\nv.text().trim()",'a'),see('A new value comes late','Changed a to b, and looked before and after 60 milliseconds',"function D({ x }) { return h('p', null, useDebounced(x, 60)); }\nconst v = await show(h(D, { x: 'a' }));\nawait v.update(h(D, { x: 'b' })); const early = v.text().trim();\nawait wait(110);\nearly + ', then ' + v.text().trim()",'a, then b'),see('Values in between are left out','Changed it quickly from a to b to c',"const seen = [];\nfunction D({ x }) { const y = useDebounced(x, 60); seen.push(y); return h('p', null, y); }\nconst v = await show(h(D, { x: 'a' }));\nawait v.update(h(D, { x: 'b' })); await v.update(h(D, { x: 'c' }));\nawait wait(130);\n[...new Set(seen)].join(', ')",'a, c','Did you stop the old timer?')],
`import { useEffect, useState } from 'react';

export function useToggle(start) {
  const [on, setOn] = useState(start);
  return [on, () => setOn(old => !old)];
}

export function useDebounced(value, ms) {
  const [late, setLate] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setLate(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return late;
}

export default function App() {
  const [text, setText] = useState('');
  const late = useDebounced(text, 400);
  const [open, toggle] = useToggle(false);
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <p>Searching for: {late}</p>
      <button onClick={toggle}>Details</button>
      {open && <p>Here they are.</p>}
    </div>
  );
}
`),
 'What is a custom hook, and what are the rules of hooks?','A custom hook is a function that starts with use, and puts together other hooks, for example a debounced value or loading data. Components that use it share the behavior, but each has its own state. Hooks may only be called at the top level of a component or another hook, never in a condition or loop, because React tells them apart by their order. Before hooks, people used higher-order components and render props for this.'),
lesson('Class Components And Error Boundaries','Software','You will hardly write class components any more. But old code has them, and error boundaries still need them.',
 [['class component','the older way: a class with a `render` method'],['lifecycle','the methods that React calls when a component appears, changes and disappears'],['error boundary','a component that catches errors inside it, and shows something else'],['fallback','what is shown instead'],['Strict Mode','checks during development that show mistakes early']],
 [['class components and error boundaries, from React',ref+'react/Component']],[
 q('In a class, state is `this.state`, and you change it with `this.setState`. Props are in `this.props`.','What is `componentDidMount` in a component with hooks?',['`useState(null)`','`useEffect(() => { … }, [])`','`useRef()`'],1,'`componentWillUnmount` is the cleanup function that the effect returns.'),
 q('If a component throws an error while rendering, React removes the whole page. Only a white page is left.','How do you prevent that?',['With `try` around the JSX','With `memo`','With an error boundary around that part'],2,'Then only this part is replaced. `try` doesn’t work here, because React calls the component later.'),
 q('An error boundary catches errors while rendering, but not those in events or in code that runs later.','A click handler throws an error. What happens?',['The boundary doesn’t notice. You need `try` and `catch`','The boundary shows its fallback','The page goes white'],0,'The page is still fine then, because nothing went wrong while rendering.'),
 q('In Strict Mode, React renders components twice during development, and also starts and stops effects twice.','A request is sent twice while you develop. What do you do?',['Turn off Strict Mode','Nothing at all','Write a cleanup that makes the first one harmless'],2,'It shows you an effect without a cleanup. In the finished app, it runs only once.')],
 react('Write an error boundary.',['Export the class `Boundary`, with `extends Component`.','Normally, it shows its `children`.','If one of them throws an error while rendering, it shows an element with `role="alert"` and the text `Something went wrong.`','Next to it is a button `Try again`. It shows the children again.','Use `static getDerivedStateFromError()`.'],['Click Break it: only the lower part is replaced','Click Try again: it is back'],
`import { Component, useState } from 'react';

export class Boundary extends Component {
  render() {
    return this.props.children;
  }
}

function Fragile() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error('Oh no');
  return <button onClick={() => setBroken(true)}>Break it</button>;
}

export default function App() {
  return (
    <div>
      <p>This part always works.</p>
      <Boundary><Fragile /></Boundary>
    </div>
  );
}
`,'state = { failed: false }. getDerivedStateFromError returns the new state. In render, this.state.failed decides.',
 [see('Shows its children','Put a text into the boundary',"const v = await show(h(Boundary, null, h('p', null, 'All fine')));\nv.text().trim()",'All fine'),see('Shows the message after an error','Put in a component that throws an error',"function Bad() { throw new Error('test'); }\nconst v = await show(h('div', null, h('i', null, 'outside'), h(Boundary, null, h(Bad))));"+clear+"\n!v.el.querySelector('i') ? 'the whole page is gone' : v.el.querySelector('[role=alert]')?.textContent.includes('Something went wrong.') ? 'the message, and the rest is still there' : 'no message with role=\"alert\"'",'the message, and the rest is still there'),see('Try again works','Repaired the cause, then clicked Try again',"let bad = true;\nfunction Bad() { if (bad) throw new Error('test'); return h('p', null, 'Back again'); }\nconst v = await show(h(Boundary, null, h(Bad)));"+clear+"\nbad = false; await v.press('Try again');"+clear+"\nv.text().trim()",'Back again'),see('The next error is caught, too','Clicked Try again without repairing it',"function Bad() { throw new Error('test'); }\nconst v = await show(h(Boundary, null, h(Bad)));"+clear+"\nawait v.press('Try again');"+clear+"\nv.el.querySelector('[role=alert]') ? 'the message' : 'nothing'",'the message')],
`import { Component, useState } from 'react';

export class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div>
        <p role="alert">Something went wrong.</p>
        <button onClick={() => this.setState({ failed: false })}>Try again</button>
      </div>
    );
  }
}

function Fragile() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error('Oh no');
  return <button onClick={() => setBroken(true)}>Break it</button>;
}

export default function App() {
  return (
    <div>
      <p>This part always works.</p>
      <Boundary><Fragile /></Boundary>
    </div>
  );
}
`,'React also reports the error in the browser’s console. That is normal.'),
 'What is an error boundary?','A component that catches errors which its children throw while rendering, and shows something else instead of a white page. It has to be a class with getDerivedStateFromError, or you use a small library. I put one around independent parts, such as a chart, and one around the whole app. It doesn’t catch errors in events or in later code. There I use try and catch, or the error state of my data library.'),
lesson('Suspense And Server Rendering','Software','Where is the page made: in the browser, or on the server? With Next.js, this comes up in many interviews.',
 [['CSR','client-side rendering: the browser gets an empty page, and JavaScript fills it'],['SSR','server-side rendering: the server sends finished HTML for each request'],['static generation','the HTML is made once, before anyone asks'],['hydration','React takes over finished HTML, and makes it react to clicks'],['Suspense','shows a fallback until what is inside is ready']],
 [['Suspense, from React',ref+'react/Suspense'],['hydration, from React',ref+'react-dom/client/hydrateRoot']],[
 q('With CSR, users first see an empty page, until the JavaScript has been loaded and run.','What is better about SSR?',['It needs no server','The content is visible sooner, also for search engines','The page needs no JavaScript at all'],1,'The price: the server has work for each visitor. A tool behind a login often does well with CSR.'),
 q('With SSR, you see the page before it reacts. Hydration connects the events.','During hydration, React complains that the texts don’t match. What is a typical reason?',['`new Date()` or a random number while rendering','A long text','Two buttons'],0,'The server and the browser had different values. Such things belong in an effect.'),
 q('Static pages are made in advance, and can come from a CDN.','What fits a blog, and what fits a page with your own orders?',['Both static','Both in the browser','The blog static, the orders with SSR or CSR'],2,'What is the same for everyone can be made in advance. Next.js lets you choose for each page.'),
 q('React Server Components run only on the server. Their code never reaches the browser, and they can ask the database directly.','What can’t they do?',['Use `useState` or react to clicks','Show lists','Contain other components'],0,'That needs a client component, which you mark with `\'use client\'`.'),
 q('`lazy` loads a component only when it is needed, and `<Suspense fallback={…}>` shows something in the meantime.','What do you gain?',['A shorter loading time at the start','Fewer components','Better pictures'],0,'It is called code splitting. Usually you split by page.')],
 react('Load a heavy part only when someone wants to see it.',['`loadChart` stands for `import(\'./Chart\')`. It takes a moment. Don’t change it.','Make a component from it with `lazy`, outside of `App`.','At first, there is only the button `Show chart`. `loadChart` must not have run yet.','After a click, show `Loading…` until the chart is there. Use `Suspense`.','The heading `Report` stays visible all the time.'],['Click the button: first “Loading…”, then the chart'],
`import { lazy, Suspense, useState } from 'react';

export const loaded = [];

const loadChart = () => {
  loaded.push('chart');
  return new Promise(done => setTimeout(() => done({ default: () => <p>📈 The chart</p> }), 80));
};

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h1>Report</h1>
      <button onClick={() => setOpen(true)}>Show chart</button>
    </div>
  );
}
`,'const Chart = lazy(loadChart). Suspense goes only around the chart, not around everything.',
 [see('Nothing is loaded at first','Opened the page and looked whether loadChart had run',"const v = await show(h(App));\nawait wait(20);\nloaded.length + ' loaded, ' + (/chart$/.test(v.text().trim().toLowerCase()) && !/Loading|📈/.test(v.text()) ? 'only the button' : 'more than the button')",'0 loaded, only the button'),see('First Loading, then the chart','Clicked the button, and looked at once and later',"const v = await show(h(App));\nawait v.press('Show chart'); const first = v.text(), title = !!v.el.querySelector('h1')?.getClientRects().length;\nawait wait(160);\n(/Loading…/.test(first) ? 'Loading' : 'nothing') + (title ? ' with the heading' : ' without the heading') + ', then ' + (/The chart/.test(v.text()) ? 'the chart' : 'no chart')",'Loading with the heading, then the chart'),see('Loading goes away','Looked again after it was loaded',"const v = await show(h(App));\nawait v.press('Show chart'); await wait(160);\n/The chart/.test(v.text()) && !/Loading/.test(v.text()) ? 'only the chart' : 'something else'",'only the chart')],
`import { lazy, Suspense, useState } from 'react';

export const loaded = [];

const loadChart = () => {
  loaded.push('chart');
  return new Promise(done => setTimeout(() => done({ default: () => <p>📈 The chart</p> }), 80));
};

const Chart = lazy(loadChart);

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h1>Report</h1>
      <button onClick={() => setOpen(true)}>Show chart</button>
      {open && <Suspense fallback={<p>Loading…</p>}><Chart /></Suspense>}
    </div>
  );
}
`,'You can copy the … from here. It is one character.'),
 'What is the difference between client-side rendering, server-side rendering and static generation?','With client-side rendering, the browser gets an almost empty page, and JavaScript builds it. With server-side rendering, the server sends finished HTML for each request, and React then connects the events, which is called hydration. With static generation, the HTML is made once in advance. I choose by the content: the same for everyone and rarely changing means static, personal and visible to search engines means server, a tool behind a login can stay in the browser.'),
lesson('React With TypeScript','Software','Props are the place where types help most. A few patterns are enough for daily work.',
 [['`ReactNode`','everything React can show: elements, texts, numbers, null'],['props type','an interface that describes what a component gets'],['event type','for example `ChangeEvent<HTMLInputElement>`'],['optional prop','`size?: …`: it may be missing, and then has a default value']],
 [['TypeScript, from React',learn+'typescript']],[
 q('Describe the props with an `interface` or `type`, and unpack them with that type.','What does TypeScript report for `<Card />`?',['Nothing, it is undefined then','That `title` is missing','That `Card` isn’t a component'],1,'You see it in the editor, before you open the page.','interface CardProps { title: string }\n\nfunction Card({ title }: CardProps) {\n  return <h2>{title}</h2>;\n}'),
 q('For `useState`, TypeScript usually knows the type from the first value.','When do you have to write it?',['Always','Never','If the first value doesn’t tell enough, such as `null` or `[]`'],2,'`useState<User | null>(null)`. Otherwise, only null would be allowed.'),
 q('`children` can be anything that React can show.','Which type fits?',['`ReactNode`','`string`','`any`'],0,'It allows texts, elements, lists and null.'),
 q('Unions make impossible combinations impossible, for props as well.','A button is either a link with `href`, or has `onClick`. How do you describe that?',['Both optional','A union of two types: one with `href`, one with `onClick`','With a comment'],1,'With two optional ones, neither or both could be there.')],
 typed('Give two components the right types.',['`Button` gets `label`, a text, `onClick`, a function without parameters, and `size`, which is `\'small\'` or `\'large\'` and may be missing.','`Panel` gets `title`, a text, and `children`, which can be anything that React can show.','`Search` is already written. Give its state and the event the right types, so that there are no errors.','`Search` gets `onSearch`, a function that receives a text. Don’t use `any` or `as`.'],['A wrong size is reported as a mistake','`<Panel title="A">text</Panel>` is fine'],
`import { useState, type ChangeEvent, type ReactNode } from 'react';

function Button({ label, onClick, size = 'small' }) {
  return <button className={size} onClick={onClick}>{label}</button>;
}

function Panel({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>;
}

function Search({ onSearch }) {
  const [last, setLast] = useState(null);
  function handleChange(event) {
    setLast(event.target.value);
    onSearch(event.target.value);
  }
  return <label>{last ?? 'Search'} <input onChange={handleChange} /></label>;
}
`,'An interface for each: ButtonProps, PanelProps, SearchProps. () => void is a function without parameters. The event is a ChangeEvent<HTMLInputElement>. On this page, ChangeEvent<unknown> works as well.',
 [{name:'Your code has no type errors',did:'Asked TypeScript to check your code in strict mode',clean:true,want:'no errors',tip:()=>''},{name:'No way around the check',did:'Looked for any, as, and comments such as @ts-ignore',noAny:true,want:'none of these',tip:()=>'These switch the check off, so mistakes get through.'},accepts('A button without a size','const a = <Button label="Save" onClick={() => {}} />;'),accepts('A large button','const b = <Button label="Save" onClick={() => {}} size="large" />;'),rejects('A size that doesn’t exist','const c = <Button label="Save" onClick={() => {}} size="huge" />;'),rejects('A button without a label','const d = <Button onClick={() => {}} />;'),accepts('A panel with several children','const e = <Panel title="A">text<p>more</p></Panel>;'),rejects('A panel without a title','const f = <Panel>text</Panel>;'),rejects('onSearch gets a text, not a number','const g = <Search onSearch={(n: number) => {}} />;')],
`import { useState, type ChangeEvent, type ReactNode } from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  size?: 'small' | 'large';
}

function Button({ label, onClick, size = 'small' }: ButtonProps) {
  return <button className={size} onClick={onClick}>{label}</button>;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2>{children}</section>;
}

function Search({ onSearch }: { onSearch: (text: string) => void }) {
  const [last, setLast] = useState<string | null>(null);
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLast(event.target.value);
    onSearch(event.target.value);
  }
  return <label>{last ?? 'Search'} <input onChange={handleChange} /></label>;
}
`,'This exercise checks only the types. It doesn’t show a page.'),
 'How do you use TypeScript with React?','I describe the props with an interface, and mark optional ones with a question mark. Fixed choices are literal unions, such as small or large. children is a ReactNode. useState usually knows its type, but for null or an empty list I write it: useState<User | null>(null). For events, I use types such as ChangeEvent<HTMLInputElement>. If props depend on each other, I use a union, so that wrong combinations can’t be written.')
];
