// The four database lessons of the interview topics. Written for this site. A test runs every query and exercise in SQLite.
const s=(say,tables,code,options,answer,because)=>({say,tables,code,sql:true,options,answer,because});
const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
const pg='https://www.postgresql.org/docs/current/';
const members={cols:'id INTEGER PRIMARY KEY, name TEXT',rows:[[1,'Aki'],[2,'Mia'],[3,'Ken']]};
const orders={orders:{cols:'id INTEGER PRIMARY KEY, customer_id INTEGER, email TEXT, created TEXT',rows:[[1,7,'aki@example.com','2026-03-02'],[2,9,'mia@example.com','2026-03-05'],[3,7,'aki@example.com','2026-04-01']]}};
const bank={accounts:{cols:'id INTEGER PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0)',rows:[[1,'Aki',100],[2,'Mia',50]]},transfers:{cols:'from_id INTEGER, to_id INTEGER, amount INTEGER',rows:[]}};
const both='SELECT id, balance FROM accounts ORDER BY id;';
export const databaseLessons=[
{title:'Joins And Grouping In Practice',why:'The most common SQL question in interviews: join two tables, then count or add up. The traps are always the same.',category:'Data',
 words:[['inner join','keeps only rows that have a partner in the other table'],['left join','keeps every row of the first table, and fills in NULL when there is no partner'],['aggregate','a function that turns many rows into one value, such as `COUNT` or `SUM`'],['NULL','no value. It isn’t 0 and not an empty text, and it isn’t even equal to itself']],
 links:[['joins, in the PostgreSQL tutorial',pg+'tutorial-join.html'],['grouping, in the PostgreSQL tutorial',pg+'tutorial-agg.html']],
 steps:[
  s('`JOIN` puts rows together that belong together. A plain join keeps only the rows with a partner.',{members,payments:{cols:'member_id INTEGER, amount INTEGER',rows:[[1,20],[1,30],[2,10]]}},
`SELECT name, amount
FROM members
JOIN payments ON member_id = id
ORDER BY amount;`,['Mia | 10\nAki | 20\nAki | 30','Mia | 10\nAki | 50','Mia | 10\nAki | 20\nAki | 30\nKen | NULL'],0,'Aki has two payments, so Aki’s row is used twice. Ken has none and disappears.'),
  s('`LEFT JOIN` keeps every member. Now be careful with counting: `COUNT(*)` counts rows, and `COUNT(column)` counts only values that aren’t NULL.',{members:{...members,rows:[[1,'Aki'],[3,'Ken']]},payments:{cols:'member_id INTEGER, amount INTEGER',rows:[[1,20],[1,30]]}},
`SELECT name, COUNT(*), COUNT(amount)
FROM members
LEFT JOIN payments ON member_id = id
GROUP BY id
ORDER BY id;`,['Aki | 2 | 2\nKen | 0 | 0','Aki | 2 | 2','Aki | 2 | 2\nKen | 1 | 0'],2,'Ken still has one row, with NULL for the payment. `COUNT(*)` counts that row, so it is the wrong choice here.'),
  s('A condition in `WHERE` runs after the join. If it asks for something from the second table, the NULL rows fail it, and your left join is an inner join again.',{members:{...members,rows:[[1,'Aki'],[3,'Ken']]},payments:{cols:'member_id INTEGER, amount INTEGER',rows:[[1,20]]}},
`SELECT name
FROM members
LEFT JOIN payments ON member_id = id
WHERE amount > 5;`,['Aki\nKen','Aki','Ken'],1,'For Ken it asks whether NULL is larger than 5, and that isn’t true. Put the condition after `ON` to keep Ken.'),
  q('`WHERE` picks rows before they are grouped. `HAVING` picks groups afterwards.','You want members who paid more than 100 in total. Where does the condition go?',['`WHERE SUM(amount) > 100`','`HAVING SUM(amount) > 100`','`ORDER BY SUM(amount) > 100`'],1,'The total exists only after grouping. If you want to leave out single payments, use `WHERE`, because then fewer rows have to be grouped.'),
  q('A member has 2 payments and 3 visits. You join both tables to the member in one query.','What is `SUM(amount)` for that member?',['Three times too much','Correct','Twice as much'],0,'Each payment is matched with each visit, which gives 6 rows. Add up each table on its own first, then join the results.')],
 task:{sql:true,tables:{members,payments:{cols:'id INTEGER PRIMARY KEY, member_id INTEGER, year INTEGER, amount INTEGER',rows:[[1,1,2026,20],[2,1,2026,30],[3,2,2025,40],[4,3,2026,10]]}},files:{'query.sql':'SELECT\nFROM members\n'},goal:'List how much each member paid in 2026.',
  todo:['Write one query that returns two columns: the member’s `name`, and the total they paid in 2026.','Include members who paid nothing in 2026. Their total has to be `0`, not NULL.','Put the largest total first. If two are equal, sort them by name.'],
  note:'The checks run your query with other rows, too.',
  look:['Aki | 50\nKen | 10\nMia | 0'],lookCode:true,lookTitle:'What it returns for these rows',
  hint:'Start with members and LEFT JOIN payments. The year belongs after ON, next to the ids, not in WHERE. COALESCE(SUM(…), 0) turns NULL into 0.',
  checks:[{name:'The rows you see',did:'Ran your query with the tables above',want:'Aki | 50\nKen | 10\nMia | 0'},
   {name:'Nobody has paid',did:'Ran it with an empty payments table',rows:{payments:[]},want:'Aki | 0\nKen | 0\nMia | 0',tip:g=>g==='no rows'?'A plain JOIN drops members without a payment.':g.includes('NULL')?'The sum of nothing is NULL. COALESCE can replace it.':''},
   {name:'Equal totals are sorted by name',did:'Mia and Aki both paid 15',rows:{payments:[[1,2,2026,15],[2,1,2026,15],[3,3,2026,99]]},want:'Ken | 99\nAki | 15\nMia | 15'},
   {name:'Two members with the same name',did:'There are two people called Aki, with 5 and 7',rows:{members:[[1,'Aki'],[2,'Aki']],payments:[[1,1,2026,5],[2,2,2026,7]]},want:'Aki | 7\nAki | 5',tip:()=>'Group by the id, not only by the name.'}],
  solution:`SELECT m.name, COALESCE(SUM(p.amount), 0) AS total
FROM members m
LEFT JOIN payments p ON p.member_id = m.id AND p.year = 2026
GROUP BY m.id, m.name
ORDER BY total DESC, m.name;`},
 question:'What is the difference between an inner join and a left join, and between WHERE and HAVING?',answer:'An inner join keeps only rows with a match on both sides. A left join keeps every row of the first table, with NULL where nothing matches. WHERE filters single rows before grouping, and HAVING filters groups afterwards. With a left join, I put conditions on the second table after ON, because in WHERE they would remove the unmatched rows.'},

{title:'Indexes And Query Plans',why:'“This query is slow. What do you do?” is a favorite question, and the answer usually starts here.',category:'Data',
 words:[['index','a sorted copy of one or more columns, with a pointer to each row'],['B-tree','the usual shape of an index: a flat, sorted tree with very few levels'],['full scan','reading every row of a table'],['query plan','how the database is going to run a query. `EXPLAIN` shows it'],['composite index','an index on several columns, in a fixed order']],
 links:[['indexes, in the PostgreSQL documentation',pg+'indexes-intro.html'],['how to read EXPLAIN',pg+'using-explain.html'],['Use The Index, Luke, a free book about indexes','https://use-the-index-luke.com/']],
 steps:[
  q('Without an index, the database reads every row to find the ones you want. An index is sorted, so it can jump to the right place, like the index of a book.','A table has a million rows. About how many steps does it take to find one value in an index?',['A few','Half a million','A million'],0,'It is a search in a sorted tree, so O(log n). A B-tree has many branches at each level, so it usually needs only three or four levels.'),
  q('An index isn’t free. It takes up space, and every change to the table has to update it.','What gets slower when you add five more indexes?',['Every `SELECT` that uses the column','`INSERT`, and many `UPDATE`s and `DELETE`s','Nothing, because an index is free'],1,'So you index what you really search, join or sort by, not every column.'),
  q('In an index on two columns, the order matters. It is sorted by the first column, and by the second one only within that. Think of a phone book: last name, then first name.','You have an index on `(last_name, first_name)`. Which search can’t use it well?',['`last_name = \'Mori\'`','`last_name = \'Mori\' AND first_name = \'Aki\'`','`first_name = \'Aki\'`'],2,'People called Aki are spread over the whole book. An index helps from its first column on.'),
  q('The index holds the values as they are stored. If you change the column in the query, the order is no use any more.','Which condition can use a normal index on `created`?',['`substr(created, 1, 4) = \'2026\'`','`created >= \'2026-01-01\' AND created < \'2027-01-01\'`','`created LIKE \'%2026%\'`'],1,'It is a range in the sorted values. The others have to look at every row. So does a search text that starts with `%`.'),
  q('Before you change anything, look at the plan with `EXPLAIN`. It tells you whether the database scans the table or uses an index.','An index exists, but the plan still scans the whole table. What could be the reason?',['The database has forgotten the index since the last start','Indexes are only used when rows are added','Most rows match, so reading everything is cheaper'],2,'Jumping back and forth for 90% of the rows takes longer than reading them in order. Old statistics can also mislead the planner.')],
 task:{sql:true,tables:orders,files:{'indexes.sql':'-- Write your CREATE INDEX statements here.\n'},goal:'Create the right two indexes for a slow page.',
  todo:[['The page runs these two queries:',['`SELECT * FROM orders WHERE customer_id = 7 ORDER BY created`','`SELECT * FROM orders WHERE email = \'aki@example.com\'`']],'Create one index for each query.','The first index has to find the customer’s orders and also have them in the right order, so the database doesn’t need to sort.','Don’t create any other indexes. Each one makes writing slower.'],
  note:'You choose the names of the indexes. We ask the database for its plan, so it doesn’t matter that the table is small.',
  look:['CREATE INDEX a_name ON a_table (first_column, second_column);'],lookCode:true,lookTitle:'What the statement looks like',
  hint:'For the first query, think of the phone book: first the column you search by, then the one you sort by. The second query needs only one column.',
  checks:[{name:'The customer’s orders',did:'Asked the database how it would run the first query',mode:'plan',then:'SELECT * FROM orders WHERE customer_id = 7 ORDER BY created',want:'finds the rows with an index',tip:g=>g.includes('sorts')?'It finds the rows, but still has to sort them. Add the column you sort by to the same index, in second place.':'The index has to start with the column you search by.'},
   {name:'The email address',did:'Asked the database how it would run the second query',mode:'plan',then:"SELECT * FROM orders WHERE email = 'aki@example.com'",want:'finds the rows with an index',tip:()=>'Which column does the second query search by?'},
   {name:'Only two indexes',did:'Counted the indexes',then:"SELECT COUNT(*) FROM sqlite_master WHERE type = 'index';",want:'2'}],
  solution:`CREATE INDEX orders_by_customer ON orders (customer_id, created);
CREATE INDEX orders_by_email ON orders (email);`},
 question:'A query has become slow. What do you do?',answer:'I look at the query plan with EXPLAIN first, and check whether it reads the whole table. If it searches, joins or sorts by a column without an index, I add one, with the search column first. I check that the query doesn’t change the column with a function. Then I measure again. I also ask whether it fetches more than it needs. Indexes make writing slower, so I don’t add them everywhere.'},

{title:'Normalization',why:'How to split data into tables, so that every fact is stored in one place only.',category:'Data',
 words:[['normalization','splitting tables so that each fact is stored once'],['primary key','the column, or columns, that identify a row'],['foreign key','a column that points to a row in another table. The database refuses values that don’t exist there'],['many-to-many','each side can belong to many of the other, such as students and courses'],['denormalize','to store something twice on purpose, to read it faster']],
 links:[['a description of the normal forms, from Microsoft','https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description'],['constraints, in the PostgreSQL documentation',pg+'ddl-constraints.html']],
 steps:[
  s('When a fact is stored in several rows, a change can miss one. Then the data contradicts itself.',{orders:{cols:'id INTEGER, customer TEXT, city TEXT',rows:[[1,'Aki','Osaka'],[2,'Aki','Osaka'],[3,'Mia','Kyoto']]}},
`UPDATE orders SET city = 'Nara' WHERE id = 1;
SELECT DISTINCT customer, city
FROM orders
WHERE customer = 'Aki'
ORDER BY city;`,['Aki | Nara','Aki | Osaka','Aki | Nara\nAki | Osaka'],2,'Where does Aki live now? The city belongs in a customers table, stored once.'),
  q('First normal form: each field holds one value, not a list.','A `phones` column holds `“555-1, 555-2”`. What is the best fix?',['A second column in the same table, `phone2`','A `phones` table with one row for each number','A longer text column that holds both numbers'],1,'Now you can search, count and index the numbers. With `phone2`, the third number is the next problem.'),
  q('Second and third normal form say: every other column depends on the key, the whole key, and nothing but the key.','`orders` has the columns `id`, `customer_id` and `customer_email`. What is wrong?',['The email depends on the customer, not on the order','An order doesn’t need an `id` of its own','Nothing, because every column has one value'],0,'If the customer changes the address, you would have to change every order. Keep it in `customers`, and join when you need it.'),
  q('A student takes many courses, and a course has many students.','How do you store that?',['A column in `students` with a list of course ids','A `course_id` column in the table `students`','A third table with `student_id` and `course_id`'],2,'Each row is one sign-up. It is also the natural place for facts about the sign-up itself, such as a grade.'),
  q('Sometimes you store something twice on purpose. Reading gets faster, but you have to keep both copies correct.','Which copy is a good idea?',['The price paid, stored in each order line','The customer’s name, stored in every order, so you can skip learning joins','The number of days in each month'],0,'It isn’t really a copy. The product’s price can change later, but what was paid must not.')],
 task:{sql:true,tables:{},files:{'tables.sql':'CREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL\n);\n'},goal:'Design tables for students who sign up for courses.',
  todo:['`students` is done. Look at how it is written.','Create `courses` with `id` and `title`. A course without a title must be refused.','Create `signups` with `student_id` and `course_id`, in this order. A student can take many courses, and a course can have many students.','The database has to refuse a sign-up for a student or course that doesn’t exist.','It also has to refuse the same student in the same course twice.'],
  note:'The checks add rows to your tables, and look at which ones the database accepts.',
  look:['order_id INTEGER NOT NULL REFERENCES orders (id)\nPRIMARY KEY (order_id, product_id)'],lookCode:true,lookTitle:'Two lines from another project that may help',
  hint:'In signups, each column REFERENCES the id of its table. A primary key over both columns together makes each pair unique, but lets each value repeat.',
  checks:[{name:'One student, two courses',did:'Added Aki, two courses, and signed Aki up for both',mode:'try',then:"INSERT INTO students VALUES (1, 'Aki'); INSERT INTO courses VALUES (1, 'Math'); INSERT INTO courses VALUES (2, 'Art'); INSERT INTO signups VALUES (1, 1); INSERT INTO signups VALUES (1, 2);",want:'accepted',tip:()=>'Is student_id unique on its own? It must be able to repeat.'},
   {name:'Two students, one course',did:'Signed two students up for the same course',mode:'try',then:"INSERT INTO students VALUES (1, 'Aki'); INSERT INTO students VALUES (2, 'Mia'); INSERT INTO courses VALUES (1, 'Math'); INSERT INTO signups VALUES (1, 1); INSERT INTO signups VALUES (2, 1);",want:'accepted',tip:()=>'Is course_id unique on its own? It must be able to repeat.'},
   {name:'The same sign-up twice',did:'Signed Aki up for the same course again',mode:'try',then:"INSERT INTO students VALUES (1, 'Aki'); INSERT INTO courses VALUES (1, 'Math'); INSERT INTO signups VALUES (1, 1); INSERT INTO signups VALUES (1, 1);",want:'refused',tip:()=>'Make the pair the primary key.'},
   {name:'A student who doesn’t exist',did:'Signed up student 99',mode:'try',then:"INSERT INTO courses VALUES (1, 'Math'); INSERT INTO signups VALUES (99, 1);",want:'refused',tip:()=>'Let student_id reference students (id).'},
   {name:'A course that doesn’t exist',did:'Signed Aki up for course 99',mode:'try',then:"INSERT INTO students VALUES (1, 'Aki'); INSERT INTO signups VALUES (1, 99);",want:'refused',tip:()=>'Let course_id reference courses (id).'},
   {name:'A course without a title',did:'Added a course with NULL as its title',mode:'try',then:'INSERT INTO courses VALUES (1, NULL);',want:'refused',tip:()=>'Which two words does name have in students?'}],
  solution:`CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL
);
CREATE TABLE signups (
  student_id INTEGER NOT NULL REFERENCES students (id),
  course_id INTEGER NOT NULL REFERENCES courses (id),
  PRIMARY KEY (student_id, course_id)
);`},
 question:'What is normalization, and when would you not do it?',answer:'It means splitting data so that each fact is stored once, and every column depends only on its table’s key. That prevents updates that miss a copy. Relationships use foreign keys, and many-to-many gets its own table. I would store something twice when reading it is very frequent and the join is too slow, and only after measuring. Then I need a plan to keep both copies correct.'},

{title:'Transactions, And SQL Or NoSQL',why:'How a database stays correct when something fails halfway, or when two people write at once.',category:'Data',
 words:[['transaction','several steps that count as one: all of them happen, or none'],['ACID','atomic, consistent, isolated, durable: what a transaction promises'],['isolation level','how much transactions that run at the same time can notice of each other'],['race condition','the result depends on who happens to be faster'],['NoSQL','databases that don’t use tables with fixed columns, such as document or key-value stores']],
 links:[['transactions, in the PostgreSQL tutorial',pg+'tutorial-transactions.html'],['isolation levels, in the PostgreSQL documentation',pg+'transaction-iso.html'],['what NoSQL is, from AWS','https://aws.amazon.com/nosql/']],
 steps:[
  s('`BEGIN` starts a transaction, and `COMMIT` saves all of it. `ROLLBACK` takes back everything since `BEGIN`. The same happens when the connection breaks.',{accounts:{cols:'owner TEXT, balance INTEGER',rows:[['Aki',100],['Mia',50]]}},
`BEGIN;
UPDATE accounts SET balance = balance - 30 WHERE owner = 'Aki';
ROLLBACK;
SELECT owner, balance FROM accounts ORDER BY owner;`,['Aki | 70\nMia | 50','Aki | 100\nMia | 50','Aki | 70\nMia | 80'],1,'The change was never committed, so it is gone. That is the A in ACID: atomic, all or nothing.'),
  q('The D in ACID stands for durable: what is committed stays.','The power fails one second after `COMMIT` came back. What happens to the data?',['It is still there after the restart','It is lost, and has to be done again','Half of it is there, up to the crash'],0,'Before the database says “done”, it writes the change to a log on disk. After a crash, it reads that log.'),
  q('Two people buy the last ticket at the same time. Both programs read `stock = 1`, both see that it is enough, and both write `stock = 0`.','How do you prevent selling it twice?',['Read the stock twice, and write the new number only if both answers are the same','Put the database on a faster server, so that two orders never overlap','`UPDATE … SET stock = stock - 1 WHERE id = 5 AND stock > 0`, and check that a row changed'],2,'Checking and changing are now one step in the database, so nobody gets in between. `SELECT … FOR UPDATE` also works: it locks the row until you commit.'),
  q('The I stands for isolated. The strictest level, serializable, acts as if transactions ran one after the other. It costs speed, so most databases start with a weaker one.','PostgreSQL uses “read committed” by default. What can still happen?',['You see changes of others that were never committed at all','The same query gives another result later in the same transaction','Data that was already committed disappears again'],1,'Someone else may have committed in between. If that would be a problem, choose a stricter level, and be ready to try again when the database reports a conflict.'),
  q('NoSQL covers several kinds: key-value stores such as Redis, document stores such as MongoDB, and others. Many spread easily over many machines, and in return you often give up joins or strict rules.','Which one suits an online shop’s orders and payments best?',['A key-value store, because it is the fastest','A relational database such as PostgreSQL','It never matters'],1,'Orders, customers and payments belong together, and money needs transactions. A key-value store could still hold the sessions. Many companies use both.')],
 task:{sql:true,tables:bank,files:{'transfer.sql':'-- Move 30 from account 1 to account 2.\n'},goal:'Move money between two accounts safely.',
  todo:['Start a transaction.','Take 30 from account 1.','Add 30 to account 2.','Add a row to `transfers`: from 1, to 2, amount 30.','Save everything at once.'],
  note:'A balance can’t go below 0. The table has a rule for that: CHECK (balance >= 0).',
  look:['1 | 70\n2 | 80'],lookCode:true,lookTitle:'The accounts afterwards',
  hint:'You need five statements, each with a semicolon: BEGIN, two UPDATEs, an INSERT and COMMIT. Write balance = balance - 30, not a fixed number.',
  checks:[{name:'The money moved',did:'Ran your statements, then read both accounts',then:both,want:'1 | 70\n2 | 80'},
   {name:'The transfer was written down',did:'Read the transfers table',then:'SELECT from_id, to_id, amount FROM transfers;',want:'1 | 2 | 30'},
   {name:'Other balances',did:'Started with 500 and 0',rows:{accounts:[[1,'Aki',500],[2,'Mia',0]]},then:both,want:'1 | 470\n2 | 30',tip:()=>'Calculate from the balance in the table, not from the numbers you see.'},
   {name:'It stops halfway',did:'Cut the connection after each of your statements, and read both tables again',mode:'stopped',then:'SELECT id, balance FROM accounts UNION ALL SELECT 0, COUNT(*) FROM transfers;',want:'nothing changed',tip:()=>'Everything has to be between BEGIN and COMMIT.'},
   {name:'Not enough money',did:'Started with only 10 in account 1. The database refuses to go below 0',rows:{accounts:[[1,'Aki',10],[2,'Mia',50]]},mode:'refused',then:both,want:'1 | 10\n2 | 50',tip:()=>'Mia got money that Aki didn’t have. In one transaction, both would be taken back.'}],
  solution:`BEGIN;
UPDATE accounts SET balance = balance - 30 WHERE id = 1;
UPDATE accounts SET balance = balance + 30 WHERE id = 2;
INSERT INTO transfers VALUES (1, 2, 30);
COMMIT;`},
 question:'What does ACID mean, and how do you choose between SQL and NoSQL?',answer:'Atomic: all steps happen or none. Consistent: the rules always hold. Isolated: transactions running together don’t disturb each other, as far as the isolation level promises. Durable: committed data survives a crash. I start with a relational database, because most data is connected and joins and transactions help. I choose NoSQL for a clear reason, such as very simple lookups at huge scale, or documents that all look different.'}
];
