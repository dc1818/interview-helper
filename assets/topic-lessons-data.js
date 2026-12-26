// Interview topics that aren't part of a course: computer science basics, system design and talking about yourself. Written for this site.
// topicPlan is every planned topic in order. Titles with a lesson below can be opened; index.html lists the same titles as topicTitles.
import {databaseLessons} from './database-lessons-data.js';
import {systemLessons,basicsLessons} from './computer-lessons-data.js';
import {interviewLessons,apiLessons,objectLessons,securityLessons} from './design-lessons-data.js';
import {teamLessons,designLessons,aiLessons} from './team-lessons-data.js';
const s=(say,code,options,answer,because)=>({say,code,options,answer,because});
const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
const mdn='https://developer.mozilla.org/en-US/docs/',handbook='https://www.techinterviewhandbook.org/';
// What interviews ask most often comes first. Groups named “More …” go deeper into the same subject later.
export const topicPlan=[
 ['How the internet works',['Opening A Web Page','DNS, TCP And UDP','HTTP And HTTPS','Cookies, Sessions, Tokens And CORS']],
 ['Talking about yourself',['Your Introduction','Your First STAR Story']],
 ['More about yourself',['Explaining Your Project','Conflict, Failure And Your Own Questions']],
 ['The interview itself',['The Steps Of An Interview','Solving A Problem Aloud','Coding With AI In An Interview']],
 ['Databases',['Joins And Grouping In Practice','Indexes And Query Plans','Normalization','Transactions, And SQL Or NoSQL']],
 ['Operating systems',['Processes And Threads','Race Conditions And Locks','Deadlock']],
 ['Web APIs',['Designing A REST API','Live Updates']],
 ['Object-oriented design',['Classes And Interfaces','Composition Or Inheritance','The SOLID Principles','Designing A Parking Lot']],
 ['Everyday tools',['Git In A Team','Testing Your Code','Finding A Bug','Linux And The Command Line']],
 ['Security',['Injection, XSS And CSRF','Passwords, Hashing And Encryption']],
 ['System design',['How To Run The Conversation','Rough Numbers','Scaling And Load Balancers','Caching','Designing A URL Shortener']],
 ['More operating systems',['How The CPU Is Shared','Stack, Heap And Garbage','Virtual Memory','Concurrency In Python And JavaScript','Files And Safe Writing']],
 ['More object-oriented design',['Patterns For Creating And Wrapping','Patterns For Changing Behavior','Designing A Vending Machine']],
 ['More security',['Who May Do What','Secrets, Updates And Safe Defaults']],
 ['Working in a team',['Code Review','How Software Teams Work','Docker','CI, CD And The Cloud']],
 ['The offer',['The Offer And Your Salary']],
 ['More system design',['Queues And Background Work','Copies, Shards And Consistency','When Things Fail','One Program Or Many Services','Designing A News Feed','Designing A Chat App']],
 ['Computer science basics',['How Numbers And Text Are Stored','Inside Arrays And Hash Tables','Comparing Sorts','Trees That Stay Fast','Problems Without A Fast Solution']],
 ['AI basics',['How Models Learn','Language Models In Your Programs']]
];
const words=v=>v.trim().split(/\s+/).filter(Boolean).length,all=v=>Object.values(v).join(' ');
const short=(v,fields,n)=>fields.filter(([k])=>words(v[k]||'')<n).map(([,label])=>label);
const filled=(fields,n)=>({name:'Every part is there',did:`Counted the words in each part. Each one needs at least ${n}`,want:'every part is long enough',got:v=>short(v,fields,n).length?'too short: '+short(v,fields,n).join(', '):'every part is long enough',tip:'Write it the way you would say it. Full sentences help.'});
const introFields=[['now','Now','What do you do now, and what are you good at?'],['before','Before','Which one or two things brought you here? A project, a class or a job.'],['next','Next','What do you want to do next, and why at this company?']];
const starFields=[['situation','Situation','Where were you, and what was going on? One or two sentences.'],['task','Task','What did you have to do, or what was going wrong?'],['action','Action','What did you do, step by step? This is the longest part.'],['result','Result','How did it end? Use a number if you have one, and say what you learned.']];
const projectFields=[['problem','The problem','Who had it, and why did it matter?'],['built','What you built','What does it do, and how do the parts work together?'],['decision','A decision','What did you choose, what else could you have chosen, and why?'],['hard','What was hard','What went wrong or took longest, and what did you do about it?'],['result','How it ended','Who uses it, or what did it show? What would you change?']];
const hardFields=[['conflict','A disagreement','What did each of you want? What did you do, and how did it end?'],['failure','A failure','What went wrong, and what was your part in it?'],['now','What I do now','Which habit did you change because of it?'],['questions','My questions','What do you want to ask them? Write at least three.']];
const count=(text,word)=>((text||'').match(new RegExp('\\b'+word+'\\b','g'))||[]).length;
const empty=['passionate','hard-working','hardworking','team player','detail-oriented','guru','ninja','rockstar','synergy','fast learner','quick learner'];
const written=[
{title:'Opening A Web Page',why:'“What happens when you type an address and press Enter?” is a classic question, because it touches everything.',category:'System',
 words:[['DNS','the system that turns a name such as `shop.example` into an IP address'],['TCP','the connection that delivers data complete and in order'],['TLS','the encryption that puts the S in HTTPS'],['DOM','the tree of elements the browser builds from the HTML'],['render-blocking','something the browser must finish before it can show the page']],
 links:[['how browsers work, on MDN',mdn+'Web/Performance/Guides/How_browsers_work']],
 steps:[
  s('First the browser reads the address. Each part has a job: the scheme says how to talk, the host says who to ask, and the path says what you want.',`const url = new URL('https://shop.example/tea?size=2');
console.log(url.host, url.pathname, url.search);`,['https shop.example /tea','shop.example /tea ?size=2','shop.example/tea size 2'],1,'The query starts at the question mark. It isn’t part of the path.'),
  q('Now the browser knows the name, but data travels between IP addresses.','What does it need next?',['The page’s HTML, from the nearest cache','The user’s cookies, from the last visit','The server’s IP address, from DNS'],2,'It looks in its own cache first, then in the computer’s, and only then asks a DNS server.'),
  q('With the IP address, it can connect. TCP opens the connection, and TLS agrees on the encryption. After that comes the first HTTP request.','Which order is right for an HTTPS page?',['DNS, TCP, TLS, HTTP','TCP, DNS, HTTP, TLS','DNS, HTTP, TCP, TLS'],0,'Each step needs the one before it. Every one of them costs at least one trip to a server and back, unless something is cached. Newer HTTP/3 uses QUIC instead of TCP, and joins the connection and encryption steps.'),
  q('The HTML arrives. The browser turns it into the DOM, and the CSS into a similar tree. It joins them, works out where everything goes (layout), and draws it (paint).','The browser meets `<script src="app.js"></script>` in the middle of the HTML. What does it do?',['It skips the script until you click something','It stops reading the HTML until the script has loaded and run','It runs the script only after the whole page is drawn'],1,'The script might change the page, so the browser waits. With `defer`, it keeps reading, and runs the script when the HTML is finished.'),
  q('The second visit is usually faster.','Which steps can caching skip?',['Only the images, because text always changes','None, because the page must always be new','The DNS lookup, and downloading files that haven’t changed'],2,'DNS answers and files both have a time limit. In an interview, saying where caches sit shows that you see the whole path.')],
 task:{files:{'main.js':`function readAddress(address) {

}
`},goal:'Take a web address apart, as a browser does before it connects.',
  todo:['Finish `readAddress(address)`. `address` is a string such as `https://shop.example/tea?size=2`.',
   ['Return an object with four parts:',['`scheme`: the part before `://`, such as `https`','`host`: the name, without the port','`port`: the number after the host. If there is none, use `443` for https and `80` for http','`path`: from the first `/`, without the query. If there is none, use `/`']],'`port` has to be a number, not a string.'],
  note:'You may use the built-in URL class or split the string yourself.',
  example:`readAddress('https://shop.example/tea').port; // 443
readAddress('http://shop.example:8080').path; // "/"`,
  hint:'new URL(address) gives you protocol (with a colon at the end), hostname, port and pathname. Its port is an empty string when the address uses the normal one.',
  checks:[
   {name:'Reads a normal address',run:"readAddress('https://shop.example/tea')",want:{scheme:'https',host:'shop.example',port:443,path:'/tea'},tip:g=>/https:/.test(g)?'The scheme shouldn’t have the colon.':''},
   {name:'http uses port 80',run:"readAddress('http://shop.example/tea').port",want:80},
   {name:'Reads a port as a number',run:"readAddress('http://localhost:3000/').port",want:3000,tip:g=>g.includes('"')?'This is a string. Turn it into a number with Number(…).':''},
   {name:'Leaves the port out of the host',run:"readAddress('http://localhost:3000/').host",want:'localhost'},
   {name:'Leaves the query out of the path',run:"readAddress('https://shop.example/tea/green?size=2&hot=1').path",want:'/tea/green'},
   {name:'No path means /',run:"readAddress('https://shop.example').path",want:'/'}],
  solution:`function readAddress(address) {
  const url = new URL(address);
  const scheme = url.protocol.replace(':', '');
  const usual = { https: 443, http: 80 };
  return {
    scheme,
    host: url.hostname,
    port: Number(url.port) || usual[scheme],
    path: url.pathname,
  };
}`},
 question:'What happens when you type an address into the browser and press Enter?',answer:'The browser reads the address and finds the server’s IP address through DNS, unless it is cached. It opens a TCP connection, and TLS sets up the encryption. Then it sends an HTTP request. The server may use a load balancer, an app and a database to answer. The browser builds the DOM from the HTML, loads the CSS and JavaScript, works out the layout and paints the page.'},

{title:'DNS, TCP And UDP',why:'How a name becomes an address, and how data arrives in one piece.',category:'System',
 words:[['IP address','the number that finds a machine on the network'],['port','the number that finds a program on that machine'],['packet','a small piece of the data, sent on its own'],['TTL (time to live)','how long an answer may be kept in a cache'],['latency','how long one trip takes'],['bandwidth','how much data fits through at once']],
 links:[['how the web works, on MDN',mdn+'Learn_web_development/Getting_started/Web_standards/How_the_web_works']],
 steps:[
  q('DNS answers are cached in many places, each for as long as the TTL allows.','You move a site to a new server and change its DNS record. For an hour, some visitors still reach the old one. Why?',['Their caches still hold the old address','The new server first has to learn its own name','TCP needs a day to switch to another address'],0,'Nobody asks again until the TTL has run out. Lower the TTL before you move, and keep the old server running for a while.'),
  s('Data is cut into packets, and they can take different routes. TCP numbers the bytes, so the receiver can put them back in order.',`const packets = [{ n: 2, text: 'lo' }, { n: 1, text: 'hel' }];
packets.sort((a, b) => a.n - b.n);
console.log(packets.map(p => p.text).join(''));`,['lohel','hel,lo','hello'],2,'After sorting by number, the pieces fit together.'),
  q('TCP also confirms what arrived, and sends lost pieces again. UDP does neither: it just sends.','Why do video calls often use UDP?',['It is encrypted, so nobody can listen to the call','It never loses packets, so the sound is always complete','A late piece is useless, so waiting for it only makes things worse'],2,'For a file or a web page, every byte matters, so TCP fits. For live sound, a tiny gap is better than a pause. DNS lookups often use UDP too, because they are so small.'),
  q('An IP address finds the machine, and a port finds the program on it. Web servers normally use 443 for HTTPS.','You start a second dev server on port 3000, and it says the address is already in use. Why?',['Two computers have the same IP address','Another program is already listening on port 3000','Port 3000 is only for databases'],1,'Usually only one program can listen on a port. Stop the first one, or choose another port.'),
  q('Latency and bandwidth are different. Think of a road: latency is how long the drive takes, and bandwidth is how many lanes there are.','A page makes 30 small requests, one after another, to a server far away. What helps most?',['Sending them together, or using a server nearby','Twice the bandwidth, so that each one is smaller','A stronger server, so that each answer is calculated faster'],0,'Each request waits a whole trip. More lanes don’t make the drive shorter. Content delivery networks (CDNs) help because they are close to the user.')],
 task:{files:{'main.js':`function rebuild(packets) {

}
`},goal:'Put a message back together from its packets, as TCP does.',
  todo:['Finish `rebuild(packets)`. Each packet looks like `{ n: 1, text: \'Hel\' }`. The numbers start at 1.','The packets can come in any order. Put them in order by `n`.','A packet can arrive twice. Use it only once.','If a number in between is missing, return `null`, because the message isn’t complete.','Otherwise, return the whole text. No packets at all gives an empty string.'],
  note:'Real TCP counts bytes, not packets, but the idea is the same.',
  example:`rebuild([{ n: 2, text: 'lo' }, { n: 1, text: 'hel' }]); // "hello"
rebuild([{ n: 1, text: 'a' }, { n: 3, text: 'c' }]); // null`,
  hint:'Put the texts in a Map with n as the key, so that repeated packets disappear. Then go from 1 to map.size, and return null when a number isn’t there.',
  checks:[
   {name:'Out of order',run:"rebuild([{ n: 2, text: 'lo' }, { n: 1, text: 'hel' }])",want:'hello'},
   {name:'One packet arrives twice',run:"rebuild([{ n: 1, text: 'a' }, { n: 2, text: 'b' }, { n: 1, text: 'a' }])",want:'ab'},
   {name:'One is missing in the middle',run:"rebuild([{ n: 1, text: 'a' }, { n: 3, text: 'c' }])",want:null},
   {name:'The first one is missing',run:"rebuild([{ n: 2, text: 'b' }])",want:null},
   {name:'More than nine packets',run:"rebuild([11, 2, 10, 1, 3, 9, 4, 8, 5, 7, 6].map(n => ({ n, text: n + ' ' })))",want:'1 2 3 4 5 6 7 8 9 10 11 ',tip:g=>g.startsWith('"1 10')?'The numbers were sorted as text. Compare them with a - b.':''},
   {name:'No packets',run:'rebuild([])',want:''}],
  solution:`function rebuild(packets) {
  const parts = new Map(packets.map(p => [p.n, p.text]));
  let text = '';
  for (let n = 1; n <= parts.size; n++) {
    if (!parts.has(n)) return null;
    text += parts.get(n);
  }
  return text;
}`},
 question:'What is the difference between TCP and UDP, and when would you use each?',answer:'TCP opens a connection and delivers everything complete and in order, by numbering the data and resending what is lost. I use it for web pages, files and databases. UDP just sends packets without checking. It is faster to start and never waits, so it suits live video, games and small questions such as DNS.'},

{title:'HTTP And HTTPS',why:'The language browsers and servers speak, and what the S really protects.',category:'System',
 words:[['stateless','the server doesn’t remember earlier requests by itself'],['header','extra information about a request or response, as a name and a value'],['idempotent','doing it twice has the same effect as doing it once'],['status code','the three-digit number that says how it went'],['certificate','proof, signed by someone trusted, that a server owns its name']],
 links:[['an overview of HTTP, on MDN',mdn+'Web/HTTP/Guides/Overview'],['all status codes',mdn+'Web/HTTP/Reference/Status']],
 steps:[
  q('A request has a method, a path, headers and sometimes a body. HTTP is stateless: each request stands alone.','Two requests come from the same person. How does the server know?',['The open connection always tells it who is asking','It doesn’t, unless the request carries something such as a cookie or a token','From the order in which the requests arrive at the server'],1,'Being stateless is useful: any server can answer any request, so it is easy to add more servers.'),
  q('The first digit of a status code says who should act. 2xx means it worked, 3xx means look elsewhere, 4xx means the request is wrong, and 5xx means the server failed.','You are logged in, but you open a page that only admins may see. Which code fits?',['401','500','403'],2,'401 means “I don’t know who you are”, so logging in could help. 403 means “I know who you are, and the answer is no”.'),
  q('Sometimes the answer never arrives, and you can’t know whether the request did. Sending it again is only safe when it is idempotent.','Which request is safe to send again?',['`PUT /cart/7` with `{ "quantity": 2 }`','`POST /orders` with a new order','`POST /payments` with an amount'],0,'Setting the quantity to 2 twice still gives 2. A second POST may create a second order. Payment services accept an idempotency key, so that a repeat is recognized.'),
  q('HTTPS is HTTP inside TLS. It hides the content, shows if anything was changed, and proves who the server is.','You use HTTPS on a café’s Wi-Fi. What can the café usually still see?',['Your password','The full address, with its path','The name of the site you visit'],2,'The path, headers and body are encrypted. The site’s name usually still shows in the DNS lookup and at the start of the connection.'),
  s('Header names don’t care about capital letters, but JavaScript objects do. This causes real bugs.',`const headers = { 'content-type': 'text/html' };
console.log(headers['Content-Type'], headers['content-type']);`,['undefined text/html','text/html text/html','undefined undefined'],0,'Turn the names into small letters once, when you read them. The built-in `Headers` class does this for you.')],
 task:{files:{'main.js':`function readResponse(text) {

}
`},goal:'Read a raw HTTP response, as it comes over the network.',
  todo:['Finish `readResponse(text)`. The first line is the status line, such as `HTTP/1.1 200 OK`. Then come the headers, one on each line. After the first empty line comes the body.',
   ['Return an object with three parts:',['`status`: the number, such as `200`','`headers`: an object with every header. Write the names in small letters','`body`: everything after the first empty line']],'A header’s value can contain a colon too, such as a time. Only the first colon ends the name.','The body can contain empty lines. Keep them.'],
  note:'Real responses end each line with \\r\\n. Here it is just \\n.',
  example:`const r = readResponse('HTTP/1.1 200 OK\\nContent-Type: text/html\\n\\n<h1>Hi</h1>');
r.status; // 200
r.headers['content-type']; // "text/html"
r.body; // "<h1>Hi</h1>"`,
  hint:'Find the first empty line with text.indexOf(\'\\n\\n\'). Everything before it is the head, and the body starts two characters later. For each header line, use line.indexOf(\':\') and slice.',
  checks:[
   {name:'The status is a number',run:"readResponse('HTTP/1.1 404 Not Found\\nContent-Type: text/plain\\n\\nNo tea').status",want:404},
   {name:'The body',run:"readResponse('HTTP/1.1 404 Not Found\\nContent-Type: text/plain\\n\\nNo tea').body",want:'No tea'},
   {name:'Header names in small letters',run:"readResponse('HTTP/1.1 200 OK\\nContent-Type: text/html\\nX-Shop: Tea\\n\\n').headers",want:{'content-type':'text/html','x-shop':'Tea'}},
   {name:'A value with a colon',run:"readResponse('HTTP/1.1 200 OK\\nDate: Mon, 10:30:00\\n\\n').headers.date",want:'Mon, 10:30:00',tip:()=>'split(\':\') cuts at every colon. Use indexOf to find only the first one.'},
   {name:'An empty line inside the body',run:"readResponse('HTTP/1.1 200 OK\\nX-Shop: Tea\\n\\none\\n\\ntwo').body",want:'one\n\ntwo',tip:()=>'Only the first empty line ends the headers.'}],
  solution:`function readResponse(text) {
  const end = text.indexOf('\\n\\n');
  const [first, ...lines] = text.slice(0, end).split('\\n');
  const headers = {};
  for (const line of lines) {
    const colon = line.indexOf(':');
    headers[line.slice(0, colon).toLowerCase()] = line.slice(colon + 1).trim();
  }
  return { status: Number(first.split(' ')[1]), headers, body: text.slice(end + 2) };
}`},
 question:'What does HTTPS protect, and how does the browser know it is talking to the right server?',answer:'HTTPS encrypts the traffic, so others can’t read or change the path, headers and body. They can usually still see which site I visit. The server shows a certificate for its name, signed by an authority the browser trusts, and proves that it holds the matching private key. It doesn’t mean that the site itself is honest.'},

{title:'Cookies, Sessions, Tokens And CORS',why:'How a site remembers you, and why the browser sometimes refuses to share an answer.',category:'System',
 words:[['session','what the server remembers about you. The cookie only holds its id'],['token','a signed note that says who you are, such as a JWT. The server can check it without looking it up'],['origin','scheme, host and port together'],['CORS','how a server says which other origins may read its answers'],['CSRF','an attack where another site makes your browser send a request with your cookies']],
 links:[['cookies, on MDN',mdn+'Web/HTTP/Guides/Cookies'],['CORS, on MDN',mdn+'Web/HTTP/Guides/CORS']],
 steps:[
  q('With a session, the server stores who you are, and your cookie holds only an id. With a signed token, the information is in the token itself.','You must be able to log someone out everywhere, at once. Which is easier?',['A token that is valid for a week','A session, because the server can delete it','Both are the same'],1,'A signed token stays valid until it runs out, unless the server also keeps a list of blocked ones. That is why tokens often live only a few minutes.'),
  q('Cookies have settings that protect them. `Secure` sends them only over HTTPS. `SameSite` limits when other sites cause them to be sent.','Which setting stops JavaScript from reading the cookie?',['`HttpOnly`','`Secure`','`SameSite`'],0,'If an attacker manages to run a script on your page (XSS), they can’t steal an HttpOnly cookie. They could steal a token kept in `localStorage`.'),
  s('Browsers protect you by origin. Two addresses have the same origin only when the scheme, the host and the port all match.',`const origin = address => new URL(address).origin;
console.log(origin('https://shop.example/a') === origin('https://shop.example/b'));
console.log(origin('https://shop.example') === origin('https://api.shop.example'));`,['true\ntrue','false\nfalse','true\nfalse'],2,'The path doesn’t matter. A subdomain is a different host, so it is a different origin.'),
  q('A page may send requests to another origin, but its JavaScript can read the answer only if that server allows it with `Access-Control-Allow-Origin`.','Your request works in a terminal, but the browser reports a CORS error. Why?',['The server only answers programs that aren’t browsers','Your JavaScript has a syntax error in that line','The browser enforces the rule, and a terminal doesn’t'],2,'CORS protects the user, not the server. The fix belongs on the server: allow your page’s origin. It never replaces checking who is asking.'),
  q('Browsers can attach a site’s cookies to a request even when another site started it. That makes CSRF possible.','What helps against CSRF?',['A longer password, and a new one every month','`SameSite` cookies, and a secret value in every form','Hiding the address of the form from other sites'],1,'The other site can’t read the secret, so it can’t send it. Requests that change something should never use GET.')],
 task:{files:{'main.js':`function canRead(page, target, allowed, withCookies) {

}
`},goal:'Decide whether a page may read an answer, as the browser does for CORS.',
  todo:[['Finish `canRead(page, target, allowed, withCookies)`:',['`page` is the address of the page','`target` is the address it sends the request to','`allowed` is the server’s `Access-Control-Allow-Origin` value, or `null` if there is none','`withCookies` is `true` when the request includes cookies']],
   'If both addresses have the same origin, return `true`.','If `allowed` is `null`, return `false`.','If `allowed` is `*`, return `true`, but only when the request has no cookies.','Otherwise, return `true` only if `allowed` is exactly the page’s origin.'],
  note:'Real requests with cookies also need the header Access-Control-Allow-Credentials. We leave it out here.',
  example:`canRead('https://shop.example/a', 'https://shop.example/b', null, true); // true
canRead('https://shop.example', 'https://api.example', '*', true); // false`,
  hint:'new URL(address).origin gives you the scheme, host and port together. Check the rules in the order they are listed.',
  checks:[
   {name:'The same origin needs no permission',run:"canRead('https://shop.example/a', 'https://shop.example/b', null, true)",want:true},
   {name:'Another origin without permission',run:"canRead('https://shop.example', 'https://api.example/tea', null, false)",want:false},
   {name:'http and https are different',run:"canRead('http://shop.example', 'https://shop.example', null, false)",want:false,tip:()=>'Compare the whole origin, not only the host.'},
   {name:'Everyone is allowed',run:"canRead('https://shop.example', 'https://api.example/tea', '*', false)",want:true},
   {name:'* doesn’t work with cookies',run:"canRead('https://shop.example', 'https://api.example/tea', '*', true)",want:false},
   {name:'Exactly this page is allowed',run:"canRead('https://shop.example/cart', 'https://api.example/tea', 'https://shop.example', true)",want:true,tip:()=>'Compare allowed with the page’s origin. The page’s address has a path too.'},
   {name:'Someone else is allowed',run:"canRead('https://shop.example', 'https://api.example/tea', 'https://other.example', false)",want:false}],
  solution:`function canRead(page, target, allowed, withCookies) {
  const origin = new URL(page).origin;
  if (origin === new URL(target).origin) return true;
  if (allowed === null) return false;
  if (allowed === '*') return !withCookies;
  return allowed === origin;
}`},
 question:'How would you keep a user logged in: with a session or with a token?',answer:'For a normal website, I would use a session: a random id in a cookie that is HttpOnly, Secure and SameSite, with the data on the server. I can end it at any time. Tokens suit several services or mobile apps, because each service can check them without a shared store. They are hard to cancel, so I would let them run out quickly.'},

{title:'Your Introduction',why:'Most interviews start with “Tell me about yourself”. It is the one question you can fully prepare.',category:'Behavioral',
 words:[['elevator pitch','a very short introduction, about as long as a ride in an elevator'],['job description','the text of the job posting. It tells you which of your strengths to mention'],['behavioral question','a question about how you acted in a real situation']],
 links:[['the Tech Interview Handbook on introductions',handbook+'self-introduction/']],
 steps:[
  q('A simple order works well: now, before, next. Say what you do now, what brought you here, and what you want next.','Which opening is stronger?',['“I was born in Ohio, I have two brothers, and I have always liked computers.”','“I’m a computer science graduate who builds web apps with React and Python.”','“Everything about me is on my resume, so please ask whatever you like.”'],1,'It says who you are for this job in one sentence. Your private life can wait until someone asks.'),
  q('The interviewer decides what to ask next from what you mention. So mention things you want to talk about.','What should you leave out?',['Anything you can’t explain when they ask more','Your strongest project, because it takes too long to explain','The languages you know best, because everyone lists them'],0,'Everything you say is an invitation to ask. If you name a tool that AI set up for you, learn how it works first.'),
  q('Choose what fits the job. Read the job description, and pick the two or three points that match.','You apply for a back-end job. What do you spend most time on?',['Every job you have had, in order','Your favorite color scheme','An API and a database you built'],2,'The same person can give two different introductions, and both are true.'),
  q('Gaps are normal. Say them simply, and show what you are doing about them.','They ask why you have been out of programming for a while. What is a good answer?',['Say that it is private, and ask for the next question','Say what happened in one sentence, then what you have built and learned since','Apologize, and explain every month of it in detail'],1,'A short, honest answer closes the topic. Don’t invent anything: it usually comes out, and it ends the process.')],
 task:{story:introFields,goal:'Write an introduction you can say in one to two minutes.',
  todo:['Fill in the three parts in your own words, as you would really say them.','Use between 90 and 260 words in total. That takes about 40 seconds to two minutes to say.','Name at least one real thing, such as a project, a tool or a class.','Leave out empty words such as “passionate” or “team player”. Show it with an example instead.'],
  note:'This is saved only in this browser. We can count words, but we can’t judge how good it is, so read it aloud too.',
  look:['“I finished a computer science degree, and I build small web apps in React and Python …”'],lookTitle:'How it could start',
  hint:'Say it out loud first, then write down what you said. If you get stuck on “Next”, look at the job description and finish this sentence: I want to work here because …',
  checks:[filled(introFields,12),
   {name:'The right length',did:'Counted all the words',want:'90 to 260 words',got:v=>{const n=words(all(v));return n>=90&&n<=260?'90 to 260 words':n+' words'},tip:'People speak about 130 words a minute. Cut what doesn’t help you get this job, or add one example.'},
   {name:'No empty words',did:'Looked for words that anyone could say about themselves',want:'none found',got:v=>empty.filter(w=>all(v).toLowerCase().includes(w)).join(', ')||'none found',tip:'Replace the word with something you did that shows it.'}],
  solution:{now:'I’m a computer science graduate, and I build web apps. Right now I’m working on a site for tracking plants, with React on the front end and Python with PostgreSQL on the back end. I like the part where the data and the screens meet.',before:'At university, my favorite class was databases, where I built a small library system with two classmates. After that I worked in a shop for two years. I was the one who fixed the stock spreadsheet, and that got me back into programming.',next:'Now I want to work in a team where people review my code, because that is what I miss most on my own. Your posting mentions internal tools for stores, and I know that problem from the other side.'}},
 question:'Tell me about yourself.',answer:'Use what you wrote: now, before, next. Say it without reading, in one to two minutes, and end with why you want this job. Then stop, and let them ask.'},

{title:'Your First STAR Story',why:'Behavioral questions ask what you really did. Prepared stories keep you from going blank.',category:'Behavioral',
 words:[['STAR','Situation, Task, Action, Result: an order that keeps a story short and clear'],['trade-off','what you gave up to get something else'],['follow-up question','the next question, about a detail of your story']],
 links:[['the STAR method, from MIT',"https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/"],['behavioral interviews, in the Tech Interview Handbook',handbook+'behavioral-interview/']],
 steps:[
  q('“Tell me about a time when …” asks for one real event, not for what you usually do.','Which answer fits?',['“I always stay calm, work hard and look for the best solution.”','“If that happened, I would talk to my manager first.”','“In March, our sign-up form lost data on slow phones. I …”'],2,'It is one event, with a time and a problem. The others can’t be checked, so they say little.'),
  q('In STAR, the Situation and Task are short. The Action is the longest part, because it shows how you work.','Your story has 40 seconds of background and 10 seconds about what you did. What do you change?',['Add more background, so that they understand it better','Cut the background, and say step by step what you did','Leave out the result, and stop after the background'],1,'The listener only needs enough background to follow the problem.'),
  q('Teams do things together, but the interview is about you.','Which sentence says more about you?',['“I wrote a test that showed the bug, then fixed the date format.”','“We sat down together as a team and fixed the bug.”','“The bug was found and fixed before the next release.”'],0,'Say “I” for your own part, and “we” for what the team did. Give the others credit too.'),
  q('End with a result. A number is best, but it has to be true. Then say what you learned.','You didn’t measure anything. What do you say?',['Make up a number, such as “The errors went down by 40%.”','“The errors stopped, and we didn’t get another report. Next time I’d measure it first.”','Skip the end of the story, and wait until they ask about it'],1,'A follow-up question would show that a number is invented. An honest result with a lesson is strong.'),
  q('You don’t need a different story for every question. Four or five good ones cover most of them.','Your story is about a bug that got through to users, and how you found it. Which question could it also answer?',['“What is your favorite language?”','“Where do you see yourself in five years?”','“Tell me about a mistake you made.”'],2,'The same event can show a mistake, solving a problem or working under pressure. You only change what you stress. School work and your own projects count too.')],
 task:{story:starFields,goal:'Write one true story about a problem you solved.',
  todo:['Choose something you really did: a bug, a project, a class or a problem at any job.','Fill in the four parts. Write the way you talk.','Make `Action` the longest part, and say what you did yourself. Use “I” more than “we”.','In `Result`, give a number, or say what you learned.','Use between 120 and 330 words in total. That takes about one to two and a half minutes to say.'],
  note:'This is saved only in this browser. Leave out company secrets and other people’s names.',
  look:['Situation: “In my last year at university, three of us built a booking site …”'],lookTitle:'How it could start',
  hint:'Think of something that annoyed you until you fixed it. For the Action part, ask yourself: what did I try first, what did I find out, and what did I do then?',
  checks:[filled(starFields,8),
   {name:'Action is the longest part',did:'Counted the words in each part',want:'Action is the longest',got:v=>{const long=[...starFields].sort((a,b)=>words(v[b[0]]||'')-words(v[a[0]]||''))[0];return words(all(v))?long[1]+' is the longest':'nothing written yet'},tip:'Shorten the background, and say more about what you did.'},
   {name:'It is about what you did',did:'Compared how often Action says “I” and “we”',want:'more “I” than “we”',got:v=>{const n=w=>((v.action||'').match(new RegExp('\\b'+w+'\\b','gi'))||[]).length;return n('I')>=2&&n('I')>n('we')?'more “I” than “we”':`${n('I')} × “I”, ${n('we')} × “we”`},tip:'Start at least two sentences with “I”.'},
   {name:'The result says something concrete',did:'Looked for a number, or for what you learned',want:'a number or a lesson',got:v=>/\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|half|twice|dozen|hundred|learn\w*|next time|since then|taught)\b/i.test(v.result||'')?'a number or a lesson':'neither',tip:'What changed, and how do you know? If you never measured it, say what you would do differently.'},
   {name:'The right length',did:'Counted all the words',want:'120 to 330 words',got:v=>{const n=words(all(v));return n>=120&&n<=330?'120 to 330 words':n+' words'},tip:'Aim for about two minutes when you say it.'}],
  solution:{situation:'In my last year at university, three of us built a booking site for the music rooms. A week before the demo, some bookings showed up on the wrong day.',task:'I had written the calendar page, so it was my job to find out why, without breaking what already worked.',action:'First I tried to make it happen again, and I noticed that it only went wrong in the evening. I compared a good booking with a bad one in the database, and I saw that the bad one was a day ahead. The browser sent the local time, but the server read it as UTC. I wrote a test with a booking at 9 p.m. that failed. Then I changed the page to send the date with its time zone, and I ran the test again. I also told the other two, because their reminder emails used the same dates.',result:'The demo went well, and none of the 60 test bookings was wrong after that. I learned to store times in UTC, and to test with times late in the day.'}},
 question:'Tell me about a time you solved a difficult problem.',answer:'Use your story: a short situation and task, then what you did step by step, then the result and what you learned. Keep it under two and a half minutes, and be ready for follow-up questions about every detail.'},

