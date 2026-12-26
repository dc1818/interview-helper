// The interview itself, APIs, object-oriented design and security, for the interview topics. Written for this site.
import {q,py,code,lesson,write,has} from './lesson-parts.js';
const handbook='https://www.techinterviewhandbook.org/',guru='https://refactoring.guru/design-patterns/',owasp='https://cheatsheetseries.owasp.org/cheatsheets/',mdn='https://developer.mozilla.org/en-US/docs/';
export const interviewLessons=[
lesson('The Steps Of An Interview','Behavioral','Know what comes when, so nothing surprises you. The details differ between companies, so ask.',
 [['recruiter','the person who guides you through the process. They want it to go well'],['online assessment','a coding test in the browser, often with a time limit'],['phone screen','a first interview with an engineer, by phone or video'],['loop, or onsite','several interviews close together, often on one day'],['debrief','the interviewers compare notes and decide']],
 [['how the interviews usually go, in the Tech Interview Handbook',handbook+'software-engineering-interview-guide/'],['interview tips from Microsoft','https://careers.microsoft.com/v2/global/en/hiring-tips/interview-tips.html']],[
 q('A common order is: application, a talk with the recruiter, an online test or a phone screen, then a loop of several interviews. Not every company has every step.','The recruiter calls. What should you ask?',['Nothing, because questions make you look unprepared','What each round is about, how long it takes, and which language you may use','What the exact questions are, so that you can prepare the answers'],1,'They usually tell you, because they want you to do well. Also ask whether AI tools are allowed.'),
 q('An online test is often checked by a program. Hidden tests try edge cases that the example doesn’t show.','You have two problems and 70 minutes. What do you do first?',['Read both, and start with the easier one','Work on the first until it is perfect','Copy a solution from the internet'],0,'A finished solution is worth more than two halves. Copying is noticed more often than people think, and it ends the process.'),
 q('In the loop, each interviewer usually looks at something else: coding, design, or how you work with people. They write notes right afterwards.','One interview went badly. What now?',['Tell the next person about it','Give up','Start the next one fresh'],2,'They decide on all of the notes together, and you often judge yourself too strictly.'),
 q('After a rejection, you can usually apply again. Many companies ask you to wait some months.','What helps most right after an interview?',['Write down the questions while you remember them','Forget it as fast as possible, and rest','Write to every interviewer daily until they answer'],0,'Then practice exactly what was hard. Don’t publish the questions, because many companies ask you to keep them private.')],
 write('Prepare your first talk with a recruiter.',[['company','The company','Which company and job? What do they make, and what do you like about it?',20],['fit','Why you fit','Which two things from the job ad can you already do, and how can they tell?',20],['questions','My questions','What do you want to know about the process? Write at least three.',12]],
  ['Choose a real job ad you might apply for.','In `The company`, say what they do and why it interests you. Use something specific, not only that they are large.','In `Why you fit`, take two things from the ad, and give an example for each.','In `My questions`, ask about the rounds, the language and the rules for AI tools. End each one with a question mark.'],
  'My questions: “How many rounds are there, and what is each one about? …”','Look for the words that appear several times in the ad. They matter most.',
  {company:'I’m applying as a junior software engineer at a large retailer. Their team builds the page where customers track a delivery. I like that millions of people use it on a bad phone connection, so speed really matters.',fit:'The ad asks for React and SQL. I built a page in React that shows payments for a club, with tests. I also designed its database and wrote the queries for the monthly report.',questions:'How many rounds are there, and what is each one about? Can I use Python for the coding round? Are AI tools allowed, and if so, which ones?'},
  [{name:'Three questions',did:'Counted the question marks in “My questions”',want:'3 or more',got:v=>{const n=((v.questions||'').match(/\?/g)||[]).length;return n>=3?'3 or more':String(n)},tip:'What would you like to know the evening before the interview?'}]),
 'What will you ask the recruiter before the interviews?','How many rounds there are and what each one is about. How long they take, whether I share a screen or write in a shared editor, and which languages I can use. Whether AI tools are allowed. And when I can expect an answer.'),

lesson('Solving A Problem Aloud','Behavioral','Interviewers can’t see your thoughts. The same solution gets a better result when they can follow you.',
 [['clarify','ask until the task is clear'],['brute force','the simple solution that tries everything'],['edge case','an unusual input, such as an empty list'],['dry run','going through your code by hand with an example']],
 [['good habits in a coding interview, in the Tech Interview Handbook',handbook+'coding-interview-techniques/'],['interview tips from Microsoft','https://careers.microsoft.com/v2/global/en/hiring-tips/interview-tips.html']],[
 q('Use the same steps every time: understand, example, plan, code, test. Then you know what to do even when you are nervous.','You hear the task. What comes first?',['Start typing at once, because the time is short','Repeat it in your own words, and ask about the input','Name the algorithm that you want to use'],1,'Can the list be empty? Are there negative numbers? How large can it be? The size often tells you which cost is acceptable.'),
 q('Say a simple solution first, with its cost. Then improve it.','The first idea takes O(n²). What do you say?',['Nothing, because it is embarrassing to have only a slow solution','“This is O(n²). I don’t think that it can be done any better than that.”','“Comparing all pairs works, in O(n²). A dictionary might bring it to O(n). Shall I try that?”'],2,'Now you have something that works, and they can agree or give you a hint before you write code.'),
 q('Silence is hard for the other person. But you don’t have to talk all the time.','You need to think. What is good?',['“Let me think for a minute about how to avoid the second loop.”','Say nothing for five minutes, so that you can concentrate','Talk about something else, so that it doesn’t get quiet'],0,'They know where you are, and can help. Also say it when you notice a mistake.'),
 q('A hint is an offer, not a punishment. They want to see how you use it.','They say: “What if the list were sorted?”',['“But it isn’t sorted. The task says nothing about that, so I can’t rely on it.”','“Then I could use two pointers. Sorting costs O(n log n), so the total would be better than now.”','“Thank you, but I’d rather finish my own plan first and look at that later.”'],1,'Say what the hint changes, then decide aloud.'),
 q('When the code is written, don’t say “done”. Go through it with a small example, line by line, then with an edge case.','Why before they ask?',['It fills the time that is left at the end','It isn’t necessary if you are sure that it is right','You find your own mistakes, and show that you test'],2,'At the end, say the time and the space it takes.')],
 write('Write down what you would say while solving a problem.',[['clarify','Questions','What do you ask before you start? Write at least two questions.',10],['example','An example','Which small input do you use, and what comes out?',8],['plan','The plan','What is the simple way, what is the better one, and what does each cost?',30],['test','The tests','Which cases do you go through at the end?',10]],
  ['The task: “Here is a list of numbers and a target. Say whether two different numbers in the list add up to the target.”','Write what you would say aloud in each step, not the code.','In `Questions`, ask about the input. Use question marks.','In `The plan`, name the cost of both ways, such as O(n).','In `The tests`, include an unusual case.'],
  'Questions: “Can the same number appear twice? …”','You know this problem as Two Sum. What did you have to think about there?',
  {clarify:'Can the list be empty? Can the same number appear twice, and may I use both? How long can the list be?',example:'With 3, 5, 9 and the target 8, the answer is yes, because 3 plus 5 is 8.',plan:'The simple way is to try every pair. That takes O(n²) time. It is better to go through the list once and remember what I have seen in a set. For each number I ask whether target minus number is already there. That takes O(n) time and O(n) space.',test:'First my example. Then an empty list, a list with one number, and 4, 4 with the target 8. Then 4 alone, which must not count twice.'},
  [has('Both costs','plan','The plan',/O\([^)]*\)[\s\S]*O\([^)]*\)/,'two costs such as O(n)','Say the cost of the simple way and of the better one.'),{name:'Two questions',did:'Counted the question marks in “Questions”',want:'2 or more',got:v=>{const n=((v.clarify||'').match(/\?/g)||[]).length;return n>=2?'2 or more':String(n)},tip:'What could the input look like?'}]),
 'How do you go about a coding problem in an interview?','I repeat the task and ask about the input and its size. I go through a small example. I say the simple solution and its cost, then look for a better one, and agree on the plan before I write code. While writing, I say what each part does. At the end, I test with my example and an edge case, and name the time and space.'),

