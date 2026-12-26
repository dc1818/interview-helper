// The second half of the React lessons: testing, routing, fetching and the shopping cart. Written for this site.
// words: terms and what they mean. after: what a test does before it compares the page with the answer.
// mistakes: copies of App.jsx with one thing wrong, which the learner's own tests have to notice.
const r=(say,code,ask,options,answer,because,after='')=>({say,code,ask,options,answer,because,after,react:true});
const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
const lesson='https://www.theodinproject.com/lessons/node-path-react-new-';
const caught='at least one test failed',report='What does the test report say?';
const notice=(name,did,key,tip)=>({name,did,run:`await onBroken('${key}')`,want:caught,tip:g=>g.includes('got through')?tip:''});
const working={name:'Your tests pass on the working component',did:'Ran your tests on App.jsx as it is',run:'await onWorking()',want:'every test passed',tip:g=>g.includes('no tests')?'Start a test with it(\'…\', async () => { … }).':g.includes('Unable to find')?'Nothing on the page matched. Compare the role and the name with App.jsx.':g.includes('multiple elements')?'More than one thing matched. Add a name, such as { name: \'Add one\' }.':'Is there an await before each user.click and user.type?'};
const quantity=`import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(1);

  return (
    <div>
      <p>Quantity: {count}</p>
      <button onClick={() => setCount(count - 1)} disabled={count === 1}>Remove one</button>
      <button onClick={() => setCount(count + 1)}>Add one</button>
      {count >= 3 && <p>That is a lot of tea!</p>}
    </div>
  );
}
`;
const search=`import { useState } from 'react';

export default function App({ onSearch }) {
  const [text, setText] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const words = text.trim();
    if (words === '') return;
    onSearch(words);
    setText('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Search <input value={text} onChange={event => setText(event.target.value)} /></label>
      <button>Go</button>
    </form>
  );
}
`;
const imports=vitest=>`import { ${vitest} } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
`;
const routerImport="import { createBrowserRouter, RouterProvider, Link, Outlet, useParams } from 'react-router';";
const shop=`const drinks = [
  { id: 1, name: 'Green tea', price: 3 },
  { id: 2, name: 'Coffee', price: 4 },
];
`;
const cartHead=`import { useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider, Link, Outlet, useOutletContext } from 'react-router';
`;
const cartTail=`
export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <h1>Welcome</h1> },
      { path: 'shop', element: <Shop /> },
      { path: 'cart', element: <Cart /> },
    ],
  },
];

const router = createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
`;
export const moreReactLessons=[
{title:'Introduction To React Testing',url:lesson+'introduction-to-react-testing',more:'https://testing-library.com/docs/queries/about/',
 why:'Test a component the way a person uses it, so you can change the code without fear.',
 words:[['query','a function that finds something on the page, such as `getByRole`'],['role','what an element is for, such as button, heading or textbox. HTML gives most elements one'],['accessible name','the text a screen reader says for an element, usually its label or its own text'],['assertion','the line that says what must be true. It starts with `expect`'],['implementation detail','something only the code knows, such as a state variable or a class name']],
 steps:[
  r('A UI test does three things: it renders a component, finds something on it, and says what must be true. `screen` stands for everything on the page.',
`function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

it('greets by name', () => {
  render(<Greeting name="Mia" />);
  expect(screen.getByRole('heading')).toHaveTextContent('Mia');
});

it('has a button', () => {
  render(<Greeting name="Mia" />);
  expect(screen.getByRole('button')).toBeInTheDocument();
});`,report,['✓ greets by name\n✓ has a button','✓ greets by name\n× has a button','× greets by name\n× has a button'],1,'There is no button, so `getByRole` throws an error, and that fails the test. `toHaveTextContent` passes because it looks for part of the text.'),
  q('A good test only knows what a person can see. If it depends on implementation details, it breaks when you tidy the code, even though nothing is wrong for the user.','Which one is the best way to find a Save button?',['screen.getByRole(\'button\', { name: \'Save\' })','container.querySelector(\'.btn-primary\')','screen.getByTestId(\'save-button\')'],0,'It finds the button by its role and accessible name, as a screen reader would. A class name can change with the design. A test id works, but it is the last choice, because no user can see it.'),
  r('Queries come in three kinds. `getBy` throws when nothing matches. `queryBy` gives back null instead. `findBy` waits for something to appear, so it needs `await`.',
`function Form() {
  return <input />;
}

it('queryBy: no error yet', () => {
  render(<Form />);
  expect(screen.queryByText('Required')).not.toBeInTheDocument();
});

it('getBy: no error yet', () => {
  render(<Form />);
  expect(screen.getByText('Required')).not.toBeInTheDocument();
});`,report,['✓ queryBy: no error yet\n✓ getBy: no error yet','× queryBy: no error yet\n✓ getBy: no error yet','✓ queryBy: no error yet\n× getBy: no error yet'],2,'`getBy` throws before `expect` even runs. To check that something is not there, use `queryBy`.'),
  r('`userEvent` acts like a person: it clicks, types and tabs. Every action returns a promise, so you have to wait for it.',
`function Counter() {
  const [n, setN] = React.useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

it('without await', () => {
  render(<Counter />);
  userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('1');
});

it('with await', async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('1');
});`,report,['× without await\n✓ with await','✓ without await\n✓ with await','× without await\n× with await'],0,'Without `await`, the check runs before the click has happened, so the button still says 0.'),
  q('A snapshot test saves the whole output of a component once, and fails when anything in it changes.','What is the main problem with snapshot tests?',['They only work with class components','They are much too slow','They also fail for harmless changes, so people update them without looking'],2,'A test that fails all the time stops being read. A snapshot also doesn’t say what matters. A few clear assertions are usually better.')],
 task:{react:true,page:true,files:{'App.test.jsx':imports('it, expect')+`
it('starts at 1', () => {
  render(<App />);

});
`,'App.jsx':quantity},fixed:['App.jsx'],
  goal:'Write tests that notice when this component breaks.',
  todo:['Look at the `App.jsx` tab. It shows a quantity with two buttons. You can’t change this file.',
   ['In `App.test.jsx`, write one test for each of these:',['It starts at `Quantity: 1`.','A click on `Add one` changes it to `Quantity: 2`.','`Remove one` is disabled at the start.','The message about a lot of tea isn’t there at the start.']]],
  note:'We run your tests on the working component first. Then we break it in four ways, and each time at least one of your tests should fail. render and screen are the real library. This page has its own small versions of expect and userEvent.',
  look:['Quantity: 1, with Remove one switched off and Add one switched on','Every test in the list below your code has a ✓'],
  hint:'Mark a test async when it clicks: await userEvent.click(screen.getByRole(\'button\', { name: \'Add one\' })). For the text: expect(screen.getByText(\'Quantity: 2\')).toBeInTheDocument(). For the message, use queryByText with .not, and /a lot of tea/ to match part of it.',
  mistakes:{start:['useState(1)','useState(2)'],add:['setCount(count + 1)','setCount(count)'],off:[' disabled={count === 1}',''],message:['count >= 3','count >= 1']},
  checks:[working,
   notice('They notice a wrong start','Changed the component so that it starts at 2','start','No test looks for Quantity: 1 right after render.'),
   notice('They notice a broken Add one button','Changed Add one so that it does nothing','add','Click Add one in a test, then look for Quantity: 2.'),
   notice('They notice that you can go below 1','Removed disabled from the Remove one button','off','Use toBeDisabled() on the Remove one button.'),
   notice('They notice a message that shows too early','Changed the message so that it is there from the start','message','Use queryByText and .not.toBeInTheDocument() for the message.')],
  solution:imports('it, expect')+`
it('starts at 1', () => {
  render(<App />);
  expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
});

it('adds one', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Add one' }));
  expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
});

it('does not go below 1', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Remove one' })).toBeDisabled();
});

it('shows no message at the start', () => {
  render(<App />);
  expect(screen.queryByText(/a lot of tea/)).not.toBeInTheDocument();
});`},
 question:'How do you test a React component, and what do you avoid testing?',answer:'I render it, find things the way a user would, by role and name, act on them with userEvent, and check what is on the page. I avoid implementation details such as state variables, class names or how often it rendered, because those tests break when I only tidy the code.'},

{title:'Mocking Callbacks And Components',url:lesson+'mocking-callbacks-and-components',more:'https://vitest.dev/guide/mocking',
 why:'Test one component alone, by replacing what is around it.',
 words:[['callback','a function you hand over so that other code can call it later'],['mock','a stand-in you control. It also remembers how it was used'],['stub','a stand-in that only gives fixed answers'],['spy','something that records the calls to a function, often while the real one still runs'],['isolation','each test starts fresh, and none depends on another']],
 steps:[
  r('`vi.fn()` makes a mock function. It does nothing, but it remembers every call and what was passed.',
`const onSave = vi.fn();
onSave('tea');

it('was called with tea', () => {
  expect(onSave).toHaveBeenCalledWith('tea');
});

it('was called twice', () => {
  expect(onSave).toHaveBeenCalledTimes(2);
});`,report,['✓ was called with tea\n✓ was called twice','× was called with tea\n× was called twice','✓ was called with tea\n× was called twice'],2,'It was called once, with “tea”. Jest has the same thing under the name `jest.fn()`.'),
  r('With a mock you can test a button without knowing what its parent will do. The contract is only: call this function, with this value.',
`function BuyButton({ name, onBuy }) {
  return <button onClick={onBuy}>Buy {name}</button>;
}

it('calls onBuy', async () => {
  const onBuy = vi.fn();
  render(<BuyButton name="Tea" onBuy={onBuy} />);
  await userEvent.click(screen.getByRole('button'));
  expect(onBuy).toHaveBeenCalled();
});

it('says what was bought', async () => {
  const onBuy = vi.fn();
  render(<BuyButton name="Tea" onBuy={onBuy} />);
  await userEvent.click(screen.getByRole('button'));
  expect(onBuy).toHaveBeenCalledWith('Tea');
});`,report,['✓ calls onBuy\n× says what was bought','✓ calls onBuy\n✓ says what was bought','× calls onBuy\n× says what was bought'],0,'`onClick={onBuy}` passes the click event, not the name. The first test is too weak to see that. Checking the value finds the bug.'),
  r('A mock keeps its calls. When tests share one, the first test can change the result of the second.',
`const onAdd = vi.fn();
function Add() {
  return <button onClick={() => onAdd()}>Add</button>;
}

it('calls onAdd', async () => {
  render(<Add />);
  await userEvent.click(screen.getByRole('button'));
  expect(onAdd).toHaveBeenCalled();
});

it('does not call onAdd by itself', () => {
  render(<Add />);
  expect(onAdd).not.toHaveBeenCalled();
});`,report,['✓ calls onAdd\n✓ does not call onAdd by itself','✓ calls onAdd\n× does not call onAdd by itself','× calls onAdd\n✓ does not call onAdd by itself'],1,'The second test sees the click from the first one. Make a new mock inside each test, so that they stay isolated.'),
  q('In interviews, people use several words for stand-ins. A stub gives fixed answers. A spy records calls. A mock is often used for both.','A test replaces `getPrice` with a function that always returns 5. It never checks the calls. What is that?',['A spy','A stub','A snapshot'],1,'It only supplies an answer. Many people would call it a mock too, so say what it does as well as its name.'),
  q('You can replace a whole module as well. This is useful for a slow chart or a real network call.','This test passes. What does it prove?',['That Report works with the real Chart','Only that Report shows its title and puts a Chart below it','That Chart draws the right numbers'],1,'The real Chart never ran. The more you mock, the less your test says about the real app. Mock at the edges, such as the network, and keep the rest real.',
`vi.mock('./Chart', () => ({
  default: () => <p>chart</p>,
}));

it('shows the report', () => {
  render(<Report />);
  expect(screen.getByRole('heading')).toHaveTextContent('Sales');
  expect(screen.getByText('chart')).toBeInTheDocument();
});`)],
 task:{react:true,page:true,files:{'App.test.jsx':imports('it, expect, vi')+`
it('sends the search words', async () => {
  const onSearch = vi.fn();
  render(<App onSearch={onSearch} />);

});
`,'App.jsx':search},fixed:['App.jsx'],
  goal:'Test a search box without having a real search.',
  todo:['Look at the `App.jsx` tab. It gets one prop, `onSearch`. You can’t change this file.',
   ['In `App.test.jsx`, write one test for each of these. Make a new `vi.fn()` in every test:',['Type `tea` and click `Go`: `onSearch` is called with `tea`.','Type `tea` with spaces around it: the spaces are removed.','Click `Go` with an empty box: `onSearch` is not called.','After a search, the box is empty again.']]],
  note:'As before, we run your tests on the working component, and then on four broken copies.',
  look:['A box named Search, and a Go button','Every test in the list below your code has a ✓'],
  hint:'Find the box with screen.getByLabelText(\'Search\'). Type with await userEvent.type(box, \'  tea  \'). Then use expect(onSearch).toHaveBeenCalledWith(\'tea\'), expect(onSearch).not.toHaveBeenCalled() and expect(box).toHaveValue(\'\').',
  mistakes:{wrong:['onSearch(words)','onSearch(event)'],spaces:['onSearch(words)','onSearch(text)'],empty:["if (words === '') return;",''],keep:["\n    setText('');",'']},
  checks:[{...working,did:'Ran your tests on App.jsx as it is'},
   notice('They notice the wrong value','Changed it to call onSearch with the event instead of the words','wrong','toHaveBeenCalled() isn’t enough here. Use toHaveBeenCalledWith(\'tea\').'),
   notice('They notice extra spaces','Changed it so that the spaces are not removed','spaces','Type something like \'  tea  \' and expect \'tea\'.'),
   notice('They notice an empty search','Changed it to call onSearch even when the box is empty','empty','Click Go without typing, then use .not.toHaveBeenCalled().'),
   notice('They notice a box that isn’t cleared','Changed it so that the text stays in the box','keep','After the click, check the box with toHaveValue(\'\').')],
  solution:imports('it, expect, vi')+`
it('sends the search words', async () => {
  const onSearch = vi.fn();
  render(<App onSearch={onSearch} />);
  await userEvent.type(screen.getByLabelText('Search'), 'tea');
  await userEvent.click(screen.getByRole('button', { name: 'Go' }));
  expect(onSearch).toHaveBeenCalledWith('tea');
});

it('removes spaces around the words', async () => {
  const onSearch = vi.fn();
  render(<App onSearch={onSearch} />);
  await userEvent.type(screen.getByLabelText('Search'), '  tea  ');
  await userEvent.click(screen.getByRole('button', { name: 'Go' }));
  expect(onSearch).toHaveBeenCalledWith('tea');
});

it('does nothing when the box is empty', async () => {
  const onSearch = vi.fn();
  render(<App onSearch={onSearch} />);
  await userEvent.click(screen.getByRole('button', { name: 'Go' }));
  expect(onSearch).not.toHaveBeenCalled();
});

it('clears the box after a search', async () => {
  render(<App onSearch={vi.fn()} />);
  await userEvent.type(screen.getByLabelText('Search'), 'tea');
  await userEvent.click(screen.getByRole('button', { name: 'Go' }));
  expect(screen.getByLabelText('Search')).toHaveValue('');
});`},
 question:'What is a mock, and what is the danger of using too many?',answer:'A mock is a stand-in I control, which also records how it was called. I use one for callbacks and for slow or unreliable things such as the network. With too many mocks, the tests can pass while the real parts don’t work together, so I mock only at the edges.'},

{title:'React Router',url:lesson+'react-router',more:'https://reactrouter.com/start/data/routing',
 why:'Give one app several pages, each with its own address.',
 words:[['single-page application (SPA)','an app that loads one HTML file, then changes the page with JavaScript'],['client-side routing','JavaScript reads the address and chooses what to show, without asking the server for a new page'],['route','a rule that joins an address to a component'],['nested route','a route inside another one, shown inside its layout'],['outlet','the place in a layout where the matching child route appears'],['dynamic segment','a part of the address that can vary, such as `:id`']],
 steps:[
  r('A normal link asks the server for a new page. With client-side routing, JavaScript changes the address and swaps the component, so nothing reloads.',
`import { createBrowserRouter, RouterProvider, Link } from 'react-router';

const router = createBrowserRouter([
  { path: '/', element: <Link to="/about">About</Link> },
  { path: '/about', element: <h1>About us</h1> },
]);

function App() {
  return <RouterProvider router={router} />;
}`,'You click About. What does the page show?',['About\nAbout us','About us','Nothing, until the server answers'],1,'Only the route that matches the address is shown. The home route is gone, and the server wasn’t asked.',`document.querySelector('a').click();await wait(100);`),
  q('`<Link>` puts a normal `<a>` on the page, but it stops the browser from loading a new document.','Your app keeps a cart in state. A menu uses `<a href="/cart">` instead of `<Link to="/cart">`. What goes wrong?',['Nothing, they do the same','The link can’t be clicked','The whole app starts again, so the cart is empty'],2,'State lives in memory, and a full page load clears it. Use `<a>` only for other websites.'),
  r('Pages often share a menu. Put it in a layout route, and the matching child appears where you write `<Outlet />`. The index route is the child shown at the layout’s own address.',
`import { createBrowserRouter, RouterProvider, Link, Outlet } from 'react-router';

function Layout() {
  return <div><Link to="/cart">Cart</Link><Outlet /></div>;
}

const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  children: [
    { index: true, element: <p>Welcome</p> },
    { path: 'cart', element: <p>Your cart</p> },
  ],
}]);

function App() {
  return <RouterProvider router={router} />;
}`,'You click Cart. What does the page show?',['Cart\nYour cart','Your cart','Cart\nWelcome\nYour cart'],0,'The layout stays, and only the outlet changes. State inside Layout is kept as well.',`document.querySelector('a').click();await wait(100);`),
  r('`:id` matches any value in that part of the address. `useParams` gives you the value.',
`import { createBrowserRouter, RouterProvider, Link, useParams } from 'react-router';

function Drink() {
  const { id } = useParams();
  return <p>{typeof id}, {String(id === 2)}</p>;
}

const router = createBrowserRouter([
  { path: '/', element: <Link to="/drinks/2">Coffee</Link> },
  { path: '/drinks/:id', element: <Drink /> },
]);

function App() {
  return <RouterProvider router={router} />;
}`,'You click Coffee. What does the page show?',['number, true','string, false','string, true'],1,'An address is text, so every value from it is a string. Turn it into a number with `Number(id)` before you compare it with a number.',`document.querySelector('a').click();await wait(100);`),
  q('The server only has one file, `index.html`. The router starts after that file has loaded.','Links to `/shop` work, but when you refresh the page at `/shop`, you get a 404. Why?',['The server looked for a file called shop and found none','React Router forgot the route','Refreshing deletes the JavaScript'],0,'A refresh asks the server, not the router. The fix is a rule on the server: send `index.html` for every address that isn’t a file. This is a common interview question.'),
  q('A protected route shows a page only to people who are logged in, and sends everyone else to the login page.','Is the data on that page safe now?',['Yes, the route blocks everyone else','Yes, if the address is hard to guess','No, the server must check who is asking too'],2,'All the code in the browser can be read and changed by the user. A protected route is only a convenience. The server has to refuse the data.')],
 task:{react:true,page:true,files:{'App.jsx':`${routerImport}

${shop}
function Layout() {
  return (
    <div>
      <nav></nav>
    </div>
  );
}

function DrinkList() {
  return <h1>Drinks</h1>;
}

function DrinkPage() {
  return <h1></h1>;
}

export const routes = [
  { path: '/', element: <Layout /> },
];

const router = createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
`},goal:'Build a small shop with a menu that stays, and a page for each drink.',
  todo:[['`Layout` shows two links in `<nav>`, and the matching page below them:',['`Home` goes to `/`','`Drinks` goes to `/drinks`']],
   ['Give the `/` route these children:',['The index route shows `<h1>Welcome</h1>`','`drinks` shows `<DrinkList />`','`drinks/:id` shows `<DrinkPage />`','`*` shows `<h1>Page not found</h1>`. It matches every other address']],
   '`DrinkList` shows a link for every drink. Green tea goes to `/drinks/1`.','`DrinkPage` finds the drink from the address. It shows the name in the `<h1>` and the price below it, such as `$3`.','If no drink has that id, `DrinkPage` shows `No such drink`.'],
  note:'Keep the word export in front of routes, so that we can open your pages at any address.',
  look:['/ shows Home, Drinks, and Welcome','/drinks/2 shows Home, Drinks, Coffee, and $4'],
  hint:'In Layout, put <Outlet /> after the nav. In DrinkPage: const { id } = useParams(); then drinks.find(d => d.id === Number(id)). Check for a missing drink before you use drink.name.',
  checks:[
   {name:'Home shows the menu and a welcome',did:'Opened / and read the page',run:`const v = await openAt('/');\nconst t = v.text(), missing = ['Home','Drinks','Welcome'].filter(x => !t.includes(x));\nmissing.length ? 'missing: ' + missing.join(', ') : 'Home, Drinks and Welcome'`,want:'Home, Drinks and Welcome',tip:g=>g==='missing: Welcome'?'Is there an <Outlet /> in Layout, and an index route?':''},
   {name:'The links lead to a drink',did:'Opened /, clicked Drinks, then Green tea, and read the h1',run:`const v = await openAt('/');\nawait v.follow('Drinks'); await v.follow('Green tea');\nv.el.querySelector('h1')?.textContent || 'an empty page'`,want:'Green tea'},
   {name:'The menu stays on every page',did:'Opened /drinks/1 and looked for the menu',run:`const v = await openAt('/drinks/1');\nv.el.querySelector('nav a') ? 'the menu is there' : 'the menu is gone'`,want:'the menu is there',tip:()=>'drinks/:id has to be inside the children of the / route.'},
   {name:'An address works without clicking',did:'Opened /drinks/2 directly',run:`const v = await openAt('/drinks/2');\n(v.el.querySelector('h1')?.textContent || 'no name') + ', ' + (v.text().match(/\\$\\d+/)?.[0] ?? 'no price')`,want:'Coffee, $4',tip:g=>g.startsWith('no name')?'The id in the address is a string, and the ids in the list are numbers.':''},
   {name:'A drink that doesn’t exist',did:'Opened /drinks/99',run:`const v = await openAt('/drinks/99');\nv.text().includes('No such drink') ? 'No such drink' : v.text().includes('Unexpected') ? 'the page crashed' : 'no message'`,want:'No such drink'},
   {name:'An address that doesn’t exist',did:'Opened /nowhere',run:`const v = await openAt('/nowhere');\nv.text().includes('Page not found') ? 'Page not found' : 'no message of yours'`,want:'Page not found'}],
  solution:`${routerImport}

${shop}
function Layout() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> <Link to="/drinks">Drinks</Link>
      </nav>
      <Outlet />
    </div>
  );
}

function DrinkList() {
  return (
    <div>
      <h1>Drinks</h1>
      {drinks.map(drink => (
        <p key={drink.id}><Link to={'/drinks/' + drink.id}>{drink.name}</Link></p>
      ))}
    </div>
  );
}

function DrinkPage() {
  const { id } = useParams();
  const drink = drinks.find(d => d.id === Number(id));
  if (!drink) return <p>No such drink</p>;
  return (
    <div>
      <h1>{drink.name}</h1>
      <p>\${drink.price}</p>
    </div>
  );
}

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <h1>Welcome</h1> },
      { path: 'drinks', element: <DrinkList /> },
      { path: 'drinks/:id', element: <DrinkPage /> },
      { path: '*', element: <h1>Page not found</h1> },
    ],
  },
];

const router = createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}`},
 question:'What is client-side routing, and what are its good and bad sides?',answer:'JavaScript reads the address and swaps components, without loading a new page. Moving around is fast and state is kept. On the other hand, the first load needs more JavaScript, the server must send index.html for every address, and I have to take care of things like focus for screen readers.'},

{title:'Fetching Data In React',url:lesson+'fetching-data-in-react',more:'https://react.dev/reference/react/useEffect#fetching-data-with-effects',
 why:'Load data from a server, and handle everything that can go wrong on the way.',
 words:[['side effect','work outside of drawing the page, such as a request or a timer'],['race condition','the result depends on which of two things finishes first'],['stale data','data that was right for an earlier choice, but isn’t any more'],['cleanup function','what an effect returns. React runs it before the next effect, and when the component goes away'],['request waterfall','requests that wait for each other in a row, when they could run together']],
 steps:[
  r('Data arrives later, so a component is drawn at least twice: once without the data, and once with it. This page has a small pretend server, so you can use `fetch` here.',
`import { useState, useEffect } from 'react';

function App() {
  const [drink, setDrink] = useState(null);

  useEffect(() => {
    fetch('/api/drinks/1')
      .then(response => response.json())
      .then(data => setDrink(data));
  }, []);

  if (!drink) return <p>Loading…</p>;
  return <p>{drink.name}</p>;
}`,'What does the page show after a moment?',['Loading…','Green tea','Loading…\nGreen tea'],1,'`setDrink` makes React draw the component again, and now `drink` isn’t null. Without the `if`, the first render would crash on `drink.name`.',`await wait(150);`),
  r('Here is what surprises most people: `fetch` only rejects when no answer comes back at all. An answer that says “error” is still an answer.',
`import { useState, useEffect } from 'react';

function App() {
  const [text, setText] = useState('Loading…');

  useEffect(() => {
    // This address always answers with status 500, a server error.
    fetch('/api/broken')
      .then(response => response.json())
      .then(() => setText('It worked'))
      .catch(() => setText('It failed'));
  }, []);

  return <p>{text}</p>;
}`,'What does the page show after a moment?',['It worked','It failed','Loading…'],0,'The server did answer, so nothing was rejected. Check it yourself: `if (!response.ok) throw new Error(…)`. Then `catch` handles both kinds of failure.',`await wait(150);`),
  q('An effect must list the values it uses. Otherwise, React doesn’t know when to run it again.','`id` changes from 1 to 2. What happens?',['It fetches drink 2','React shows an error page','Nothing is fetched, and drink 1 stays on the page'],2,'The empty array means “only once”. The page now shows stale data. The array should be `[id]`.',
`useEffect(() => {
  fetch('/api/drinks/' + id)
    .then(response => response.json())
    .then(data => setDrink(data));
}, []);`),
  q('Answers don’t have to come back in the order you asked. This is a race condition.','The array is `[id]` now. You open drink 1, then quickly drink 2. The answer for 2 comes first, and then the one for 1. What does the page show?',['Drink 2, because it was asked last','Drink 1, although you chose drink 2','Both of them'],1,'The last answer wins, not the last question. Let the cleanup function set `ignore = true`, and check it before you save. An `AbortController` can cancel the request as well.'),
  q('In development, `<StrictMode>` runs every effect, cleans it up, and runs it again. It does this to show missing cleanups.','You see two identical requests in development. What should you do?',['Leave it. With a good cleanup it does no harm, and the real site sends one','Remove StrictMode','Remember in a variable that the effect already ran'],0,'If the second run causes trouble, the effect has a bug that would show up later anyway.'),
  q('If every component fetches its own data, a child can only start after its parent has finished. That is a request waterfall.','A page loads a user, and then its child loads the user’s posts. Both need only the id. What is faster?',['Load them one after the other','Load the posts again every second','Start both requests together, higher up'],2,'Start them together in the parent, or in the route. In real projects, a library such as TanStack Query also handles caching, retries and race conditions.')],
 task:{react:true,page:true,files:{'App.jsx':`import { useState, useEffect } from 'react';

export function DrinkInfo({ id }) {
  const [drink, setDrink] = useState(null);

  return <p>Loading…</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div>
      <button onClick={() => setId(1)}>1</button>
      <button onClick={() => setId(2)}>2</button>
      <button onClick={() => setId(99)}>99</button>
      <DrinkInfo id={id} />
    </div>
  );
}
`},goal:'Load a drink safely, even when the server is slow or broken.',
  todo:['In `DrinkInfo`, fetch `/api/drinks/` followed by the `id`. The answer looks like `{ id: 1, name: \'Green tea\', price: 3 }`.','While you wait, show `Loading…`.','When the answer arrives, show the name in an `<h2>`.','If the request fails, or the status isn’t OK, show `Something went wrong`.','When `id` changes, show `Loading…` again and fetch the new drink.','Ignore an answer that comes back after the `id` has changed.'],
  note:'App is already written. There is no drink 99, so that button should show your error message.',
  look:['Press 2: Loading…, then Coffee','Press 99: Loading…, then Something went wrong'],
  hint:'Add an error state. In the effect, start with let ignore = false, setDrink(null) and setError(false). After fetch: if (!response.ok) throw new Error(). Only call setDrink and setError when !ignore. Return () => { ignore = true; }. The array is [id].',
  checks:[
   {name:'Shows Loading… while it waits',did:'Showed drink 1 with a slow server, and looked before the answer came',run:`server.delay = 80;\nconst v = await show(h(DrinkInfo, {id:1})), t = v.text().trim();\nawait wait(80);\nt || 'an empty page'`,want:'Loading…'},
   {name:'Shows the name',did:'Showed drink 1 and waited',run:`const v = await show(h(DrinkInfo, {id:1}));\nawait wait(40);\nv.el.querySelector('h2')?.textContent ?? v.text().trim()`,want:'Green tea'},
   {name:'Handles an error from the server',did:'Made the server answer with status 500',run:`server.status = 500;\nconst v = await show(h(DrinkInfo, {id:1}));\nawait wait(40);\nv.text().trim() || 'an empty page'`,want:'Something went wrong',tip:()=>'fetch doesn’t reject for a 500. Check response.ok.'},
   {name:'Handles no connection',did:'Switched the server off',run:`server.offline = true;\nconst v = await show(h(DrinkInfo, {id:1}));\nawait wait(40);\nv.text().trim() || 'an empty page'`,want:'Something went wrong',tip:()=>'Add a catch, and set the error there.'},
   {name:'Fetches again when the id changes',did:'Showed drink 1, then changed the id to 2',run:`const v = await show(h(DrinkInfo, {id:1}));\nawait wait(40);\nawait v.update(h(DrinkInfo, {id:2}));\nawait wait(40);\nv.el.querySelector('h2')?.textContent ?? v.text().trim()`,want:'Coffee',tip:()=>'Is id in the dependency array?'},
   {name:'Ignores an answer that comes too late',did:'Asked for drink 1, which was slow, then for drink 2, which was fast, and waited for both',run:`server.delay = url => url.endsWith('/1') ? 100 : 5;\nconst v = await show(h(DrinkInfo, {id:1}));\nawait v.update(h(DrinkInfo, {id:2}));\nawait wait(150);\nv.el.querySelector('h2')?.textContent ?? v.text().trim()`,want:'Coffee',tip:g=>g==='Green tea'?'The late answer for drink 1 replaced drink 2. Set ignore = true in the cleanup, and check it before you save.':''},
   {name:'A new id clears the old error',did:'Asked for drink 99, which doesn’t exist, then for drink 2',run:`const v = await show(h(DrinkInfo, {id:99}));\nawait wait(40);\nawait v.update(h(DrinkInfo, {id:2}));\nawait wait(40);\nv.text().trim()`,want:'Coffee',tip:()=>'Set the error back to false when the effect starts.'}],
  solution:`import { useState, useEffect } from 'react';

export function DrinkInfo({ id }) {
  const [drink, setDrink] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let ignore = false;
    setDrink(null);
    setError(false);

    fetch('/api/drinks/' + id)
      .then(response => {
        if (!response.ok) throw new Error('Status ' + response.status);
        return response.json();
      })
      .then(data => {
        if (!ignore) setDrink(data);
      })
      .catch(() => {
        if (!ignore) setError(true);
      });

    return () => { ignore = true; };
  }, [id]);

  if (error) return <p>Something went wrong</p>;
  if (!drink) return <p>Loading…</p>;
  return <h2>{drink.name}</h2>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div>
      <button onClick={() => setId(1)}>1</button>
      <button onClick={() => setId(2)}>2</button>
      <button onClick={() => setId(99)}>99</button>
      <DrinkInfo id={id} />
    </div>
  );
}`},
 question:'What can go wrong when a component fetches data in useEffect?',answer:'The request can fail, and fetch doesn’t reject for a status like 404 or 500, so I check response.ok. Answers can arrive in the wrong order, so the cleanup makes me ignore old ones. A missing dependency leaves stale data. I also need a loading state. In a bigger app, I would use a library such as TanStack Query.'},

{title:'Project: Shopping Cart',url:lesson+'shopping-cart',more:'https://react.dev/learn/sharing-state-between-components',
 why:'Bring it all together: routes, fetched data, and state that several pages share.',
 words:[['lifting state up','moving state to the closest component above everything that needs it'],['single source of truth','each fact is stored in one place, and everything else reads it from there'],['derived state','a value you can work out from other state, so you don’t store it'],['unmount','when React removes a component. Its state is lost'],['outlet context','a way for a layout to share values with the pages in its outlet']],
 steps:[
  q('Shop and Cart are two routes. When you move from one to the other, React unmounts the first.','Where should the cart be stored?',['In Shop, because that is where you add things','In Layout, which stays on the page the whole time','In both, and copied when you move'],1,'State in Shop would be lost as soon as you leave it. Layout is the closest component above both pages.'),
  q('Store as little as you can. The cart needs to know which products you chose and how many.','What is the best shape for the cart?',['[{ id: 1, quantity: 2 }]','[{ id: 1, name: \'Green tea\', price: 3, quantity: 2, total: 6 }]','{ count: 2, total: 6 }'],0,'The name and price already live in the products, so a copy could become stale. The total is derived state: work it out when you show it.'),
  {say:'The value of an input is always a string, even with `type="number"`.',code:`const typed = '2';
console.log(1 + typed, 1 + Number(typed));`,options:['3 3','12 12','12 3'],answer:2,because:'With a string, `+` joins text. Turn the value into a number before you add it to the cart.'},
  {say:'Computers store decimals in binary, so some are slightly off. Interviewers like to ask about this.',code:`console.log(0.1 + 0.2 === 0.3);
console.log(0.1 + 0.2);`,options:['false\n0.30000000000000004','true\n0.3','false\n0.3'],answer:0,because:'Real shops store money in cents, as whole numbers, and turn it into dollars only to show it. Our prices are whole dollars.'}],
 task:{react:true,page:true,files:{'App.jsx':`${cartHead}
function Layout() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]); // such as [{ id: 1, quantity: 2 }]

  useEffect(() => {
    fetch('/api/drinks')
      .then(response => response.json())
      .then(data => setProducts(data));
  }, []);

  function add(id, amount) {

  }

  return (
    <div>
      <nav>
        <Link to="/">Home</Link> <Link to="/shop">Shop</Link> <Link to="/cart">Cart (0)</Link>
      </nav>
      <Outlet context={{ products, cart, add }} />
    </div>
  );
}

function Product({ product, onAdd }) {
  const [amount, setAmount] = useState('1');
  return (
    <li>
      {product.name}, \${product.price}
      <input type="number" min="1" aria-label={'Amount of ' + product.name} value={amount} onChange={event => setAmount(event.target.value)} />
      <button>Add to cart</button>
    </li>
  );
}

function Shop() {
  const { products, add } = useOutletContext();
  return (
    <ul>
      {products.map(product => <Product key={product.id} product={product} onAdd={add} />)}
    </ul>
  );
}

function Cart() {
  const { products, cart, add } = useOutletContext();
  return <p>Your cart is empty</p>;
}
${cartTail}`},goal:'Finish a shop where the cart works on every page.',
  todo:['In `Product`, make the button call `onAdd` with the product’s id and the amount from the box, as a number.',
   ['In `Layout`, finish `add(id, amount)`:',['If the product isn’t in the cart yet, add `{ id, quantity: amount }`.','If it is already there, add the amount to its quantity. Don’t make a second row.','If the quantity is now 0, remove the product.']],
   'In the menu, show how many items are in the cart, such as `Cart (3)`. Count two teas as 2.',
   ['In `Cart`, show an `<li>` for each product in the cart, with:',['its name and quantity, such as `Green tea × 2`','a `Remove one` button, which calls `add` with `-1`','an `Add one` button']],
   'Below the list, show the total, such as `Total: $10`. If the cart is empty, show `Your cart is empty` instead.'],
  note:'The routes, the menu and the product list are already written. You can copy the × from here.',
  look:['Add 2 teas and 1 coffee: Cart (3)','On the Cart page: Green tea × 2, Coffee × 1, Total: $10'],
  hint:'In add: const old = cart.find(item => item.id === id). Make the new list with map or [...cart, …], then filter out items with quantity 0. The count is cart.reduce((sum, item) => sum + item.quantity, 0). In Cart, find each product with products.find(p => p.id === item.id).',
  checks:[
   {name:'The button adds one',did:'Opened /shop and clicked the first Add to cart',run:`const v = await openAt('/shop'); await wait(40);\nawait v.press('Add to cart');\nv.text().match(/Cart \\(.*?\\)/)?.[0] ?? 'no count'`,want:'Cart (1)'},
   {name:'It uses the amount in the box',did:'Typed 2 in the first box, clicked Add to cart twice, and read the menu',run:`const v = await openAt('/shop'); await wait(40);\nawait v.type('input','2'); await v.press('Add to cart'); await v.press('Add to cart');\nv.text().match(/Cart \\(.*?\\)/)?.[0] ?? 'no count'`,want:'Cart (4)',tip:g=>/\(0?22\)/.test(g)?'The amount is still a string. Use Number(amount).':''},
   {name:'The same product stays on one row',did:'Added tea twice, opened the cart, and counted the rows',run:`const v = await openAt('/shop'); await wait(40);\nawait v.press('Add to cart'); await v.press('Add to cart'); await v.follow('Cart');\nconst rows = [...v.el.querySelectorAll('li')];\nrows.length + (rows.length === 1 ? ' row: ' : ' rows: ') + (v.text().match(/Green tea × \\d+/)?.[0] ?? 'no quantity')`,want:'1 row: Green tea × 2'},
   {name:'The total is right',did:'Added 2 teas and 1 coffee, and opened the cart',run:`const v = await openAt('/shop'); await wait(40);\nawait v.type('input','2'); await v.press('Add to cart');\nconst second = v.el.querySelectorAll('li')[1]?.querySelector('button'); second?.click(); await wait(20);\nawait v.follow('Cart');\nv.text().match(/Total: \\S+/)?.[0] ?? 'no total'`,want:'Total: $10'},
   {name:'Add one and Remove one work',did:'Added a tea, then clicked Add one twice and Remove one once in the cart',run:`const v = await openAt('/shop'); await wait(40);\nawait v.press('Add to cart'); await v.follow('Cart');\nawait v.press('Add one'); await v.press('Add one'); await v.press('Remove one');\nv.text().match(/Green tea × \\d+/)?.[0] ?? 'no quantity'`,want:'Green tea × 2'},
   {name:'Removing the last one empties the cart',did:'Added a tea, then clicked Remove one in the cart',run:`const v = await openAt('/shop'); await wait(40);\nawait v.press('Add to cart'); await v.follow('Cart'); await v.press('Remove one');\n(v.text().match(/Cart \\(.*?\\)/)?.[0] ?? 'no count') + ', ' + (v.text().includes('Your cart is empty') ? 'Your cart is empty' : 'no message')`,want:'Cart (0), Your cart is empty'},
   {name:'The cart is kept when you change pages',did:'Added a tea, then went to Home, Shop and Cart',run:`const v = await openAt('/shop'); await wait(40);\nawait v.press('Add to cart'); await v.follow('Home'); await v.follow('Shop'); await v.follow('Cart');\nv.text().match(/Green tea × \\d+/)?.[0] ?? 'the tea is gone'`,want:'Green tea × 1'}],
  solution:`${cartHead}
function Layout() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]); // such as [{ id: 1, quantity: 2 }]

  useEffect(() => {
    fetch('/api/drinks')
      .then(response => response.json())
      .then(data => setProducts(data));
  }, []);

  function add(id, amount) {
    const old = cart.find(item => item.id === id);
    const next = old
      ? cart.map(item => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
      : [...cart, { id, quantity: amount }];
    setCart(next.filter(item => item.quantity > 0));
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <nav>
        <Link to="/">Home</Link> <Link to="/shop">Shop</Link> <Link to="/cart">Cart ({count})</Link>
      </nav>
      <Outlet context={{ products, cart, add }} />
    </div>
  );
}

function Product({ product, onAdd }) {
  const [amount, setAmount] = useState('1');
  return (
    <li>
      {product.name}, \${product.price}
      <input type="number" min="1" aria-label={'Amount of ' + product.name} value={amount} onChange={event => setAmount(event.target.value)} />
      <button onClick={() => onAdd(product.id, Number(amount))}>Add to cart</button>
    </li>
  );
}

function Shop() {
  const { products, add } = useOutletContext();
  return (
    <ul>
      {products.map(product => <Product key={product.id} product={product} onAdd={add} />)}
    </ul>
  );
}

function Cart() {
  const { products, cart, add } = useOutletContext();
  if (cart.length === 0) return <p>Your cart is empty</p>;

  const rows = cart.map(item => ({ ...item, product: products.find(p => p.id === item.id) }));
  const total = rows.reduce((sum, row) => sum + row.product.price * row.quantity, 0);

  return (
    <div>
      <ul>
        {rows.map(row => (
          <li key={row.id}>
            {row.product.name} × {row.quantity}
            <button onClick={() => add(row.id, -1)}>Remove one</button>
            <button onClick={() => add(row.id, 1)}>Add one</button>
          </li>
        ))}
      </ul>
      <p>Total: \${total}</p>
    </div>
  );
}
${cartTail.trimEnd()}`},
 question:'You have a cart that several pages use. Where do you keep it, and what exactly do you store?',answer:'I keep it in the closest component that stays on the page above all of them, here the layout, and pass it down. I store only product ids and quantities. Names and prices come from the products, and the count and total are worked out when I show them. For a bigger app I might use context or a state library, and save the cart so that it survives a refresh.'}
];