{title:'Explaining Your Project',why:'Interviewers ask about one project, then keep digging. You need to know it better than they do.',category:'Behavioral',
 words:[['trade-off','what you gave up to get something else'],['scope','what a project includes, and what you left out on purpose'],['bottleneck','the part that limits how fast everything else can go'],['deep dive','a conversation that goes further and further into one project']],
 links:[['common behavioral questions, in the Tech Interview Handbook',handbook+'behavioral-interview-questions/'],['how to prepare for them',handbook+'behavioral-interview/']],
 steps:[
  q('Start with the problem and who had it. The technology comes after that.','Which first sentence is best?',['“It uses React, Express, PostgreSQL, Docker and Redis.”','“My club lost track of who had paid, so I built a page that shows it.”','“It’s a kind of full-stack platform.”'],1,'Now the listener knows why it exists, and can follow every choice you made. A list of tools says nothing about what you can do.'),
  q('Interviewers care most about decisions. A good answer names another option, and says why you didn’t take it.','They ask why you used PostgreSQL. What do you say?',['“Payments belong to members, so I wanted a relational database that refuses a payment without a member.”','“It is the best database, and all large companies use it for everything.”','“The tutorial that I followed used it, so I never thought about it.”'],0,'It connects the choice to your problem. If a tutorial really was the reason, say so, and then say what you would choose today.'),
  q('Expect questions that go deeper: how does it work, what breaks, what if there were 100 times more users?','What if you don’t know the answer?',['Change the subject to a part that you know well','Give an answer that sounds right, so nobody notices','Say so, then think out loud about how you would find out'],2,'Interviewers often go on until you don’t know. They want to see how you think there. An invented answer costs you their trust.'),
  q('Every project has weak spots. Know yours before they find them.','“What would you do differently?” Which answer is strongest?',['“Nothing. I’m happy with it, and I wouldn’t change a single line.”','“I’d add tests for the payment dates first, because the worst bug was there.”','“I’d throw it away and rewrite all of it in another language.”'],1,'It is specific, and it shows that you learned from something real.'),
  q('Be clear about your own part. That goes for teammates, tutorials and AI tools too.','AI wrote part of your project. What is the honest way to say it?',['Say nothing about it, unless they ask you directly','Say that you wrote every line, because you did type the prompts','Say what you decided, what the tool wrote, and how you checked it'],2,'Many teams use such tools. What counts is whether you understand the result. Before an interview, choose a part you can explain line by line.')],
 task:{story:projectFields,goal:'Prepare one project so well that you can answer questions about it.',
  todo:['Choose something you built or worked on: a class project, something at a job, a script, or a site of your own.','Fill in the five parts in full sentences, as you would say them.','In `A decision`, name what you chose and what you didn’t. Give the reason with a word such as “because”.','In `What was hard`, say what you did about it. Use “I”.','Use between 130 and 350 words in total. That takes about one to two and a half minutes to say.'],
  note:'This is saved only in this browser. We check a few simple things. Whether it is true and clear is up to you.',
  look:['“My club lost track of who had paid. The list was on paper, and two people changed it …”'],lookTitle:'How it could start',
  hint:'No big project? A small one is fine if you know it well. Imagine a friend asking “why?” after each sentence, and write down your answer.',
  checks:[filled(projectFields,10),
   {name:'The decision has a reason',did:'Looked in “A decision” for a word such as because, so that or instead',want:'a reason',got:v=>/\b(because|since|so that|instead|rather than|which meant|otherwise)\b/i.test(v.decision||'')?'a reason':'no reason found',tip:'Finish this sentence: I chose … instead of … because …'},
   {name:'It says what you did yourself',did:'Counted “I” in “What was hard”',want:'“I” at least twice',got:v=>count(v.hard,'I')>=2?'“I” at least twice':count(v.hard,'I')+' × “I”',tip:'Say what you tried, and what worked.'},
   {name:'The right length',did:'Counted all the words',want:'130 to 350 words',got:v=>{const n=words(all(v));return n>=130&&n<=350?'130 to 350 words':n+' words'},tip:'Leave out details that they can ask about.'}],
  solution:{problem:'My climbing club lost track of who had paid. The list was on paper, and two people changed it, so members were sometimes asked twice.',built:'I built a small web page with a list of members and their payments. The front end is React. It talks to an Express server that keeps the data in PostgreSQL. The two people who look after the money log in, and everyone else can only see their own entry.',decision:'I thought about a shared spreadsheet, because it would have been quicker. I chose a database instead, because it can refuse a payment that doesn’t belong to a member, and because I wanted each person to see only their own data.',hard:'Some payments showed up in the wrong month. I found out that the server used UTC, and that evening payments fell on the next day. I changed the page to send the date as plain text, and I wrote a test for a payment at 11 p.m.',result:'The club has used it for one season with 40 members, and nobody was asked twice. If I did it again, I would write the tests for dates first, and I would let members export their data.'}},
 question:'Tell me about a project you worked on.',answer:'Say the problem, what you built, one decision with its reason, what was hard, and how it ended. Keep it under two and a half minutes. Then practice the next questions: Why that tool? What breaks with 100 times more users? What would you change?'},