lesson('The Offer And Your Salary','Behavioral','Most people are nervous about this talk. A few prepared sentences help.',
 [['base salary','the fixed amount you get each year'],['bonus','an extra amount, often only if goals are reached'],['equity','shares in the company, which you often get bit by bit over several years'],['competing offer','an offer from another company'],['range','the lowest and the highest amount for a job']],
 [['negotiating, in the Tech Interview Handbook',handbook+'negotiation/'],['pay in the US by job, from the Bureau of Labor Statistics','https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm']],[
 q('Early on, they often ask what you want to earn. You can ask for their range first. In some US states, the ad has to show it.','What is a good answer?',['“I’d take whatever you usually pay. I’m sure that will be fair, so I don’t mind.”','“I’d like to learn more about the job first. What range do you have in mind?”','“I need at least 80,000, because my rent went up again this year.”'],1,'If you have to name an amount, use a range that you have looked up for this job and place.'),
 q('An offer has several parts: base salary, bonus, equity, vacation, insurance, start date.','Offer A pays 5,000 more a year. What else do you compare?',['Nothing, because the higher salary is always the better offer','Only which of the companies is better known','The other parts, and what you would learn there'],2,'Write both offers next to each other. Equity in a young company can also turn out to be worth nothing.'),
 q('You don’t have to answer on the phone. Say thank you, and ask for the offer in writing.','What do you say?',['“Thank you, I’m really happy. When do you need my answer?”','“Yes! I’ll take it, you don’t need to send me anything.”','“That’s less than I wanted. Is that really all you can do?”'],0,'You stay friendly, and have time to think.'),
 q('Asking for more once, politely and with a reason, is normal. The reason is about your value or the market, not about your rent.','Which reason is good?',['“My apartment is expensive, and I would like to buy a car next year as well.”','“Others at this level in this city are offered more, and I bring experience with your tools.”','“I read that you always have to ask for more, so I’m asking for more.”'],1,'Be honest. Never invent an offer from another company. They may still say no, and that is fine, too.')],
 write('Prepare your sentences for the offer.',[['range','If they ask early','What do you say when they ask what you want to earn?',12],['thanks','When the offer comes','What do you say on the phone?',12],['more','Asking for more','What do you say, and what is your reason?',20]],
  ['Write each answer as you would say it, in full sentences.','In `If they ask early`, ask for their range, or name one that you have looked up.','In `When the offer comes`, say thank you and ask for time.','In `Asking for more`, give a reason that has to do with your work or the market. Use a word such as “because”.'],
  'When the offer comes: “Thank you, that’s great news …”','Read them aloud. If a sentence is embarrassing to say, make it shorter.',
  {range:'I’d like to understand the job better first. Could you tell me the range you have in mind for this position?',thanks:'Thank you, that’s great news, and I’m really happy about it. Could you send me the details in writing? I’d like to answer by Friday.',more:'I’d love to join the team. I was hoping for a base salary a little higher, because similar jobs in this city pay more, and because I already know React and SQL from my own project. Is there some room?'},
  [has('A reason','more','Asking for more',/\b(because|since|as I|given that|based on)\b/i,'a word such as because','Why are you worth it, or what do others pay?')]),
 'What do you want to earn?','I’d like to know more about the job first. What range do you have in mind? If they insist, I name a range that I have looked up for this job and this city, and say that the whole offer matters to me.')
];
export const apiLessons=[
lesson('Designing A REST API','System','“Design an API for …” is a common question for web jobs. It has clear rules you can learn.',
 [['resource','a thing your API is about, such as an order. It has its own address'],['method','what you want to do: `GET`, `POST`, `PUT`, `PATCH` or `DELETE`'],['idempotent','doing it twice has the same effect as once'],['status code','a number that says how it went, such as 404'],['pagination','giving a long list in parts']],
 [['designing a web API, from Microsoft','https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design'],['status codes, on MDN',mdn+'Web/HTTP/Reference/Status']],[
 q('Addresses name things, and the method says what to do with them. So the address needs no verb.','Which one fits a REST API best?',['`POST /createOrder`','`GET /orders/new?create=true`','`POST /orders`'],2,'`GET` must never change anything, because browsers and caches may repeat it.'),
 q('`GET`, `PUT` and `DELETE` are idempotent: you can safely repeat them. `POST` isn’t.','The connection breaks after `POST /payments`. Is it safe to send it again?',['Not without protection. It could be charged twice','Yes, because `POST` never changes anything','Yes, because servers notice repeated requests'],0,'A common solution: the client sends its own unique key with the payment. The server remembers it and doesn’t charge twice.'),
 q('Status codes come in groups: 2xx worked, 4xx is the client’s mistake, 5xx is the server’s.','Someone is logged in, but isn’t allowed to see this order. Which code?',['401','403','500'],1,'401 means “I don’t know who you are”, and 403 means “I know, but you may not”. Some APIs answer 404, so that nobody learns that the order exists.'),
 q('A list can become very long. Give it in parts, and let the client say where to go on.','New orders arrive all the time. Why is “everything after order 812” better than “page 5”?',['It needs fewer characters in the address of the request','Pages shift when new ones arrive, so some would be shown twice','REST doesn’t allow page numbers, only ids in an address'],1,'It is also faster, because the database can jump there with an index.'),
 q('GraphQL lets the client ask for exactly the fields it needs, in one request. gRPC sends small binary messages, mostly between a company’s own services.','When is a plain REST API a good choice?',['For a public API that many different programs use','Never, because GraphQL can do everything better','Only for small projects with a single user'],0,'Everyone can use it with simple tools, and HTTP caches work. Name the reason, not the fashion.')],
 code('Choose the right status code for each request.',['Finish `status(method, exists, valid, logged_in)`. It answers a request for one order.','Not logged in: `401`, whatever else is wrong.','`GET`: `200` if the order exists, otherwise `404`.','`DELETE`: `204` if it exists, otherwise `404`.','`POST` creates a new order: `201` if the data is valid, otherwise `400`.','Any other method: `405`.'],
`status('GET', True, True, True)  # 200
status('POST', False, False, True)  # 400`,
`def status(method, exists, valid, logged_in):
    pass`,'Begin with the check that comes before all others.',
 [['Found',['GET',true,true,true],200],['Bad data',['POST',false,false,true],400],['Created',['POST',false,true,true],201],['Deleted',['DELETE',true,true,true],204],['Not there',['DELETE',false,true,true],404],['Nobody logged in',['POST',false,false,false],401],['Another method',['PATCH',true,true,true],405]],
`def status(method, exists, valid, logged_in):
    if not logged_in:
        return 401
    if method == 'POST':
        return 201 if valid else 400
    if method == 'GET':
        return 200 if exists else 404
    if method == 'DELETE':
        return 204 if exists else 404
    return 405`),
 'What makes a good REST API?','Addresses that name things, such as /orders/12, and methods that say what to do. GET changes nothing, and PUT and DELETE can be repeated safely. Clear status codes and error messages. Long lists in parts. Input is checked, and every request checks who may do it. Changes don’t break old clients, for example through versions. For payments, I add a key so that a repeated POST doesn’t count twice.'),

lesson('Live Updates','System','Chats, scores and notifications: how does the browser find out that something is new?',
 [['polling','asking again and again'],['long polling','the server only answers when there is something new, or after a while'],['server-sent events','one open connection on which the server sends news to the browser'],['WebSocket','one open connection on which both sides can send at any time'],['webhook','another server calls an address of yours when something happens']],
 [['WebSockets, on MDN',mdn+'Web/API/WebSockets_API'],['server-sent events, on MDN',mdn+'Web/API/Server-sent_events']],[
 q('HTTP works by question and answer. The simplest way to get news is polling: the browser asks every few seconds.','A thousand users each ask every 5 seconds. How many requests is that per second?',['200','5,000','1,000'],0,'Most of them get the answer “nothing new”. It is still fine when news are rare and may be a bit late.'),
 q('With server-sent events, the browser opens one connection, and the server sends news through it. The browser connects again by itself if it breaks.','What are they good for?',['A fast game in which both players send moves','Sending large files from the browser to the server','A live score that only comes from the server'],2,'News go in one direction. Clicks and forms still use normal requests.'),
 q('A WebSocket stays open, and both sides can send at any time.','What fits a chat in which you see “is typing”?',['A page that reloads','WebSockets','One email per message'],1,'There are many small messages in both directions. The price: the server has to keep every connection open, and you have to handle breaks yourself.'),
 q('Between servers, a webhook is often the simplest: the payment service calls your address when a payment arrives.','Anyone could call this address. What do you check?',['The signature that the service sends along','The time of day at which it arrives','Whether the address was called before'],0,'Webhooks can also arrive twice or late. So remember their ids.')],
 code('Calculate how late the news arrive with polling.',['Finish `delays(news, every)`.','The browser asks at 0, `every`, 2 × `every`, and so on. Times are whole seconds.','`news` are the times at which something new appears.','It is seen at the first question that isn’t before it. News at the very moment of a question are seen at once.','Return the delay for each one, in the same order.'],
`delays([1, 5, 12], 5)  # [4, 0, 3]
delays([7], 60)  # [53]`,
`def delays(news, every):
    pass`,'How far is each time past the last question? The remainder % tells you. What if it is 0?',
 [['Every five seconds',[[1,5,12],5],[4,0,3]],['Once a minute',[[7],60],[53]],['Right at the start',[[0],10],[0]],['Every second',[[3,4],1],[0,0]]],
`def delays(news, every):
    return [-time % every for time in news]`),
 'How would you show new messages without reloading the page?','It depends on how often they come and who sends. If they are rare, polling every few seconds is simple and good enough. If only the server sends, I use server-sent events. For a chat, where both sides send often, I use WebSockets. Then I have to connect again after a break, and fetch what was missed.')
];
export const objectLessons=[
lesson('Classes And Interfaces','Software','“What are the four pillars of object-oriented programming?” is asked surprisingly often. Know them with examples.',
 [['encapsulation','an object keeps its data to itself and changes it only through its methods'],['abstraction','showing what something does, not how'],['inheritance','a class takes over the methods of another'],['polymorphism','the same call does the right thing for different objects'],['interface','a list of methods that a class promises to have']],
 [['classes, in the Python tutorial','https://docs.python.org/3/tutorial/classes.html'],['abstract classes in Python','https://docs.python.org/3/library/abc.html']],[
 q('A class describes objects: their data and what they can do. Encapsulation means that others use the methods, and leave the data alone.','Why is `account.withdraw(50)` better than `account.balance -= 50`?',['The method runs faster than a subtraction','The method can check whether there is enough money','Python doesn’t let you change `balance` from outside'],1,'The rule is in one place, and nobody can forget it.'),
 py('Polymorphism: the same call works with different objects, and each does it in its own way.',
`class Card:
    def fee(self, amount):
        return amount * 2 // 100

class Cash:
    def fee(self, amount):
        return 0

print([way.fee(500) for way in [Card(), Cash()]])`,['[10, 0]','[500, 500]','[0, 10]'],0,'The loop doesn’t know which kind it has. A new way of paying needs no change here.'),
 py('An abstract class in Python can demand methods. Without them, you can’t create an object.',
`from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def pay(self, amount): ...

class Broken(Payment):
    pass

try:
    Broken()
    print('created')
except TypeError:
    print('not allowed')`,['created','Nothing is printed','not allowed'],2,'You notice the missing method early, not only when a customer pays. Java and TypeScript have `interface` for this.'),
 q('Abstraction means that you can use something without knowing its inside.','What is a good sign that it worked?',['You can replace the database, and the rest of the program doesn’t change','The class has many methods, so that nobody ever needs another one','Every value is public, so that the others can see how it works'],0,'The others only knew the promise: “saves an order”.')],
 code('Write a class that protects its own data.',['`run(steps)` is finished. It creates an account and calls your methods.','Write the class `Account`. A new account has a `balance` of 0.','`deposit(amount)` adds the amount and returns `True`. If the amount isn’t above 0, it changes nothing and returns `False`.','`withdraw(amount)` takes the amount away and returns `True`. If there isn’t enough money, or the amount isn’t above 0, it changes nothing and returns `False`.'],
`run([['deposit', 50], ['withdraw', 20]])  # [True, True, 30]
run([['withdraw', 1]])  # [False, 0]`,
`def run(steps):
    account = Account()
    results = [getattr(account, name)(amount) for name, amount in steps]
    return results + [account.balance]

class Account:
    pass`,'__init__(self) sets self.balance. Each method checks first and changes second.',
 [['In and out',[[['deposit',50],['withdraw',20]]],[true,true,30]],['Nothing there',[[['withdraw',1]]],[false,0]],['A negative deposit',[[['deposit',-5]]],[false,0]],['All of it',[[['deposit',10],['withdraw',10],['withdraw',1]]],[true,true,false,0]],['A negative withdrawal',[[['deposit',10],['withdraw',-10]]],[true,false,10]]],
`def run(steps):
    account = Account()
    results = [getattr(account, name)(amount) for name, amount in steps]
    return results + [account.balance]

class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, amount):
        if amount <= 0:
            return False
        self.balance += amount
        return True

    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            return False
        self.balance -= amount
        return True`),
 'What are the four pillars of object-oriented programming?','Encapsulation: an object protects its data, so an account checks a withdrawal itself. Abstraction: you use it without knowing its inside. Inheritance: a class takes over the methods of another. Polymorphism: the same call, such as pay, does the right thing for a card and for cash. Interfaces are what makes the last one useful, because the rest of the program only depends on the promise.'),

lesson('Composition Or Inheritance','Software','“Prefer composition over inheritance” is well-known advice. Interviewers want to hear why.',
 [['subclass','a class that inherits from another'],['composition','an object contains other objects and lets them do the work'],['is-a','a car is a vehicle: inheritance may fit'],['has-a','a car has an engine: composition fits'],['override','a subclass replaces a method it inherited']],
 [['inheritance, in the Python tutorial','https://docs.python.org/3/tutorial/classes.html#inheritance'],['the Strategy pattern, a good example of composition',guru+'strategy']],[
 q('Inheritance fits when something really is a special kind of something else, in every situation.','`Square` inherits from `Rectangle`, which has `set_width` and `set_height`. What is the problem?',['None, because every square is a rectangle, so it always works','If you set the width of a square, the height has to change, and nobody expects that','A square needs more memory than a rectangle, because it has both methods'],1,'Code that works with every rectangle breaks with this one. So it isn’t a good subclass, although it is true in geometry.'),
 q('A subclass depends on the inside of its parent. If the parent changes, the subclass may break.','What is this called?',['The fragile base class problem','The dependency inversion rule','The single responsibility rule'],0,'The deeper the family tree, the harder it is to see what a method really does.'),
 q('With composition, you put an object together from parts. Each part does one thing, and you can exchange it.','A game has birds that fly, swim, or both, or neither. What gets out of hand?',['One `Bird` class with a list of abilities','A few small ability classes','A subclass for every combination'],2,'With four abilities, that would be 16 classes. With composition, there are four abilities.'),
 py('The parts can even be chosen while the program runs.',
`class Printer:
    def __init__(self, style):
        self.style = style

    def show(self, text):
        return self.style(text)

loud = Printer(str.upper)
print(loud.show('hi'))
loud.style = str.title
print(loud.show('hi'))`,['HI\nHi','HI\nHI','hi\nHi'],0,'With inheritance, you would need a new object of another class.')],
 code('Put a notifier together from parts.',['`run(…)` is finished. It builds the parts and calls yours.','Write the class `Notifier`. It gets a list of senders and keeps it.','Its method `send(name, text)` calls `send(name, text)` on every sender, in order.','It returns a list of their answers.','Don’t inherit from anything.'],
`run(['Email'], 'Aki', 'Hi')  # ['Email to Aki: Hi']
run([], 'Aki', 'Hi')  # []`,
`def run(kinds, name, text):
    return Notifier([Sender(kind) for kind in kinds]).send(name, text)

class Sender:
    def __init__(self, kind):
        self.kind = kind

    def send(self, name, text):
        return f'{self.kind} to {name}: {text}'

class Notifier:
    pass`,'Save the list in __init__. A list comprehension can call each one.',
 [['One',[['Email'],'Aki','Hi'],['Email to Aki: Hi']],['None',[[],'Aki','Hi'],[]],['Two, in order',[['Text','Email'],'Mia','Late'],['Text to Mia: Late','Email to Mia: Late']]],
`def run(kinds, name, text):
    return Notifier([Sender(kind) for kind in kinds]).send(name, text)

class Sender:
    def __init__(self, kind):
        self.kind = kind

    def send(self, name, text):
        return f'{self.kind} to {name}: {text}'

class Notifier:
    def __init__(self, senders):
        self.senders = senders

    def send(self, name, text):
        return [sender.send(name, text) for sender in self.senders]`),
 'Why do people prefer composition over inheritance?','A subclass is tied closely to its parent, and a change there can break it. If there are several things that can vary, you need a class for every combination. With composition, an object is put together from small parts, which can be exchanged and tested alone. I use inheritance when something really is a special kind of something else and can replace it everywhere.'),

lesson('The SOLID Principles','Software','Five rules for code that is easy to change. Learn one example for each, not only the names.',
 [['single responsibility','a class has one reason to change'],['open/closed','you can add behavior without changing code that works'],['Liskov substitution','a subclass works wherever its parent does'],['interface segregation','several small interfaces are better than one that is too large'],['dependency inversion','depend on a promise, not on one certain class']],
 [['design principles, from Microsoft','https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles'],['patterns that use them',guru+'catalog']],[
 q('S: a class should have one job.','`Report` calculates the numbers, draws the PDF and sends the email. What is wrong?',['Nothing, as it is all about reports','It has three reasons to change','It has too few methods for a class'],1,'A new email service shouldn’t put the calculation at risk. Three classes would be easier to test, too.'),
 q('O: open for additions, closed for changes.','Every new kind of discount needs another `elif` in the same long function. What is better?',['A longer function with clear comments','A second function with the other half','An object for each kind, with the same method'],2,'A new kind is a new class. The code that already works stays as it is.'),
 q('L: whoever expects the parent must be able to use the subclass without surprises.','`Penguin` inherits `fly()` from `Bird`, and throws an error. Which rule does it break?',['Liskov substitution','Single responsibility','None'],0,'Code that lets all birds fly now crashes. Not every bird can fly, so `fly` doesn’t belong in `Bird`.'),
 q('I: nobody should have to promise methods that they don’t need.','A simple printer has to implement `scan()` and `fax()`, because the interface wants it. What do you do?',['Implement both, and leave them empty','Split the interface: printing, scanning, faxing','Let both methods throw an error'],1,'Empty methods are a trap, because someone will call them.'),
 q('D: important code should depend on a promise, and get the real thing from outside. That is called dependency injection.','`OrderService` creates `new PostgresDatabase()` inside. What becomes difficult?',['Testing it without a real database','Reading the orders from the database','Creating a second `OrderService`'],0,'If the database comes in through the constructor, a test can pass in a simple replacement.')],
 code('Make a price list that grows without changing old code.',['`run(…)` and `total` are finished. Don’t change them.','`total` calls `price()` on every ticket.','Write three classes. Each gets a base price in `__init__` and has a method `price()`.','`Adult`: the base price. `Child`: half of it, rounded down with `//`. `Senior`: the base price minus 3, but never below 0.'],
`run([['Adult', 10], ['Child', 10]])  # 15
run([['Senior', 2]])  # 0`,
`def run(tickets):
    return total([globals()[kind](base) for kind, base in tickets])

def total(tickets):
    return sum(ticket.price() for ticket in tickets)

class Adult:
    pass`,'All three have the same two methods. Child and Senior could also inherit __init__ from Adult.',
 [['Two kinds',[[['Adult',10],['Child',10]]],15],['Never below zero',[[['Senior',2]]],0],['Rounded down',[[['Child',5]]],2],['All three',[[['Adult',8],['Senior',8],['Child',9]]],17],['No tickets',[[]],0]],
`def run(tickets):
    return total([globals()[kind](base) for kind, base in tickets])

def total(tickets):
    return sum(ticket.price() for ticket in tickets)

class Adult:
    def __init__(self, base):
        self.base = base

    def price(self):
        return self.base

class Child(Adult):
    def price(self):
        return self.base // 2

class Senior(Adult):
    def price(self):
        return max(0, self.base - 3)`),
 'What does SOLID stand for?','Single responsibility: one reason to change. Open/closed: add behavior without changing code that works. Liskov substitution: a subclass can replace its parent. Interface segregation: small interfaces. Dependency inversion: depend on a promise and pass the real thing in, which makes testing easy. I use them as questions, not as laws. For a tiny program, five extra classes make it worse.'),

lesson('Patterns For Creating And Wrapping','Software','Design patterns are names for solutions that come up again and again. These are the ones you meet first.',
 [['factory','a function or class that decides which object to create'],['builder','puts a complicated object together step by step'],['singleton','makes sure there is only one object of a class'],['adapter','makes something with the wrong interface fit'],['decorator','puts an extra ability around an object that keeps the same methods'],['facade','one simple door to a complicated system']],
 [['all patterns, with pictures',guru+'catalog'],['the Adapter pattern',guru+'adapter']],[
 q('A factory hides which class you get. The rest of the program only knows the interface.','What is it good for?',['Creating objects faster, because the class doesn’t have to be looked up','Deciding in one place, for example by a setting, which payment service to use','Making sure that there is never more than one object of each class'],1,'If a service is added, you change the factory, and nothing else.'),
 q('A singleton is one object for the whole program. It is easy to use, and just as easy to regret.','Why do many people avoid it?',['It uses more memory than several objects of the class would','It only works in Java, and not in Python or JavaScript','It is a hidden global value, which makes tests depend on each other'],2,'Often it is enough to create one object at the start and pass it on.'),
 q('An adapter translates. The new library wants cents, your program has dollars. The adapter stands in between.','Where does the translation belong?',['In one adapter class','In every place that uses the library','In the library'],0,'If you change the library later, only the adapter changes.'),
 py('A decorator wraps something and has the same methods, so you can put several around each other. Python’s `@` does this with functions.',
`def loud(f):
    def inner(text):
        return f(text).upper()
    return inner

@loud
def greet(name):
    return 'hi ' + name

print(greet('Mia'))`,['hi Mia','HI MIA','HI Mia'],1,'`greet` is now the wrapped function. Logging, caching and access checks are often added like this.')],
 code('Write an adapter for an old payment service.',['`run(…)` and `OldService` are finished. Don’t change them.','The program calls `pay(dollars)` and expects `True` or `False`.','The old service has only `charge(cents)`, and answers with `\'OK\'` or an error text.','Write the class `Adapter`. It gets the old service, and offers `pay(dollars)`.','`dollars` can be a number such as 19.99. Round to whole cents with `round`.'],
`run(19.99)  # [True, 1999]
run(0)  # [False, 0]`,
`def run(dollars):
    old = OldService()
    return [Adapter(old).pay(dollars), old.last]

class OldService:
    last = None

    def charge(self, cents):
        self.last = cents
        return 'OK' if type(cents) is int and cents > 0 else 'E17'

class Adapter:
    pass`,'19.99 * 100 is 1998.9999999999998. That is why you need round.',
 [['A normal amount',[19.99],[true,1999]],['Nothing',[0],[false,0]],['Whole dollars',[5],[true,500]],['Not cut off',[0.29],[true,29]]],
`def run(dollars):
    old = OldService()
    return [Adapter(old).pay(dollars), old.last]

class OldService:
    last = None

    def charge(self, cents):
        self.last = cents
        return 'OK' if type(cents) is int and cents > 0 else 'E17'

class Adapter:
    def __init__(self, service):
        self.service = service

    def pay(self, dollars):
        return self.service.charge(round(dollars * 100)) == 'OK'`),
 'Which design patterns have you used?','I name one with a real example. An adapter: my program worked with dollars, the payment service wanted cents and answered with codes, so one class translated between them. I also know the factory, which decides in one place what to create, and the decorator, which adds something like logging around a function. I use a pattern when it solves a problem I have, not for its own sake.'),

lesson('Patterns For Changing Behavior','Software','Three patterns that help when an object should behave differently from one case to the next.',
 [['strategy','a way of doing something that you can exchange'],['observer','others sign up and are told when something happens'],['state','the object behaves differently depending on the state it is in'],['publish and subscribe','like observer, but sender and receiver don’t know each other']],
 [['the Strategy pattern',guru+'strategy'],['the Observer pattern',guru+'observer'],['the State pattern',guru+'state']],[
 py('Strategy: pass in the part that can change. In Python and JavaScript, a function is often enough.',
`def total(prices, discount):
    return sum(discount(p) for p in prices)

def none(p):
    return p

def half(p):
    return p // 2

print(total([10, 20], none), total([10, 20], half))`,['30 15','30 30','15 30'],0,'`total` never changes, however many kinds of discount there are. `sorted(key=…)` works in the same way.'),
 q('Observer: an object keeps a list of those who want to know, and calls each of them when something happens.','Where do you meet this in the browser?',['`button { color: green }` in CSS','`button.addEventListener(\'click\', …)`','`const size = button.width`'],1,'The button doesn’t know what your code does. It only tells everyone who signed up.'),
 q('Someone who signs up should be able to sign off again.','What happens if a page never does that?',['The button disappears together with the listener','The browser signs off all of them after a minute','Old listeners stay in memory, and are still called'],2,'A classic memory leak. In React, that is what the function you return from `useEffect` is for.'),
 q('State: an order is new, paid or sent, and each state allows different steps.','What replaces the long `if` in every method?',['One object or table entry for each state, which says what is allowed','A larger `if` that all of the methods copy from each other','One true/false value for each thing that could have happened'],0,'You see all rules in one place. You will use this for the vending machine.')],
 code('Write a small news service with the observer pattern.',['`run(steps)` is finished. It calls your methods.','Write the class `News`.','`join(name)` adds a reader. If the reader is already there, nothing changes.','`leave(name)` removes one. If the reader isn’t there, nothing happens.','`publish(text)` returns a list with `name + \': \' + text` for each reader, in the order in which they joined.'],
`run([['join', 'Aki'], ['publish', 'Hi']])  # [['Aki: Hi']]
run([['publish', 'Hi']])  # [[]]`,
`def run(steps):
    news = News()
    answers = [getattr(news, name)(value) for name, value in steps]
    return [a for a in answers if a is not None]

class News:
    pass`,'A list keeps the order. Check with in before you add or remove.',
 [['One reader',[[['join','Aki'],['publish','Hi']]],[['Aki: Hi']]],['Nobody',[[['publish','Hi']]],[[]]],['Joined twice',[[['join','Aki'],['join','Aki'],['publish','A']]],[['Aki: A']]],['Left again',[[['join','Aki'],['join','Mia'],['leave','Aki'],['leave','Ken'],['publish','B']]],[['Mia: B']]]],
`def run(steps):
    news = News()
    answers = [getattr(news, name)(value) for name, value in steps]
    return [a for a in answers if a is not None]

class News:
    def __init__(self):
        self.readers = []

    def join(self, name):
        if name not in self.readers:
            self.readers.append(name)

    def leave(self, name):
        if name in self.readers:
            self.readers.remove(name)

    def publish(self, text):
        return [name + ': ' + text for name in self.readers]`),
 'Explain the observer pattern, and where you have seen it.','An object keeps a list of others who want to know when something happens, and calls all of them. It doesn’t need to know what they do. Event listeners in the browser work this way. You should be able to sign off again, or old listeners stay in memory. The strategy pattern is similar in spirit: you pass in the part that can change, like the key function of a sort.'),

lesson('Designing A Parking Lot','Software','The best-known object-oriented design question. It isn’t about parking. It is about how you get from a vague task to clear classes.',
 [['requirement','something the system has to be able to do'],['entity','a thing in the task that becomes a class'],['class diagram','a drawing of the classes and how they belong together'],['enum','a type with a fixed list of values, such as small, medium and large']],
 [['a solution in several languages','https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/parking-lot.md'],['design patterns',guru+'catalog']],[
 q('The task is vague on purpose. Ask before you design.','“Design a parking lot.” What do you ask first?',['Which programming language and which database the company uses at the moment','Which vehicles there are, whether there are several floors, and how people pay','How many classes the finished solution is supposed to have'],1,'Then say what you leave out for now. That shows that you can limit a task.'),
 q('Look for the nouns: lot, floor, spot, vehicle, ticket. These are possible classes. The verbs become methods: park, leave, pay.','Who should know whether a spot is free?',['The vehicle that wants to park','The ticket that the driver gets','The spot, or the lot that has it'],2,'Put the knowledge where the data is. Then nobody else needs to look inside.'),
 q('Begin with the most important path: a car comes, gets a spot and a ticket, and leaves.','A motorcycle, a car and a truck need different spots. How do you start?',['A size for each vehicle and each spot, and a rule for what fits','A subclass of vehicle for every brand and every model','A separate parking lot for each kind of vehicle'],0,'A subclass is only worth it if the behavior differs, not only a value.'),
 q('Then come the follow-up questions: prices by the hour, several entrances, a display with free spots.','Two cars arrive at two entrances, and there is one spot left. What do you have to think of?',['The display, which has to show the same number at both entrances','A race condition. Finding and taking a spot has to be one step','Nothing, because two cars never arrive in the same second'],1,'You know this from the lesson on locks. Saying it here makes a very good impression.')],
 code('Build the center of the parking lot.',['`run(…)` is finished. It calls your methods.','Write the class `ParkingLot`. It gets a list with the size of each spot: 1 is small, 2 medium, 3 large.','`park(plate, size)` puts a vehicle on the smallest free spot that is large enough. If several are equal, take the first. Return its position in the list, starting at 0.','If there is none, or the vehicle is already inside, return `None`.','`leave(plate)` makes the spot free and returns its position, or `None` if the vehicle isn’t there.'],
`run([1, 2], [['park', 'A', 1], ['park', 'B', 1]])  # [0, 1]
run([1], [['park', 'T', 3]])  # [None]`,
`def run(sizes, steps):
    lot = ParkingLot(sizes)
    return [getattr(lot, name)(*values) for name, *values in steps]

class ParkingLot:
    pass`,'Keep a dictionary from plate to position. min with key=lambda i: self.sizes[i] finds the smallest one that fits, and the first if equal.',
 [['The next larger one',[[1,2],[['park','A',1],['park','B',1]]],[0,1]],['Too large',[[1],[['park','T',3]]],[null]],['The smallest that fits',[[3,2,1],[['park','A',2],['park','B',1]]],[1,2]],['Free again',[[1],[['park','A',1],['park','B',1],['leave','A'],['park','B',1]]],[0,null,0,0]],['Twice, and unknown',[[1,1],[['park','A',1],['park','A',1],['leave','X']]],[0,null,null]]],
`def run(sizes, steps):
    lot = ParkingLot(sizes)
    return [getattr(lot, name)(*values) for name, *values in steps]

class ParkingLot:
    def __init__(self, sizes):
        self.sizes = sizes
        self.parked = {}

    def park(self, plate, size):
        if plate in self.parked:
            return None
        taken = set(self.parked.values())
        fits = [i for i, s in enumerate(self.sizes) if s >= size and i not in taken]
        if not fits:
            return None
        self.parked[plate] = min(fits, key=lambda i: self.sizes[i])
        return self.parked[plate]

    def leave(self, plate):
        return self.parked.pop(plate, None)`),
 'Design a parking lot.','First I ask: which vehicles, how many floors and entrances, how do people pay? Then the classes: a lot with spots, a vehicle with a size, and a ticket with the time and the spot. The main path is park and leave. The lot finds the smallest free spot that fits. The price is worked out by an object of its own, because the rules will change. With several entrances, finding and taking a spot has to be one step, or two cars get the same one.'),

lesson('Designing A Vending Machine','Software','Another classic. This one is about states: what is allowed when?',
 [['state machine','a list of states and the steps that lead from one to another'],['transition','the change from one state to the next'],['invalid state','a combination that must never happen, such as paid but nothing chosen'],['invariant','something that is always true, for example that no money is lost']],
 [['a solution in several languages','https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/vending-machine.md'],['the State pattern',guru+'state']],[
 q('Write down the states first: waiting, has money, gives out the product. Then the steps between them.','Someone presses a button without paying. Where do you handle that?',['Nowhere, because people know that they have to pay first','In the state “waiting”: the button does nothing, or shows the price','In the class for the product, which knows its own price'],1,'For each state, ask what every button does. That is how you find the cases everybody forgets.'),
 q('Several true/false values make strange combinations possible: `is_paid`, `is_empty`, `is_giving`.','What is the advantage of one value `state`?',['It can only be in one state at a time','It needs less memory than three values','It can be in several states at once'],0,'Three true/false values have eight combinations, and most make no sense. The same trick helps with loading and errors in React.'),
 q('Think about money and stock together.','The product is stuck, or sold out after the payment. What must be true?',['The machine keeps the money until someone comes','The customer gets another product of the same price','Either the customer gets the product, or the money comes back'],2,'This is an invariant. You know the idea from transactions: all or nothing.'),
 q('Now the interviewer changes the task: “It should also take cards.”','What does a good design need?',['A new class for paying by card. The machine itself hardly changes','A completely new machine that only takes cards, next to the old one','Another `if` for cards in every method that has to do with money'],0,'That is the open/closed principle, in practice.')],
 code('Build the heart of a vending machine.',['`run(…)` is finished. It calls your methods.','Write the class `Machine`. It gets a dictionary: name of the product to `[price, number]`.','`insert(cents)` adds money, and returns the money inside so far.','`choose(name)`: if the product exists, isn’t sold out and there is enough money, return `[name, change]`. The machine then has one less, and the money inside is 0.','Otherwise return `None`, and change nothing.','`cancel()` returns the money inside, which is then 0.'],
`run({'Tea': [150, 1]}, [['insert', 200], ['choose', 'Tea']])  # [200, ['Tea', 50]]
run({'Tea': [150, 1]}, [['insert', 100], ['choose', 'Tea'], ['cancel']])  # [100, None, 100]`,
`def run(products, steps):
    machine = Machine(products)
    return [getattr(machine, name)(*values) for name, *values in steps]

class Machine:
    pass`,'Check everything first. Only when all is fine, change the stock and the money.',
 [['With change',[{Tea:[150,1]},[['insert',200],['choose','Tea']]],[200,['Tea',50]]],['Not enough',[{Tea:[150,1]},[['insert',100],['choose','Tea'],['cancel']]],[100,null,100]],['Sold out',[{Tea:[100,1]},[['insert',100],['choose','Tea'],['insert',100],['choose','Tea'],['cancel']]],[100,['Tea',0],100,null,100]],['It doesn’t exist',[{},[['insert',50],['choose','Cola']]],[50,null]],['Several coins',[{Tea:[150,2]},[['insert',100],['insert',50],['choose','Tea'],['cancel']]],[100,150,['Tea',0],0]]],
`def run(products, steps):
    machine = Machine(products)
    return [getattr(machine, name)(*values) for name, *values in steps]

class Machine:
    def __init__(self, products):
        self.products = {name: list(p) for name, p in products.items()}
        self.money = 0

    def insert(self, cents):
        self.money += cents
        return self.money

    def choose(self, name):
        price, number = self.products.get(name, (0, 0))
        if number == 0 or self.money < price:
            return None
        self.products[name][1] -= 1
        change, self.money = self.money - price, 0
        return [name, change]

    def cancel(self):
        money, self.money = self.money, 0
        return money`),
 'Design a vending machine.','I start with the states: waiting, has money, gives out the product. For each state I say what every button does. The machine has products with a price and a number, and the money inside. Choosing first checks the stock and the money, and only then changes both. It must always be true that the customer gets the product or the money back. Paying is its own class, so that cards can be added later.')
];
export const securityLessons=[
lesson('Injection, XSS And CSRF','System','Three attacks that every web developer should be able to explain and prevent.',
 [['injection','input is run as code, for example as part of an SQL query'],['XSS','cross-site scripting: a stranger’s JavaScript runs in your page'],['CSRF','cross-site request forgery: another site makes your browser send a request with your cookies'],['escaping','writing special characters so that they are only text'],['parameter','a value that is sent to the database separately from the query']],
 [['preventing injection, from OWASP',owasp+'Injection_Prevention_Cheat_Sheet.html'],['preventing XSS, from OWASP',owasp+'Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],['the ten most important risks, from OWASP','https://owasp.org/Top10/2025/']],[
 py('If you put input into a query as text, it can change the query.',
`name = "x' OR '1'='1"
print("SELECT * FROM users WHERE name = '" + name + "'")`,["SELECT * FROM users WHERE name = 'x'","SELECT * FROM users WHERE name = 'x' OR '1'='1'","SELECT * FROM users"],1,'Now the condition is always true, and the query returns every user.'),
 q('Parameters solve it: the query has placeholders, and the values travel separately. The database never reads them as SQL.','Is it enough to remove quotation marks from the input?',['Yes, because without a quotation mark nobody can leave the text','Yes, as long as you remove them in the browser and on the server','No. Use parameters, because lists of bad characters always have gaps'],2,'And a person called O’Brien should be able to sign up, too.'),
 q('XSS: someone writes a comment with a `<script>` in it. If your page inserts it as HTML, it runs for every visitor.','What does React do with `{comment}`?',['It inserts it as text, so it doesn’t run','It inserts it as HTML, so the script runs','It removes all tags, and shows only the rest'],0,'Be careful with `dangerouslySetInnerHTML`, and with links that start with `javascript:`. Outside of React, use `textContent`, not `innerHTML`.'),
 q('CSRF: you are logged in at your bank. Another page secretly sends a form to the bank, and your browser adds the cookie.','What helps?',['A longer password, and a new one every month','`SameSite` cookies, and a secret token in each form','HTTPS, because then the form is encrypted'],1,'The other site can’t read the token. And `GET` must never change anything, because a simple image could trigger it.')],
 code('Repair a search that can be attacked.',['`find(rows, name)` puts the users into a small database and searches for a name.','The search builds its SQL from text, so it can be attacked.','Change only the marked line: use a `?` as the placeholder, and pass the name as a parameter.','`db.execute(query, (value,))` takes the values as a tuple.'],
`find([[1, 'Aki'], [2, 'Mia']], 'Mia')  # [2]
find([[1, 'Aki']], "x' OR '1'='1")  # []`,
`def find(rows, name):
    import sqlite3
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE users (id INTEGER, name TEXT)')
    db.executemany('INSERT INTO users VALUES (?, ?)', rows)
    found = db.execute("SELECT id FROM users WHERE name = '" + name + "'")  # change this line
    return [row[0] for row in found]`,'The line above it, with executemany, already uses placeholders. No quotation marks around the ?.',
 [['A normal name',[[[1,'Aki'],[2,'Mia']],'Mia'],[2]],['The attack finds nobody',[[[1,'Aki']],"x' OR '1'='1"],[]],['A name with an apostrophe',[[[3,"O'Brien"]],"O'Brien"],[3]]],
`def find(rows, name):
    import sqlite3
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE users (id INTEGER, name TEXT)')
    db.executemany('INSERT INTO users VALUES (?, ?)', rows)
    found = db.execute('SELECT id FROM users WHERE name = ?', (name,))
    return [row[0] for row in found]`),
 'What are SQL injection, XSS and CSRF, and how do you prevent them?','SQL injection: input becomes part of a query. I use parameters. XSS: a stranger’s script runs in my page. I insert input only as text, which React does by default, and add a content security policy. CSRF: another site uses my visitor’s cookies to send a request. SameSite cookies and a secret token prevent it. In general, I never trust input, not even from my own page.'),

lesson('Passwords, Hashing And Encryption','System','“How do you store passwords?” has a right answer, and many wrong ones.',
 [['hash','a fingerprint of data. You can’t calculate back from it'],['encryption','makes data unreadable, and readable again with the key'],['salt','a random value for each user that is hashed together with the password'],['public key','the key everyone may know. What it encrypts, only the private key can read'],['signature','proves who sent something, and that nobody changed it']],
 [['storing passwords, from OWASP',owasp+'Password_Storage_Cheat_Sheet.html'],['hashing in Python','https://docs.python.org/3/library/hashlib.html']],[
 q('Never store a password itself, and don’t encrypt it either. Store a hash. At login, you hash the input and compare.','Why isn’t encryption good enough?',['It takes too long to decrypt one at each login','Whoever steals the key can read every password','An encrypted password doesn’t fit into a column'],1,'Nobody needs to be able to read a password, not even you. That is why “forgot password” sends a link, not the old password.'),
 q('Many people use the same password. Without a salt, they would have the same hash, and attackers could use ready-made lists.','What does the salt do?',['It makes the password longer, so it is harder to type','It keeps the hash secret, because only you know the salt','The same password gets a different hash for each user'],2,'The salt isn’t secret. It is stored next to the hash.'),
 q('SHA-256 is fast, which is bad here: attackers can try billions of passwords a second.','What do you use for passwords?',['An algorithm that is slow on purpose, such as Argon2id or bcrypt','MD5, because it is supported everywhere and very short','An algorithm of your own, because nobody else knows it'],0,'Take a well-known library. For a login, a tenth of a second doesn’t matter. For an attacker, it does.'),
 py('A small change gives a completely different hash. That is useful for checking whether a file was changed.',
`import hashlib

def short(text):
    return hashlib.sha256(text.encode()).hexdigest()[:4]

print(short('cat') == short('cat'), short('cat') == short('cut'))`,['True True','False False','True False'],2,'The same input always gives the same hash. That is also why passwords need a salt.'),
 q('With symmetric encryption, both sides have the same key. With public-key encryption, there are two: one for everyone, one that stays secret.','What does HTTPS use?',['One secret key that is the same for all browsers, and that every server knows as well','Public keys to prove who the server is and agree on a key, then fast symmetric encryption','Only hashes, so that neither side is ever able to read what the other one has sent'],1,'Public-key encryption is slow, so it is used only at the start.')],
 code('Check a password against a stored salted hash.',['Finish `correct(password, salt, rounds, stored)`.','Start with the text `salt + password`.','Hash it `rounds` times. The first time you hash the text, and after that the result of the time before.','`digest(text)` is finished. It returns the hash as text.','Return `True` if the last hash is the same as `stored`, otherwise `False`.'],
`correct('cat', 'x', 1, digest('xcat'))  # True
correct('dog', 'x', 1, digest('xcat'))  # False`,
`def correct(password, salt, rounds, stored):
    pass

def digest(text):
    import hashlib
    return hashlib.sha256(text.encode()).hexdigest()`,'One variable is enough: it holds the text, and is replaced by its hash in each round.',
 [['The right password',['cat','x',1,'803d6c38679747b495ffe421a69f32e9bd74f6abc047a1dc7a2de02a258ac163'],true],['The wrong password',['dog','x',1,'803d6c38679747b495ffe421a69f32e9bd74f6abc047a1dc7a2de02a258ac163'],false],['Several rounds',['cat','x',3,'b483b1dbc8c296f60ad53825bef397759451a08b187c69f4be0b8a1d00dafb5e'],true],['Another salt',['cat','y',1,'803d6c38679747b495ffe421a69f32e9bd74f6abc047a1dc7a2de02a258ac163'],false]],
`def correct(password, salt, rounds, stored):
    text = salt + password
    for _ in range(rounds):
        text = digest(text)
    return text == stored

def digest(text):
    import hashlib
    return hashlib.sha256(text.encode()).hexdigest()`,'This shows the idea. In a real program, use a library with Argon2id or bcrypt, not your own loop.'),
 'How do you store passwords?','I don’t store them. I store a hash made with an algorithm that is slow on purpose, such as Argon2id or bcrypt, from a well-known library, with a random salt for each user. At login I hash the input and compare. I don’t encrypt passwords, because whoever has the key could read them all. I also limit the number of attempts, and offer a second factor.'),

lesson('Who May Do What','System','Broken access control is number one on OWASP’s list of web risks. It is easy to forget, and easy to test.',
 [['authentication','finding out who someone is'],['authorization','deciding what they may do'],['role','a name for a set of rights, such as editor'],['least privilege','everyone gets only the rights they need'],['IDOR','changing the id in an address shows you someone else’s data']],
 [['authorization, from OWASP',owasp+'Authorization_Cheat_Sheet.html'],['the ten most important risks, from OWASP','https://owasp.org/Top10/2025/']],[
 q('Logging in is authentication. Whether you may delete this order is authorization.','You are logged in and open `/invoices/1001`. You change it to `/invoices/1002` and see a stranger’s invoice. What is missing?',['A longer password for every customer','The check whether this invoice belongs to you','HTTPS, so nobody can read the address'],1,'The server knew who you were, but didn’t ask whether you may see it.'),
 q('A hidden button protects nothing. Anyone can send a request without your page.','Where does the check belong?',['On the server, for every request','In React, before the button is shown','In the address, as a hidden value'],0,'Hide the button as well, but only because it is friendlier.'),
 q('Say no unless something allows it.','A new page was added, and nobody thought about its rights. What should happen?',['Everyone can see it','Only people who guess the address','Nobody can see it until someone allows it'],2,'This is called “deny by default”. A mistake is then annoying, but not dangerous.'),
 q('Least privilege is for programs, too.','Your report program only reads. Which database user does it get?',['The administrator, so that it never fails','One that may only read, and only these tables','The same one as all of the other programs'],1,'If it is attacked, the damage stays small.')],
 code('Write the check for a document service.',['Finish `may(user, action, document)`.','`user` has `id` and `role`. `document` has `owner` and `public`.','An `admin` may do everything.','The owner may `read`, `edit` and `delete` their own document.','Anyone may `read` a public document. `user` is `None` if nobody is logged in.','Everything else is `False`, also actions that you don’t know.'],
`may({'id': 1, 'role': 'user'}, 'edit', {'owner': 1, 'public': False})  # True
may(None, 'read', {'owner': 1, 'public': False})  # False`,
`def may(user, action, document):
    pass`,'Go from the general to the special, and end with return False. Be careful: None has no id.',
 [['The owner edits',[{id:1,role:'user'},'edit',{owner:1,public:false}],true],['Nobody logged in, private',[null,'read',{owner:1,public:false}],false],['Nobody logged in, public',[null,'read',{owner:1,public:true}],true],['A stranger edits a public one',[{id:2,role:'user'},'edit',{owner:1,public:true}],false],['An administrator',[{id:9,role:'admin'},'delete',{owner:1,public:false}],true],['An unknown action',[{id:1,role:'user'},'sell',{owner:1,public:true}],false]],
`def may(user, action, document):
    if action == 'read' and document['public']:
        return True
    if user is None:
        return False
    if user['role'] == 'admin':
        return True
    return user['id'] == document['owner'] and action in ('read', 'edit', 'delete')`),
 'What is the difference between authentication and authorization?','Authentication finds out who you are, for example with a password. Authorization decides what you may do. The server has to check it on every request and for every object, not only hide a button. I deny by default, and give people and programs only the rights they need. A test logs in as one user and tries to open another user’s data.'),

lesson('Secrets, Updates And Safe Defaults','System','Many real break-ins need no clever attack. A key in the code or an old library is enough.',
 [['secret','a value that gives access, such as a password or an API key'],['environment variable','a setting that a program gets from outside when it starts'],['dependency','a package from someone else that your program uses'],['supply chain attack','an attack through one of your dependencies'],['rate limit','the largest number of requests in a certain time']],
 [['handling secrets, from OWASP',owasp+'Secrets_Management_Cheat_Sheet.html'],['the ten most important risks, from OWASP','https://owasp.org/Top10/2025/']],[
 q('Secrets don’t belong in the code, because code is copied to many places. Pass them in from outside, or use a secret store.','You committed an API key to a public repository, and deleted it in the next commit. Is it safe now?',['Yes, because the newest version of the file doesn’t contain it any more','No, it is still in the history. Make the key invalid and create a new one','Yes, unless someone has already used it in the time between the two'],1,'Programs search public repositories for keys all the time, often within minutes. Changing the key is the only safe step.'),
 q('Everything you send to the browser can be read there.','You need a secret key for a weather service in a React app. Where does it go?',['Into the JavaScript, but split into several parts','Into a hidden field that the user can’t see','On your server, which asks the weather service'],2,'The browser asks your server, and the key never leaves it.'),
 q('Most of a program is code from others. A package can have a hole, or be taken over by an attacker.','What helps?',['Few dependencies, a lock file, and regular updates with automatic checks','Never updating anything, so that no new holes can get into your program','Installing everything as administrator, so that updates never fail'],0,'The lock file makes sure that everyone gets exactly the same versions.'),
 q('An error page with a full stack trace tells attackers which versions you use and where your files are.','What does the user get instead?',['The full trace, so that they can send it to your support team','A short message with a number. The details go into the log','Nothing but a white page, so that nobody learns anything'],1,'With the number, you find the entry. But never write passwords or whole card numbers into the log.')],
 code('Keep secrets out of a log.',['Finish `clean(line, secrets)`.','`line` is a line for the log. `secrets` is a list of texts that must not appear in it.','Replace every appearance of every secret with `***`.','Some secrets are part of a longer one. Replace the longer ones first, so that nothing is left over.','Ignore empty secrets.'],
`clean('key=abc ok', ['abc'])  # 'key=*** ok'
clean('abcdef', ['abc', 'abcdef'])  # '***'`,
`def clean(line, secrets):
    pass`,'sorted(secrets, key=len, reverse=True) gives the longest first. What does replace do with an empty text?',
 [['One key',['key=abc ok',['abc']],'key=*** ok'],['The longer one first',['abcdef',['abc','abcdef']],'***'],['Several times',['p4 and p4',['p4']],'*** and ***'],['Nothing to hide',['all fine',['xyz']],'all fine'],['An empty secret',['ok',['']],'ok']],
`def clean(line, secrets):
    for secret in sorted(secrets, key=len, reverse=True):
        if secret:
            line = line.replace(secret, '***')
    return line`),
 'You find an API key in a public repository of your team. What do you do?','I tell the team at once, and make the key invalid, because deleting the commit isn’t enough: it stays in the history, and may already have been copied. We create a new key, keep it in a secret store or an environment variable, and check the logs for strange use. Then we add an automatic check that stops commits with secrets.')
];