{title:'Conflict, Failure And Your Own Questions',why:'These questions feel uncomfortable, so prepare them. And you always get to ask something at the end.',category:'Behavioral',
 words:[['conflict','here, a disagreement about work. It doesn’t have to be a fight'],['ownership','taking responsibility for your part, also when it went wrong'],['culture','how people in a company really work together'],['hiring manager','the person whose team you would join']],
 links:[['common behavioral questions, in the Tech Interview Handbook',handbook+'behavioral-interview-questions/'],['questions to ask at the end',handbook+'final-questions/']],
 steps:[
  q('A conflict question asks how you deal with people who see things differently.','They ask about a conflict with a teammate. Which start is best?',['“I’ve never had a conflict, because I get along with everybody.”','“My teammate was lazy and never listened to anything I said.”','“We disagreed about how to split the work, and we both had good reasons.”'],2,'It is fair to both sides. If you say you never had one, it sounds as if you avoid them. If you blame someone, they wonder what you will say about them.'),
  q('The middle of the story is what you did to understand the other person, and how you decided.','What shows this best?',['“I asked why it mattered to them, and we tried both ways on one page.”','“I explained my idea again and again, until they finally agreed.”','“I told our teacher, who decided that I was right.”'],0,'You listened first, then used something you could both see. It doesn’t matter whose idea won.'),
  q('A failure question asks whether you notice, admit and fix your own mistakes.','Which failure is a good choice?',['“My greatest failure is that I simply work too hard.”','“I started too late on a group project, and we had to drop a feature.”','“The team failed because the tester didn’t do their job.”'],1,'It is real, it is your own, and it had a cost. The first isn’t a failure, and everyone has heard it before.'),
  q('End with what you do differently now. It has to be something you can check.','Which ending is strongest?',['“Now I show a small working version in the first week.”','“I learned that I have to be more careful in the future.”','“It worked out in the end, so it wasn’t a real failure.”'],0,'A new habit proves that you learned something. “More careful” could mean anything.'),
  q('At the end they ask: “Do you have any questions for us?” Always have some. They help you decide, too.','What is a good question for an engineer on the team?',['“What does your company do, and how long has it existed?”','“How do you decide what to work on, and who reviews the code?”','“No, thank you. Everything is clear, and I have no questions.”'],1,'It shows interest in the real work, and the answer tells you a lot. You can find the first one on their website. Ask recruiters about pay and vacation, not the engineers.')],
 task:{story:hardFields,goal:'Prepare a conflict, a failure, and your own questions.',
  todo:['Write one true story in `A disagreement`: what each of you wanted, what you did, and how it ended.','Write one in `A failure`: what went wrong, and what your part in it was.','In `What I do now`, write the habit you changed because of it.','In `My questions`, write at least three questions for the interviewer. End each one with a question mark.'],
  note:'This is saved only in this browser. Leave out other people’s names.',
  look:['A disagreement: “Two of us wanted to start with the design, and I wanted to start with the data …”'],lookTitle:'How it could start',
  hint:'Any job, class or team works, not only programming. For your questions, think about what would make you happy or unhappy in the job.',
  checks:[{name:'Every story is long enough',did:'Counted the words in each part',want:'30 or more in both stories, 10 or more in “What I do now”',got:v=>{const low=[['conflict','A disagreement',30],['failure','A failure',30],['now','What I do now',10]].filter(([k,,n])=>words(v[k]||'')<n).map(([k,label])=>label+' has '+words(v[k]||''));return low.length?low.join(', '):'30 or more in both stories, 10 or more in “What I do now”'},tip:'Say what happened, then what you did.'},
   {name:'The failure is your own',did:'Counted “I” in “A failure”',want:'“I” at least twice',got:v=>count(v.failure,'I')>=2?'“I” at least twice':count(v.failure,'I')+' × “I”',tip:'What was your part in it?'},
   {name:'Three questions',did:'Counted the question marks in “My questions”',want:'3 or more',got:v=>{const n=((v.questions||'').match(/\?/g)||[]).length;return n>=3?'3 or more':String(n)},tip:'If two get answered during the interview, you still have one left.'},
   {name:'Not too long',did:'Counted the words in both stories and “What I do now”',want:'at most 350 words',got:v=>{const n=words([v.conflict,v.failure,v.now].join(' '));return n<=350?'at most 350 words':n+' words'},tip:'Each story should take one to two minutes to say.'}],
  solution:{conflict:'In a group project, a classmate wanted to start with the design, and I wanted to start with the data. We went back and forth for two days. Then I asked what worried them, and they said that we had shown an ugly page the last time. So we agreed on one finished page first, with the real data behind it. It took a day, and it answered both of our worries.',failure:'In the same class I said that I would write the search page, and I didn’t say that I was stuck. I told the others three days before the deadline. We had to leave the search out, and we lost points for it. It was my fault, because they would have helped me if I had asked.',now:'If I’m stuck for more than half a day, I tell the team what I tried and what I need.',questions:'How do you decide what to work on each week? What would I work on in my first three months? What is the most frustrating part of working here?'}},
 question:'Tell me about a time you failed.',answer:'Use your failure story, and say your own part in it plainly. End with the habit you changed. For a conflict, be fair to both sides and say how you decided. At the end of the interview, ask two or three of your own questions.'},
...databaseLessons,...systemLessons,...basicsLessons,...interviewLessons,...apiLessons,...objectLessons,...securityLessons,...teamLessons,...designLessons,...aiLessons
];
/** Every written lesson, in the order of the plan. */
export const topicLessons=topicPlan.flatMap(p=>p[1]).map(title=>written.find(l=>l.title===title)).filter(Boolean);
