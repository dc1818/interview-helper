// SQL practice in our own words and with our own data. The stages work like the LeetCode problems: see practice-path.js.
// Stage 1: first problems of a skill. 2: interview level. 3: mixed practice, where the skill isn't named. 4: hard.
// To add one later, append it here with its stage. tests/sql-problems.test.mjs runs every answer and typical wrong ones.
const t=(cols,...rows)=>({cols,rows});
const p=(stage,group,title,level,goal,returns,rules,tables,want,more,hint,idea,answer,like='',then='')=>({sql:true,stage,group,title,level,goal,returns,rules,tables,hint,idea,answer,like,starter:then?'-- Your statement\n':'SELECT\n',
  checks:[{name:'The rows you see',did:'Ran your SQL with the tables on this page',want,then},...more.map(([name,rows,want,tip])=>({name,did:'Ran it with other rows',rows,want,then,tip:tip&&(()=>tip)}))]});
const A='Choosing rows',B='Joins',C='Grouping',D='Text, dates and CASE',E='Subqueries',F='Window functions',G='Step by step with WITH';
const shop={sales:t('id INTEGER PRIMARY KEY, shop TEXT, day TEXT, amount INTEGER',[1,'North','2026-03-01',10],[2,'North','2026-03-02',30],[3,'South','2026-03-01',20])};
/** A short reminder for each skill, shown with its problems. A test runs the example. */
export const sqlSkills={
 [A]:{say:['`WHERE` keeps the rows you want, `ORDER BY` sorts them, and `LIMIT` cuts the list off.','A comparison with NULL is never true. Ask with `IS NULL`.','`DISTINCT` removes rows that are the same.'],tables:shop,code:'SELECT shop, amount\nFROM sales\nWHERE amount >= 20\nORDER BY amount DESC\nLIMIT 1;',gives:'North | 30'},
 [B]:{say:['`JOIN … ON` puts rows together that belong together. `LEFT JOIN` also keeps rows without a partner, with NULL.','A table can join itself. Then each copy needs its own short name.','`CROSS JOIN` makes every combination.'],tables:{...shop,towns:t('shop TEXT, town TEXT',['North','Oslo'],['East','Rome'])},code:'SELECT t.town, s.amount\nFROM towns t\nLEFT JOIN sales s ON s.shop = t.shop\nORDER BY t.town, s.amount;',gives:'Oslo | 10\nOslo | 30\nRome | NULL'},
 [C]:{say:['`GROUP BY` makes one row for each group. `COUNT`, `SUM`, `AVG`, `MIN` and `MAX` work on the rows inside.','`HAVING` keeps or drops whole groups.','Dividing two whole numbers drops the part after the point. Write `1.0 *` in front.'],tables:shop,code:'SELECT shop, COUNT(*), SUM(amount)\nFROM sales\nGROUP BY shop\nHAVING SUM(amount) > 25;',gives:'North | 2 | 40'},
 [D]:{say:['`CASE WHEN … THEN … ELSE … END` chooses a value. Inside `SUM`, it counts only some rows.','`substr(day, 1, 7)` is the month of a day written like 2026-03-01. `date(day, \'+1 day\')` is the next day.','`||` joins two texts.','Dates differ between databases. PostgreSQL has `to_char(day, \'YYYY-MM\')` and `day + 1` for a date.'],tables:shop,code:"SELECT date(day, '+1 day'),\n  SUM(CASE WHEN shop = 'North' THEN amount ELSE 0 END)\nFROM sales\nGROUP BY day\nORDER BY day;",gives:'2026-03-02 | 10\n2026-03-03 | 30'},
 [E]:{say:['A query in brackets can stand where a value or a list is needed.','It can also use the row outside. Then it runs again for each row.','`EXISTS` asks whether there is any row. With `NOT IN`, one NULL in the list makes everything disappear, so `NOT EXISTS` is safer.'],tables:shop,code:'SELECT shop, amount\nFROM sales s\nWHERE amount = (\n  SELECT MAX(amount) FROM sales\n  WHERE shop = s.shop\n)\nORDER BY shop;',gives:'North | 30\nSouth | 20'},
 [F]:{say:['A window function looks at other rows, but keeps every row. `GROUP BY` would merge them.','`PARTITION BY` splits the rows into groups, and `ORDER BY` inside `OVER` sorts each group.','`ROW_NUMBER` always counts on. `RANK` and `DENSE_RANK` give equal values the same number.','You can’t use it in `WHERE`. Put the query inside another one first.'],tables:shop,code:'SELECT shop, amount,\n  ROW_NUMBER() OVER (PARTITION BY shop ORDER BY day)\nFROM sales\nORDER BY shop, day;',gives:'North | 10 | 1\nNorth | 30 | 2\nSouth | 20 | 1'},
 [G]:{say:['`WITH name AS (…)` gives a query a name, so the next step can use it like a table.','`WITH RECURSIVE` goes on from its own rows until no new ones appear. It is for sequences and trees.'],tables:shop,code:'WITH totals AS (\n  SELECT shop, SUM(amount) AS total\n  FROM sales\n  GROUP BY shop\n)\nSELECT shop\nFROM totals\nWHERE total > 25;',gives:'North'}
};
const staff='id INTEGER PRIMARY KEY, name TEXT, team TEXT, salary INTEGER';
export const sqlProblems=[
// ---- Stage 1: the first problems of each skill
p(1,A,'Large countries','Easy','Find countries that are large in area or in people.','The `name`, sorted by name.',['A country counts if its area is at least 3000.','It also counts if it has at least 25 million people.'],
 {countries:t('name TEXT, area INTEGER, millions INTEGER',['Arvia',4000,10],['Belmor',100,30],['Corda',500,5],['Dunia',3000,1])},'Arvia\nBelmor\nDunia',
 [['Right at the limits',{countries:[['X',2999,24],['Y',2999,25],['Z',3000,24]]},'Y\nZ','“At least” includes the number itself.']],'Two conditions, and one of them is enough.','`OR` keeps a row when either side is true.',`SELECT name
FROM countries
WHERE area >= 3000 OR millions >= 25
ORDER BY name;`,'Big Countries'),
p(1,A,'Not invited by Mia','Easy','List customers who were not invited by customer 2.','The `name`, sorted by id.',['`invited_by` is NULL when nobody invited them. These customers belong in the list.'],
 {customers:t('id INTEGER PRIMARY KEY, name TEXT, invited_by INTEGER',[1,'Aki',null],[2,'Mia',null],[3,'Ken',2],[4,'Yui',1])},'Aki\nMia\nYui',
 [['Everyone was invited',{customers:[[1,'Aki',2],[2,'Mia',1]]},'Mia'],['Nobody was invited',{customers:[[1,'Aki',null],[2,'Mia',null]]},'Aki\nMia','NULL <> 2 isn’t true. It is NULL.']],'What does the database say to NULL <> 2?','A comparison with NULL is never true, so ask for it with `IS NULL`.',`SELECT name
FROM customers
WHERE invited_by <> 2 OR invited_by IS NULL
ORDER BY id;`,'Find Customer Referee'),
p(1,A,'The newest articles','Easy','Show the three newest articles.','The `title`, newest first.',['If two are from the same day, the smaller id comes first.','If there are fewer than three, show them all.'],
 {articles:t('id INTEGER, title TEXT, day TEXT',[1,'Tea','2026-01-05'],[2,'Rice','2026-03-01'],[3,'Fish','2026-02-10'],[4,'Soup','2026-03-01'])},'Rice\nSoup\nFish',
 [['Only one',{articles:[[1,'Tea','2026-01-05']]},'Tea'],['All on one day',{articles:[[4,'D','2026-01-01'],[2,'B','2026-01-01'],[3,'C','2026-01-01'],[1,'A','2026-01-01']]},'A\nB\nC','Sort by id as well.']],'You can sort by two columns, each in its own direction.','Sort by day downwards, then by id, and stop after three rows.',`SELECT title
FROM articles
ORDER BY day DESC, id
LIMIT 3;`),
p(1,B,'Names and cities','Easy','List every person with their city.','`name` and `city`, sorted by name.',['A person without an address stays in the list, with NULL.'],
 {people:t('id INTEGER PRIMARY KEY, name TEXT',[1,'Aki'],[2,'Mia'],[3,'Ken']),addresses:t('person_id INTEGER, city TEXT',[2,'Kyoto'],[1,'Osaka'])},'Aki | Osaka\nKen | NULL\nMia | Kyoto',
 [['No addresses',{addresses:[]},'Aki | NULL\nKen | NULL\nMia | NULL','A plain JOIN drops people without an address.'],['An address without a person',{addresses:[[9,'Nara']]},'Aki | NULL\nKen | NULL\nMia | NULL']],'Which join keeps rows without a partner?','`LEFT JOIN` keeps every row of the first table.',`SELECT p.name, a.city
FROM people p
LEFT JOIN addresses a ON a.person_id = p.id
ORDER BY p.name;`,'Combine Two Tables'),
p(1,B,'Customers without an order','Easy','Find customers who never ordered anything.','The `name`, sorted by name.',['Some orders have no customer. Their `customer_id` is NULL.'],
 {customers:t('id INTEGER PRIMARY KEY, name TEXT',[1,'Aki'],[2,'Mia'],[3,'Ken']),orders:t('id INTEGER PRIMARY KEY, customer_id INTEGER',[1,2],[2,2],[3,null])},'Aki\nKen',
 [['No orders at all',{orders:[]},'Aki\nKen\nMia'],['Everyone ordered',{orders:[[1,1],[2,2],[3,3]]},'no rows']],'After a left join, how do you see that there was no partner?','Join the orders with `LEFT JOIN`, and keep the rows where the order is NULL. `NOT EXISTS` works, too.',`SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL
ORDER BY c.name;`,'Customers Who Never Order'),
p(1,B,'Paid more than the manager','Easy','Find employees who earn more than their manager.','The `name`, sorted by name.',['`manager_id` points to another row in the same table. The top manager has NULL.'],
 {staff:t('id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, manager_id INTEGER',[1,'Aki',70,3],[2,'Mia',80,4],[3,'Ken',60,null],[4,'Yui',90,3])},'Aki\nYui',
 [['The same salary',{staff:[[1,'Aki',50,2],[2,'Mia',50,null]]},'no rows','“More” doesn’t include the same amount.']],'Use the table twice, once as the employee and once as the manager.','Join the table to itself. Each copy gets its own short name.',`SELECT e.name
FROM staff e
JOIN staff m ON m.id = e.manager_id
WHERE e.salary > m.salary
ORDER BY e.name;`,'Employees Earning More Than Their Managers'),
p(1,C,'Orders per customer','Easy','Count the orders of each customer.','`customer` and the number of orders. Most orders first, then by customer.',['Only customers with an order are in this table.'],
 {orders:t('id INTEGER PRIMARY KEY, customer TEXT',[1,'Mia'],[2,'Aki'],[3,'Mia'],[4,'Ken'])},'Mia | 2\nAki | 1\nKen | 1',
 [['No orders',{orders:[]},'no rows'],['All by one person',{orders:[[1,'Ken'],[2,'Ken'],[3,'Ken']]},'Ken | 3']],'One row for each customer means one group for each customer.','Group by the customer, and count the rows in each group.',`SELECT customer, COUNT(*) AS n
FROM orders
GROUP BY customer
ORDER BY n DESC, customer;`),
p(1,C,'Addresses used twice','Easy','Find email addresses that appear more than once.','The `email`, once each, sorted.',['Upper and lower case don’t matter here. All addresses are lower case.'],
 {users:t('id INTEGER PRIMARY KEY, email TEXT',[1,'a@x.com'],[2,'b@x.com'],[3,'a@x.com'],[4,'c@x.com'],[5,'c@x.com'],[6,'c@x.com'])},'a@x.com\nc@x.com',
 [['No repeats',{users:[[1,'a@x.com'],[2,'b@x.com']]},'no rows']],'You want to choose groups, not rows.','`HAVING` looks at each group after it was made.',`SELECT email
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email;`,'Duplicate Emails'),
p(1,C,'Popular classes','Easy','Find classes with at least three students.','The `class`, sorted.',['A student can be in the list twice for the same class. Count each student once.'],
 {signups:t('student TEXT, class TEXT',['Aki','Math'],['Mia','Math'],['Ken','Math'],['Aki','Art'],['Aki','Art'],['Mia','Art'])},'Math',
 [['Exactly three, and many repeats',{signups:[['A','Art'],['B','Art'],['C','Art'],['A','Math'],['A','Math'],['A','Math'],['A','Math']]},'Art','COUNT(DISTINCT …) counts each value once.']],'COUNT can leave out repeats.','`COUNT(DISTINCT student)` counts different students in each class.',`SELECT class
FROM signups
GROUP BY class
HAVING COUNT(DISTINCT student) >= 3
ORDER BY class;`,'Classes With at Least 5 Students'),
p(1,D,'Names written neatly','Easy','Write each name with a capital first letter and the rest small.','`id` and the neat name, sorted by id.',['`UPPER`, `LOWER` and `substr(text, start, length)` help. The first letter is number 1.'],
 {users:t('id INTEGER PRIMARY KEY, name TEXT',[1,'aKI'],[2,'mia'],[3,'KEN'])},'1 | Aki\n2 | Mia\n3 | Ken',
 [['One letter',{users:[[1,'x'],[2,'Yo']]},'1 | X\n2 | Yo']],'Take the name apart, change both parts, and put them together with ||.','Without a length, `substr(name, 2)` goes to the end.',`SELECT id, UPPER(substr(name, 1, 1)) || LOWER(substr(name, 2)) AS name
FROM users
ORDER BY id;`,'Fix Names in a Table'),
p(1,D,'Warmer than yesterday','Easy','Find days that were warmer than the day before.','The `day`, sorted.',['Some days are missing. A day counts only if the day right before it is in the table.','The ids don’t follow the days.'],
 {weather:t('id INTEGER PRIMARY KEY, day TEXT, degrees INTEGER',[1,'2026-01-01',10],[2,'2026-01-02',25],[3,'2026-01-03',20],[4,'2026-01-05',30])},'2026-01-02',
 [['Over the end of a month, with mixed ids',{weather:[[1,'2026-03-01',9],[2,'2026-02-28',5],[3,'2026-02-27',7]]},'2026-03-01','Compare days, not ids. date(day, \'+1 day\') knows how long a month is.']],'Join the table to itself. Which day belongs to which?','One copy is yesterday. `date(day, \'+1 day\')` is the day after it.',`SELECT w.day
FROM weather w
JOIN weather y ON w.day = date(y.day, '+1 day')
WHERE w.degrees > y.degrees
ORDER BY w.day;`,'Rising Temperature'),
p(1,D,'Cheap, normal or expensive','Easy','Put each product into a price group.','`name` and the group, sorted by name.',['Below 10 is `cheap`.','From 10 up to 50 is `normal`, and 50 still belongs to it.','Above 50 is `expensive`.'],
 {products:t('name TEXT, price INTEGER',['Tea',5],['Pan',50],['Desk',120],['Cup',10])},'Cup | normal\nDesk | expensive\nPan | normal\nTea | cheap',
 [['Around the limits',{products:[['A',9],['B',10],['C',50],['D',51]]},'A | cheap\nB | normal\nC | normal\nD | expensive']],'CASE takes the first condition that fits.','Because the first match wins, the second condition only needs its upper limit.',`SELECT name,
  CASE WHEN price < 10 THEN 'cheap'
       WHEN price <= 50 THEN 'normal'
       ELSE 'expensive' END AS price_group
FROM products
ORDER BY name;`),
p(1,E,'Above the average','Easy','Find products that cost more than the average product.','The `name`, sorted by name.',['The average is over all products.'],
 {products:t('name TEXT, price INTEGER',['Tea',4],['Pan',30],['Cup',8],['Desk',90])},'Desk',
 [['All the same',{products:[['A',5],['B',5]]},'no rows'],['Two above',{products:[['A',1],['B',9],['C',8]]},'B\nC']],'You can’t use AVG in WHERE directly. But you can use a query there.','The query in brackets gives one number, and every row is compared with it.',`SELECT name
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY name;`),
p(1,E,'The largest number that appears once','Easy','Find the largest number that is in the table exactly once.','One row with the number.',['If there is no such number, return one row with NULL.'],
 {numbers:t('n INTEGER',[8],[8],[3],[1],[4],[4],[3],[6])},'6',
 [['None',{numbers:[[2],[2]]},'NULL','MAX of no rows gives one row with NULL. LIMIT 1 gives no row at all.'],['Below zero',{numbers:[[-5],[-2],[-2]]},'-5']],'First find all numbers that appear once. Then take the largest.','`MAX` over an empty list returns NULL, which is what we want.',`SELECT MAX(n)
FROM (
  SELECT n FROM numbers
  GROUP BY n
  HAVING COUNT(*) = 1
) AS single;`,'Biggest Single Number'),
p(1,E,'Courses nobody took','Easy','Find courses without any student.','The `title`, sorted.',['In `signups`, `course_id` can be NULL when someone hasn’t chosen yet.'],
 {courses:t('id INTEGER PRIMARY KEY, title TEXT',[1,'Math'],[2,'Art'],[3,'Music']),signups:t('student TEXT, course_id INTEGER',['Aki',1],['Mia',null],['Ken',1])},'Art\nMusic',
 [['No sign-ups',{signups:[]},'Art\nMath\nMusic'],['Only undecided',{signups:[['Aki',null]]},'Art\nMath\nMusic','NOT IN with a NULL in the list never gives true.']],'What happens to NOT IN when the list contains NULL?','`NOT EXISTS` asks for each course whether there is a matching row, and NULL can’t disturb it.',`SELECT title
FROM courses c
WHERE NOT EXISTS (
  SELECT 1 FROM signups s WHERE s.course_id = c.id
)
ORDER BY title;`),
p(1,F,'Number the orders','Easy','Number each customer’s orders from the oldest to the newest.','`customer`, `day` and the number. Sorted by customer, then by day.',['Each customer starts at 1.','A customer has at most one order a day.'],
 {orders:t('customer TEXT, day TEXT',['Mia','2026-02-01'],['Aki','2026-03-04'],['Aki','2026-01-09'],['Mia','2026-02-07'])},'Aki | 2026-01-09 | 1\nAki | 2026-03-04 | 2\nMia | 2026-02-01 | 1\nMia | 2026-02-07 | 2',
 [['One each',{orders:[['Ken','2026-01-01'],['Aki','2026-01-01']]},'Aki | 2026-01-01 | 1\nKen | 2026-01-01 | 1']],'ROW_NUMBER counts. What makes it start again?','`PARTITION BY customer` starts a new count for each customer.',`SELECT customer, day,
  ROW_NUMBER() OVER (PARTITION BY customer ORDER BY day) AS n
FROM orders
ORDER BY customer, day;`),
p(1,F,'Rank the scores','Medium','Give each score its place.','`score` and its place. Best first.',['Equal scores get the same place.','The next place follows without a gap: 1, 1, 2.'],
 {scores:t('id INTEGER PRIMARY KEY, score INTEGER',[1,70],[2,95],[3,80],[4,95])},'95 | 1\n95 | 1\n80 | 2\n70 | 3',
 [['Many equal ones',{scores:[[1,5],[2,5],[3,5],[4,4],[5,3]]},'5 | 1\n5 | 1\n5 | 1\n4 | 2\n3 | 3','RANK leaves gaps after equal values. DENSE_RANK doesn’t.']],'There are three functions for places. They differ for equal values.','`DENSE_RANK` gives equal values the same number and leaves no gaps.',`SELECT score, DENSE_RANK() OVER (ORDER BY score DESC) AS place
FROM scores
ORDER BY score DESC;`,'Rank Scores'),
p(1,F,'Running total','Easy','Show how much money there was after each day.','`day` and the total up to that day, sorted by day.',['`amount` can be negative.','There is one row for each day.'],
 {payments:t('day TEXT, amount INTEGER',['2026-01-01',50],['2026-01-03',-20],['2026-01-02',5])},'2026-01-01 | 50\n2026-01-02 | 55\n2026-01-03 | 35',
 [['One day',{payments:[['2026-01-01',7]]},'2026-01-01 | 7'],['Below zero',{payments:[['2026-01-01',-3],['2026-01-02',-4],['2026-01-03',10]]},'2026-01-01 | -3\n2026-01-02 | -7\n2026-01-03 | 3']],'SUM can be a window function, too.','With `ORDER BY` inside `OVER`, the sum goes from the first row to the current one.',`SELECT day, SUM(amount) OVER (ORDER BY day) AS total
FROM payments
ORDER BY day;`),
p(1,G,'Better than the average customer','Medium','Find customers who spent more in total than the average customer.','`customer` and the total, sorted by customer.',['First add up each customer. The average is over these totals, not over single orders.'],
 {orders:t('customer TEXT, amount INTEGER',['Aki',10],['Aki',50],['Mia',20],['Ken',10])},'Aki | 60',
 [['Many small orders',{orders:[['Aki',10],['Aki',10],['Aki',10],['Mia',12]]},'Aki | 30','The average has to be over the totals.'],['All the same',{orders:[['Aki',5],['Mia',5]]},'no rows']],'Give the totals a name. Then you can use them twice.','The first step makes the totals. The second compares each one with their average.',`WITH totals AS (
  SELECT customer, SUM(amount) AS total
  FROM orders
  GROUP BY customer
)
SELECT customer, total
FROM totals
WHERE total > (SELECT AVG(total) FROM totals)
ORDER BY customer;`),
p(1,G,'Count up','Easy','List all whole numbers from 1 up to a limit.','One number in each row, from small to large.',['The limit is in the table `settings`, which has one row. It is at least 1.'],
 {settings:t('top INTEGER',[4])},'1\n2\n3\n4',[['Only one',{settings:[[1]]},'1'],['A larger limit',{settings:[[9]]},'1\n2\n3\n4\n5\n6\n7\n8\n9']],'Start with 1. The next number is the last one plus 1. When does it stop?','The part after `UNION ALL` uses the rows made so far, and its `WHERE` ends it.',`WITH RECURSIVE count(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM count
  WHERE n < (SELECT top FROM settings)
)
SELECT n FROM count ORDER BY n;`),
p(1,G,'Days without a sale','Medium','Find the days on which nothing was sold.','The `day`, sorted.',['Look at every day from the first sale to the last one.','Several sales can be on the same day.'],
 {sales:t('id INTEGER PRIMARY KEY, day TEXT',[1,'2026-01-30'],[2,'2026-02-02'],[3,'2026-02-02'],[4,'2026-02-03'])},'2026-01-31\n2026-02-01',
 [['No gaps',{sales:[[1,'2026-01-01'],[2,'2026-01-02']]},'no rows'],['Two gaps',{sales:[[1,'2026-01-01'],[2,'2026-01-03'],[3,'2026-01-06']]},'2026-01-02\n2026-01-04\n2026-01-05']],'A missing day isn’t in the table. So first make a list of all days.','Build the calendar with `WITH RECURSIVE`, then keep the days without a sale.',`WITH RECURSIVE days(day) AS (
  SELECT MIN(day) FROM sales
  UNION ALL
  SELECT date(day, '+1 day') FROM days
  WHERE day < (SELECT MAX(day) FROM sales)
)
SELECT d.day
FROM days d
LEFT JOIN sales s ON s.day = d.day
WHERE s.id IS NULL AND d.day IS NOT NULL
ORDER BY d.day;`),
// ---- Stage 2: interview level
p(2,A,'Page two of the shop','Medium','Show the second page of a product list.','`name` and `price`.',['There are three products on a page.','Sort by price from low to high, then by id.','If there is no second page, return no rows.'],
 {products:t('id INTEGER PRIMARY KEY, name TEXT, price INTEGER',[1,'Tea',4],[2,'Cup',8],[3,'Pan',30],[4,'Mat',8],[5,'Desk',90])},'Pan | 30\nDesk | 90',
 [['Only one page',{products:[[1,'A',1],[2,'B',2]]},'no rows'],['Equal prices',{products:[[5,'E',1],[4,'D',1],[3,'C',1],[2,'B',1],[1,'A',1],[6,'F',1],[7,'G',1]]},'D | 1\nE | 1\nF | 1','Without a second column to sort by, equal rows can change places between pages.']],'How many rows does page two leave out?','`OFFSET 3` skips the first page. On page 1000 the database still reads all skipped rows, so large lists continue after the last value seen instead.',`SELECT name, price
FROM products
ORDER BY price, id
LIMIT 3 OFFSET 3;`),
p(2,A,'Small, medium, large','Medium','Sort shirts by size.','`name` and `size`.',['The order is S, M, L, XL. It isn’t alphabetical.','Shirts of the same size are sorted by name.','A shirt with an unknown size, NULL, comes last.'],
 {shirts:t('name TEXT, size TEXT',['Blue','XL'],['Red','S'],['Gray',null],['Green','M'],['Black','S'],['White','L'])},'Black | S\nRed | S\nGreen | M\nWhite | L\nBlue | XL\nGray | NULL',
 [['Only L, M and unknown',{shirts:[['A',null],['B','M'],['C','L']]},'B | M\nC | L\nA | NULL']],'ORDER BY can sort by something you calculate.','`CASE` turns each size into a number, and the `ELSE` puts everything else at the end.',`SELECT name, size
FROM shirts
ORDER BY CASE size WHEN 'S' THEN 1 WHEN 'M' THEN 2 WHEN 'L' THEN 3 WHEN 'XL' THEN 4 ELSE 5 END, name;`),
p(2,A,'Bookings in the way','Medium','Find bookings that overlap a visit from March 10 to March 15.','The `id`, sorted.',['The visit starts on `2026-03-10` and ends on `2026-03-15`.','Guests leave in the morning. So a booking may start on the day another one ends.'],
 {bookings:t('id INTEGER PRIMARY KEY, first_day TEXT, last_day TEXT',[1,'2026-03-05','2026-03-10'],[2,'2026-03-08','2026-03-12'],[3,'2026-03-15','2026-03-18'],[4,'2026-03-01','2026-03-30'])},'2\n4',
 [['Inside, and at the edges',{bookings:[[1,'2026-03-11','2026-03-12'],[2,'2026-03-14','2026-03-20'],[3,'2026-03-10','2026-03-15'],[4,'2026-03-01','2026-03-09']]},'1\n2\n3','A booking around the whole visit, or inside it, overlaps too.']],'When do two periods not touch at all? Turn that around.','Two periods overlap when each one starts before the other ends. That covers every case.',`SELECT id
FROM bookings
WHERE first_day < '2026-03-15' AND last_day > '2026-03-10'
ORDER BY id;`),
p(2,B,'Managers of three or more','Medium','Find managers who lead at least three people directly.','The `name`, sorted by name.',['Two managers can have the same name.'],
 {staff:t('id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER',[1,'Aki',null],[2,'Mia',1],[3,'Ken',1],[4,'Yui',1],[5,'Tom',2])},'Aki',
 [['Two people called Kim',{staff:[[1,'Kim',null],[2,'Kim',null],[3,'A',1],[4,'B',1],[5,'C',2]]},'no rows','Group by the id. The name isn’t unique.'],['Two managers',{staff:[[1,'Zoe',null],[2,'Bo',1],[3,'C',1],[4,'D',1],[5,'E',2],[6,'F',2],[7,'G',2]]},'Bo\nZoe']],'Join each person to their manager. Then count per manager.','Group by the manager’s id, because names can repeat.',`SELECT m.name
FROM staff m
JOIN staff e ON e.manager_id = m.id
GROUP BY m.id, m.name
HAVING COUNT(*) >= 3
ORDER BY m.name;`,'Managers with at Least 5 Direct Reports'),
p(2,B,'Every student, every subject','Easy','Count how often each student took each exam.','`student`, `subject` and the number. Sorted by student, then by subject.',['Every student appears with every subject, also with 0.'],
 {students:t('name TEXT',['Aki'],['Mia']),subjects:t('subject TEXT',['Art'],['Math']),exams:t('student TEXT, subject TEXT',['Aki','Math'],['Aki','Math'],['Mia','Art'])},'Aki | Art | 0\nAki | Math | 2\nMia | Art | 1\nMia | Math | 0',
 [['No exams yet',{exams:[]},'Aki | Art | 0\nAki | Math | 0\nMia | Art | 0\nMia | Math | 0','COUNT(*) counts the empty row, too. Count a column of exams.']],'First make all combinations. Then look for exams.','`CROSS JOIN` makes the combinations. A `LEFT JOIN` on both columns adds the exams, and `COUNT(e.student)` ignores NULL.',`SELECT s.name, u.subject, COUNT(e.student) AS n
FROM students s
CROSS JOIN subjects u
LEFT JOIN exams e ON e.student = s.name AND e.subject = u.subject
GROUP BY s.name, u.subject
ORDER BY s.name, u.subject;`,'Students and Examinations'),
p(2,B,'Bought together','Medium','Find pairs of products that were in the same order at least twice.','Both products and the number of orders. Most often first, then by the first and second product.',['List each pair once, with the product that comes first in the alphabet on the left.','A product is at most once in an order.'],
 {items:t('order_id INTEGER, product TEXT',[1,'Tea'],[1,'Cup'],[2,'Cup'],[2,'Tea'],[2,'Pan'],[3,'Pan'],[3,'Tea'],[4,'Cup'])},'Cup | Tea | 2\nPan | Tea | 2',
 [['No pair twice',{items:[[1,'A'],[1,'B'],[2,'B'],[2,'C']]},'no rows'],['Three times',{items:[[1,'B'],[1,'A'],[2,'A'],[2,'B'],[3,'A'],[3,'B'],[3,'C'],[4,'C'],[4,'A']]},'A | B | 3\nA | C | 2']],'Join the table to itself on the order. How do you avoid Tea and Tea, and the same pair twice?','`a.product < b.product` leaves out equal products and one of the two directions.',`SELECT a.product, b.product, COUNT(*) AS n
FROM items a
JOIN items b ON b.order_id = a.order_id AND a.product < b.product
GROUP BY a.product, b.product
HAVING COUNT(*) >= 2
ORDER BY n DESC, a.product, b.product;`),
p(2,C,'Confirmed or not','Medium','Calculate which share of each user’s messages was confirmed.','`name` and the share, rounded to 2 places. Sorted by name.',['The share is the confirmed messages divided by all messages.','A user without messages has a share of 0.','`status` is `confirmed` or `expired`.'],
 {users:t('id INTEGER PRIMARY KEY, name TEXT',[1,'Aki'],[2,'Mia'],[3,'Ken']),messages:t('user_id INTEGER, status TEXT',[1,'confirmed'],[1,'expired'],[1,'expired'],[2,'confirmed'])},'Aki | 0.33\nKen | 0\nMia | 1',
 [['No messages',{messages:[]},'Aki | 0\nKen | 0\nMia | 0'],['Two of three',{messages:[[3,'confirmed'],[3,'confirmed'],[3,'expired'],[2,'expired']]},'Aki | 0\nKen | 0.67\nMia | 0','Two whole numbers divide without the part after the point.']],'The average of ones and zeros is a share.','`AVG(CASE … THEN 1.0 ELSE 0 END)` gives the share, also for users without a message, because the left join leaves one row that counts as 0.',`SELECT u.name,
  ROUND(AVG(CASE WHEN m.status = 'confirmed' THEN 1.0 ELSE 0 END), 2) AS share
FROM users u
LEFT JOIN messages m ON m.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.name;`,'Confirmation Rate'),
p(2,C,'Bought every product','Medium','Find customers who bought every product in the shop.','The `customer`, sorted.',['A customer can buy a product several times.','Every product in `sales` is also in `products`.'],
 {products:t('id INTEGER PRIMARY KEY',[1],[2]),sales:t('customer TEXT, product_id INTEGER',['Aki',1],['Mia',2],['Aki',2],['Mia',2],['Ken',1])},'Aki',
 [['One product, twice',{sales:[['Aki',1],['Aki',1]]},'no rows','Count different products.'],['Three products',{products:[[1],[2],[3]],sales:[['Mia',1],['Mia',2],['Mia',3],['Aki',1],['Aki',2]]},'Mia']],'How many different products did each one buy, and how many are there?','Compare the number of different products per customer with the number of rows in `products`.',`SELECT customer
FROM sales
GROUP BY customer
HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM products)
ORDER BY customer;`,'Customers Who Bought All Products'),
p(2,C,'Average price sold','Easy','Calculate the average price at which each product was sold.','`product` and the average, rounded to 2 places. Sorted by product.',['A price is valid from `first_day` to `last_day`, both included.','Two pieces sold count twice as much as one.','A product that was never sold has an average of 0.'],
 {prices:t('product TEXT, first_day TEXT, last_day TEXT, price INTEGER',['Cup','2026-01-01','2026-01-31',5],['Cup','2026-02-01','2026-02-28',20],['Tea','2026-01-01','2026-02-28',3]),sold:t('product TEXT, day TEXT, pieces INTEGER',['Cup','2026-01-31',100],['Cup','2026-02-10',15])},'Cup | 6.96\nTea | 0',
 [['Both products',{sold:[['Cup','2026-02-01',1],['Cup','2026-01-01',1],['Tea','2026-02-28',4]]},'Cup | 12.5\nTea | 3','Divide by the number of pieces, not by the number of rows.']],'The money divided by the pieces. Which price belongs to which sale?','Join on the product and on the day lying between both dates. Then divide the sum of price times pieces by the sum of pieces.',`SELECT p.product,
  COALESCE(ROUND(1.0 * SUM(p.price * s.pieces) / SUM(s.pieces), 2), 0) AS average
FROM prices p
LEFT JOIN sold s ON s.product = p.product AND s.day BETWEEN p.first_day AND p.last_day
GROUP BY p.product
ORDER BY p.product;`,'Average Selling Price'),
p(2,D,'Month by month','Medium','Sum up the payments of each month.','The month such as `2026-01`, the number of payments, the number of approved ones, the total, and the approved total. Sorted by month.',['`state` is `approved` or `declined`.'],
 {payments:t('id INTEGER PRIMARY KEY, day TEXT, state TEXT, amount INTEGER',[1,'2026-01-05','approved',100],[2,'2026-01-20','declined',50],[3,'2026-02-01','approved',30])},'2026-01 | 2 | 1 | 150 | 100\n2026-02 | 1 | 1 | 30 | 30',
 [['Nothing approved',{payments:[[1,'2026-03-05','declined',10]]},'2026-03 | 1 | 0 | 10 | 0','A SUM without ELSE 0 gives NULL here.'],['The same month in two years',{payments:[[1,'2025-01-05','approved',1],[2,'2026-01-05','approved',2]]},'2025-01 | 1 | 1 | 1 | 1\n2026-01 | 1 | 1 | 2 | 2','January of another year is another month.']],'You need normal sums and sums over only some rows, in the same group.','`SUM(CASE WHEN … THEN amount ELSE 0 END)` adds up only the approved ones.',`SELECT substr(day, 1, 7) AS month, COUNT(*),
  SUM(CASE WHEN state = 'approved' THEN 1 ELSE 0 END),
  SUM(amount),
  SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END)
FROM payments
GROUP BY month
ORDER BY month;`,'Monthly Transactions I'),
p(2,D,'Back the next day','Medium','Calculate which share of players came back on the day after their first day.','One row with the share, rounded to 2 places.',['The share is over all players.','Only the day right after the first day counts.','A player has at most one row a day.'],
 {logins:t('player INTEGER, day TEXT',[1,'2026-03-01'],[1,'2026-03-02'],[2,'2026-06-25'],[3,'2026-03-02'],[3,'2026-07-03'])},'0.33',
 [['Two days in a row, but later',{logins:[[1,'2026-01-01'],[1,'2026-01-05'],[1,'2026-01-06'],[2,'2026-01-31'],[2,'2026-02-01']]},'0.5','Only the player’s very first day counts.'],['Nobody came back',{logins:[[1,'2026-01-01'],[2,'2026-01-01']]},'0']],'First find the first day of each player.','Join each first day to a login on the next day. The number found, divided by all players, is the share.',`SELECT ROUND(1.0 * COUNT(l.player) / COUNT(*), 2) AS share
FROM (SELECT player, MIN(day) AS first_day FROM logins GROUP BY player) f
LEFT JOIN logins l ON l.player = f.player AND l.day = date(f.first_day, '+1 day');`,'Game Play Analysis IV'),
p(2,D,'Rows into columns','Easy','Show each shop in one row, with its sales in three months.','`shop`, then the sums for January, February and March. Sorted by shop.',['`month` is 1, 2 or 3.','A month without sales is 0.','A shop can have several rows for a month.'],
 {sales:t('shop TEXT, month INTEGER, amount INTEGER',['North',1,10],['North',3,5],['South',2,7],['North',1,2])},'North | 12 | 0 | 5\nSouth | 0 | 7 | 0',
 [['One shop',{sales:[['East',2,1],['East',2,1]]},'East | 0 | 2 | 0']],'Each column is its own sum over only some rows.','One `SUM(CASE …)` for each month. This is called a pivot.',`SELECT shop,
  SUM(CASE WHEN month = 1 THEN amount ELSE 0 END) AS january,
  SUM(CASE WHEN month = 2 THEN amount ELSE 0 END) AS february,
  SUM(CASE WHEN month = 3 THEN amount ELSE 0 END) AS march
FROM sales
GROUP BY shop
ORDER BY shop;`,'Reformat Department Table'),
p(2,E,'The second highest salary','Medium','Find the second highest salary.','One row with the salary.',['If several people earn the most, the next lower salary is the second highest.','If there is no second salary, return one row with NULL.'],
 {staff:t(staff,[1,'Aki','A',100],[2,'Mia','A',300],[3,'Ken','B',300],[4,'Yui','B',200])},'200',
 [['Everyone earns the same',{staff:[[1,'Aki','A',100],[2,'Mia','A',100]]},'NULL','You need a row with NULL, not an empty result.'],['One person',{staff:[[1,'Aki','A',5]]},'NULL']],'It is the highest of all salaries that are lower than the highest.','`MAX` over the salaries below the maximum also handles equal salaries, and returns NULL if there are none.',`SELECT MAX(salary)
FROM staff
WHERE salary < (SELECT MAX(salary) FROM staff);`,'Second Highest Salary'),
p(2,E,'Best paid in each team','Medium','Find the people with the highest salary in their team.','`team`, `name` and `salary`. Sorted by team, then by name.',['If several people share the highest salary, show them all.'],
 {staff:t(staff,[1,'Aki','Web',70],[2,'Mia','Web',90],[3,'Ken','Data',80],[4,'Yui','Web',90])},'Data | Ken | 80\nWeb | Mia | 90\nWeb | Yui | 90',
 [['The best of one team is average in another',{staff:[[1,'Aki','Web',70],[2,'Mia','Web',90],[3,'Ken','Data',70]]},'Data | Ken | 70\nWeb | Mia | 90','Compare with the maximum of the same team.']],'GROUP BY gives the highest salary, but not who has it.','For each person, ask for the highest salary of their own team. A window function works, too.',`SELECT team, name, salary
FROM staff s
WHERE salary = (SELECT MAX(salary) FROM staff WHERE team = s.team)
ORDER BY team, name;`,'Department Highest Salary'),
p(2,E,'The price on a day','Medium','Find the price of every product on March 10.','`product` and the price, sorted by product.',['The table holds changes. A price is valid from its day on, until the next change.','The day is `2026-03-10`. A change on that day already counts.','Before its first change, every product costs 10.'],
 {changes:t('product TEXT, day TEXT, price INTEGER',['Cup','2026-03-01',20],['Cup','2026-03-08',25],['Tea','2026-03-12',30],['Cup','2026-03-15',40])},'Cup | 25\nTea | 10',
 [['A change on the day itself',{changes:[['Pan','2026-03-10',7],['Pan','2026-03-02',99]]},'Pan | 7']],'For each product, you want the last change that isn’t after the day.','Sort the changes up to that day downwards, and take the first. `COALESCE` adds the 10.',`SELECT product, COALESCE((
    SELECT price FROM changes c
    WHERE c.product = p.product AND c.day <= '2026-03-10'
    ORDER BY c.day DESC
    LIMIT 1
  ), 10) AS price
FROM (SELECT DISTINCT product FROM changes) p
ORDER BY product;`,'Product Price at a Given Date'),
p(2,F,'The latest order of each customer','Medium','Show the latest order of each customer.','`customer`, the order’s `id` and `amount`. Sorted by customer.',['If a customer has two orders on the latest day, take the one with the larger id.'],
 {orders:t('id INTEGER PRIMARY KEY, customer TEXT, day TEXT, amount INTEGER',[1,'Aki','2026-01-05',10],[2,'Mia','2026-01-06',20],[3,'Aki','2026-02-01',30],[4,'Mia','2026-01-06',40])},'Aki | 3 | 30\nMia | 4 | 40',
 [['A larger id on an earlier day',{orders:[[1,'Aki','2026-05-01',1],[2,'Aki','2026-04-01',2]]},'Aki | 1 | 1','The latest day counts first, then the id.']],'Number the orders of each customer so that the one you want is number 1.','`ROW_NUMBER` in an inner query, then keep number 1 outside. This is one of the most useful patterns in SQL.',`SELECT customer, id, amount
FROM (
  SELECT customer, id, amount,
    ROW_NUMBER() OVER (PARTITION BY customer ORDER BY day DESC, id DESC) AS n
  FROM orders
) AS numbered
WHERE n = 1
ORDER BY customer;`),
p(2,F,'Change since last month','Medium','Show how the sales changed from one month to the next.','`month`, `total` and the difference to the row before. Sorted by month.',['The first month has NULL as its difference.','No months are missing.'],
 {months:t('month TEXT, total INTEGER',['2026-02',120],['2026-01',100],['2026-03',90])},'2026-01 | 100 | NULL\n2026-02 | 120 | 20\n2026-03 | 90 | -30',
 [['Over New Year',{months:[['2026-01',5],['2025-12',7]]},'2025-12 | 7 | NULL\n2026-01 | 5 | -2'],['One month',{months:[['2026-01',5]]},'2026-01 | 5 | NULL']],'There is a window function that looks at the row before.','`LAG(total)` is the total of the previous row, in the order you give it.',`SELECT month, total,
  total - LAG(total) OVER (ORDER BY month) AS difference
FROM months
ORDER BY month;`),
p(2,F,'Three-day average','Medium','Smooth the daily sales with an average over three days.','`day` and the average of that day and the two before, rounded to 2 places. Sorted by day.',['There can be several sales a day. Add them up first.','Start with the third day, because earlier days don’t have two days before them.','There is a sale on every day.'],
 {sales:t('id INTEGER PRIMARY KEY, day TEXT, amount INTEGER',[1,'2026-01-01',10],[2,'2026-01-02',20],[3,'2026-01-03',30],[4,'2026-01-03',6],[5,'2026-01-04',1])},'2026-01-03 | 22\n2026-01-04 | 19',
 [['Only two days',{sales:[[1,'2026-01-01',1],[2,'2026-01-02',2]]},'no rows'],['Many sales on the first day',{sales:[[1,'2026-01-01',1],[2,'2026-01-01',1],[3,'2026-01-01',1],[4,'2026-01-02',5],[5,'2026-01-03',5]]},'2026-01-03 | 4.33','A window over sales isn’t a window over days.']],'First one row for each day. Then a window of three rows.','`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` is the window. `ROW_NUMBER` tells you which days have two before them.',`WITH days AS (
  SELECT day, SUM(amount) AS total FROM sales GROUP BY day
), windows AS (
  SELECT day,
    AVG(total) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS average,
    ROW_NUMBER() OVER (ORDER BY day) AS n
  FROM days
)
SELECT day, ROUND(average, 2)
FROM windows
WHERE n >= 3
ORDER BY day;`,'Restaurant Growth'),
p(2,G,'Everyone under a manager','Medium','List everyone who works under Aki, directly or not.','`name` and the level below Aki. Sorted by level, then by name.',['Aki’s id is 1. People led by Aki directly have level 1.','Aki isn’t in the list.','The tree can be any number of levels deep.'],
 {staff:t('id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER',[1,'Aki',null],[2,'Mia',1],[3,'Ken',2],[4,'Yui',1],[5,'Tom',3],[6,'Zoe',null])},'Mia | 1\nYui | 1\nKen | 2\nTom | 3',
 [['Nobody',{staff:[[1,'Aki',null],[2,'Mia',null]]},'no rows'],['Five levels',{staff:[[1,'Aki',null],[2,'B',1],[3,'C',2],[4,'D',3],[5,'E',4],[6,'F',5]]},'B | 1\nC | 2\nD | 3\nE | 4\nF | 5','A fixed number of joins only reaches a fixed depth.']],'Start with the people led by Aki. Then add the people led by them, again and again.','A recursive `WITH`: the first part finds level 1, and the second joins the staff to the people found so far.',`WITH RECURSIVE below(id, name, level) AS (
  SELECT id, name, 1 FROM staff WHERE manager_id = 1
  UNION ALL
  SELECT s.id, s.name, b.level + 1
  FROM staff s
  JOIN below b ON s.manager_id = b.id
)
SELECT name, level FROM below
ORDER BY level, name;`),
p(2,G,'New and returning customers','Medium','Count the new and the returning customers of each month.','The month, the number of new customers, and the number of returning ones. Sorted by month.',['A customer is new in the month of their first order.','In every later month with an order, they are returning.','Count each customer once a month.'],
 {orders:t('customer TEXT, day TEXT',['Aki','2026-01-03'],['Aki','2026-01-20'],['Mia','2026-02-01'],['Aki','2026-02-11'],['Aki','2026-03-01'],['Mia','2026-03-02'])},'2026-01 | 1 | 0\n2026-02 | 1 | 1\n2026-03 | 0 | 2',
 [['Twice in the first month',{orders:[['Ken','2026-05-01'],['Ken','2026-05-02'],['Ken','2026-05-03']]},'2026-05 | 1 | 0','Three orders are still one customer.']],'Two steps: one row per customer and month, and the first month of each customer.','`DISTINCT` gives each customer once a month. Comparing with the first month tells new from returning.',`WITH active AS (
  SELECT DISTINCT customer, substr(day, 1, 7) AS month FROM orders
), firsts AS (
  SELECT customer, MIN(month) AS first_month FROM active GROUP BY customer
)
SELECT a.month,
  SUM(CASE WHEN a.month = f.first_month THEN 1 ELSE 0 END) AS new_ones,
  SUM(CASE WHEN a.month > f.first_month THEN 1 ELSE 0 END) AS returning_ones
FROM active a
JOIN firsts f ON f.customer = a.customer
GROUP BY a.month
ORDER BY a.month;`),
p(2,G,'From visit to purchase','Medium','Count how many users reach each step on the way to a purchase.','One row with three numbers: users who visited, who then used the cart, and who then paid.',['`step` is `visit`, `cart` or `pay`. `minute` says when it happened.','A cart counts only after the user’s first visit, and a payment only after such a cart.','Count each user once for each step.'],
 {events:t('user_id INTEGER, step TEXT, minute INTEGER',[1,'visit',1],[1,'cart',5],[1,'pay',9],[2,'visit',2],[2,'cart',3],[3,'visit',4],[3,'pay',6])},'3 | 2 | 1',
 [['In the wrong order',{events:[[1,'cart',1],[1,'visit',2],[1,'pay',3],[2,'pay',1],[2,'visit',2],[2,'cart',3]]},'2 | 1 | 0','The time matters, not only that the step exists.'],['A second cart',{events:[[1,'cart',1],[1,'visit',2],[1,'cart',3],[1,'cart',4],[1,'pay',5]]},'1 | 1 | 1']],'One step for each stage: first visit, then the first cart after it, then the payment after that.','Each `WITH` step keeps one row per user with the earliest time, so the next one can ask for something later.',`WITH visits AS (
  SELECT user_id, MIN(minute) AS minute FROM events
  WHERE step = 'visit' GROUP BY user_id
), carts AS (
  SELECT e.user_id, MIN(e.minute) AS minute
  FROM events e JOIN visits v ON v.user_id = e.user_id AND e.minute > v.minute
  WHERE e.step = 'cart' GROUP BY e.user_id
), paid AS (
  SELECT DISTINCT e.user_id
  FROM events e JOIN carts c ON c.user_id = e.user_id AND e.minute > c.minute
  WHERE e.step = 'pay'
)
SELECT (SELECT COUNT(*) FROM visits), (SELECT COUNT(*) FROM carts), (SELECT COUNT(*) FROM paid);`),
// ---- Stage 3: mixed practice. The skill isn't named until it is solved.
p(3,D,'Swap the seats','Medium','Swap the students on seats 1 and 2, on 3 and 4, and so on.','The seat and the student who sits there afterwards. Sorted by seat.',['Seats are numbered 1, 2, 3 and so on, without gaps.','If the number of students is odd, the last one stays.'],
 {seats:t('seat INTEGER PRIMARY KEY, student TEXT',[1,'Aki'],[2,'Mia'],[3,'Ken'],[4,'Yui'],[5,'Tom'])},'1 | Mia\n2 | Aki\n3 | Yui\n4 | Ken\n5 | Tom',
 [['One student',{seats:[[1,'Aki']]},'1 | Aki'],['Four students',{seats:[[1,'A'],[2,'B'],[3,'C'],[4,'D']]},'1 | B\n2 | A\n3 | D\n4 | C']],'Don’t move the students. Calculate a new seat number for each one.','Even seats go one down and odd ones one up, except when the last seat is odd.',`SELECT CASE
    WHEN seat % 2 = 0 THEN seat - 1
    WHEN seat = (SELECT MAX(seat) FROM seats) THEN seat
    ELSE seat + 1 END AS new_seat, student
FROM seats
ORDER BY new_seat;`,'Exchange Seats'),
p(3,G,'Two winners','Medium','Find the busiest reviewer, and the film with the best rating.','Two rows. First the reviewer with the most ratings, then the film with the highest average.',['If several are equal, take the first in the alphabet.','A reviewer and a film may have the same name. Both rows still have to appear.'],
 {ratings:t('reviewer TEXT, film TEXT, stars INTEGER',['Mia','Rain',5],['Mia','Snow',3],['Aki','Rain',4],['Aki','Snow',2],['Ken','Snow',5])},'Aki\nRain',
 [['The same name',{ratings:[['Up','Up',5]]},'Up\nUp','UNION removes equal rows. UNION ALL keeps them.'],['The average decides, not the sum',{ratings:[['A','X',3],['A','Y',3],['B','X',3],['B','Z',5]]},'A\nZ']],'Two separate questions. How do you put two results below each other?','Solve each one with its own `ORDER BY` and `LIMIT` in a `WITH` step, then combine them with `UNION ALL`.',`WITH busiest AS (
  SELECT reviewer FROM ratings
  GROUP BY reviewer ORDER BY COUNT(*) DESC, reviewer LIMIT 1
), best AS (
  SELECT film FROM ratings
  GROUP BY film ORDER BY AVG(stars) DESC, film LIMIT 1
)
SELECT reviewer FROM busiest
UNION ALL
SELECT film FROM best;`,'Movie Rating'),
p(3,C,'Most friends','Medium','Find the person with the most friends.','The person and the number of friends.',['Each row is one friendship. It counts for both people.','No friendship is listed twice.','If several are equal, take the smallest number.'],
 {friends:t('asked INTEGER, accepted INTEGER',[1,2],[1,3],[2,3],[3,4])},'3 | 3',
 [['Always on the right side',{friends:[[1,9],[2,9],[3,9],[1,2]]},'9 | 3','A person can be in either column.'],['Equal',{friends:[[5,4]]},'4 | 1']],'A person can be in either column. Can you bring both into one?','`UNION ALL` puts both columns below each other. After that, it is a normal count.',`SELECT person, COUNT(*) AS n
FROM (
  SELECT asked AS person FROM friends
  UNION ALL
  SELECT accepted FROM friends
) AS both_sides
GROUP BY person
ORDER BY n DESC, person
LIMIT 1;`,'Friend Requests II: Who Has the Most Friends'),
p(3,E,'Shared value, own place','Medium','Add up the 2026 values of certain insurance policies.','One row with the sum.',['A policy counts if its 2025 value is the same as that of at least one other policy.','It also has to be the only policy at its place. A place is `x` and `y` together.','There is always at least one that counts.'],
 {policies:t('id INTEGER PRIMARY KEY, v2025 INTEGER, v2026 INTEGER, x INTEGER, y INTEGER',[1,10,5,10,10],[2,20,20,20,20],[3,10,30,20,20],[4,10,40,40,40])},'45',
 [['The same x, another y',{policies:[[1,7,1,1,1],[2,7,2,1,2],[3,8,4,3,3]]},'3','The place is both numbers together.']],'Two separate conditions. Each one looks at other rows.','One condition checks a group by value, the other a group by place. Window counts work, too.',`SELECT SUM(v2026)
FROM policies p
WHERE EXISTS (SELECT 1 FROM policies o WHERE o.v2025 = p.v2025 AND o.id <> p.id)
  AND NOT EXISTS (SELECT 1 FROM policies o WHERE o.x = p.x AND o.y = p.y AND o.id <> p.id);`,'Investments in 2016'),
p(3,F,'The last one on the bus','Medium','Find the last person who fits on the bus.','The `name`.',['People get on in the order of `turn`.','Together they may weigh at most 1000. As soon as someone doesn’t fit, nobody else gets on.','The first person always fits.'],
 {line:t('name TEXT, weight INTEGER, turn INTEGER',['Aki',250,1],['Mia',350,2],['Ken',400,3],['Yui',200,4],['Tom',175,5])},'Ken',
 [['Everyone fits',{line:[['A',10,2],['B',10,1]]},'A'],['A light one after a heavy one',{line:[['A',600,1],['B',500,2],['C',100,3]]},'A']],'After each person, how much weight is on the bus?','A running total, then the last row that is still at most 1000.',`SELECT name
FROM (
  SELECT name, turn, SUM(weight) OVER (ORDER BY turn) AS total FROM line
) AS filled
WHERE total <= 1000
ORDER BY turn DESC
LIMIT 1;`,'Last Person to Fit in the Bus'),
p(3,F,'Three in a row','Medium','Find numbers that appear at least three times in a row.','Each number once, sorted.',['“In a row” means by `id`. The ids have no gaps.'],
 {log:t('id INTEGER PRIMARY KEY, n INTEGER',[1,1],[2,1],[3,1],[4,2],[5,1],[6,2],[7,2])},'1',
 [['Four in a row',{log:[[1,5],[2,5],[3,5],[4,5]]},'5','A longer row still gives the number once.'],['Often, but not in a row',{log:[[1,3],[2,3],[3,4],[4,3],[5,3]]},'no rows']],'For each row, what are the two rows before it?','`LAG(n, 1)` and `LAG(n, 2)` bring the two rows before into the same row. Then all three have to be equal.',`SELECT DISTINCT n
FROM (
  SELECT n, LAG(n, 1) OVER (ORDER BY id) AS one, LAG(n, 2) OVER (ORDER BY id) AS two FROM log
) AS near
WHERE n = one AND n = two
ORDER BY n;`,'Consecutive Numbers'),
p(3,E,'First orders on time','Medium','Calculate how many first orders were wanted on the same day.','One row with the percentage, rounded to 2 places.',['Look only at the first order of each customer. A customer has at most one order a day.','It counts if `wanted` is the same day as `ordered`.'],
 {orders:t('id INTEGER PRIMARY KEY, customer INTEGER, ordered TEXT, wanted TEXT',[1,1,'2026-08-01','2026-08-02'],[2,2,'2026-08-02','2026-08-02'],[3,1,'2026-08-11','2026-08-12'],[4,3,'2026-08-24','2026-08-24'],[5,3,'2026-08-21','2026-08-22'])},'33.33',
 [['Only later orders were on time',{orders:[[1,1,'2026-01-01','2026-01-09'],[2,1,'2026-01-02','2026-01-02']]},'0','Leave out all orders after the first one.'],['All on time',{orders:[[1,1,'2026-01-01','2026-01-01'],[2,2,'2026-01-02','2026-01-02']]},'100']],'Which rows are first orders? After that, it is a share.','Keep the rows whose day is the customer’s earliest, then average ones and zeros and multiply by 100.',`SELECT ROUND(100.0 * AVG(CASE WHEN ordered = wanted THEN 1 ELSE 0 END), 2)
FROM orders o
WHERE ordered = (SELECT MIN(ordered) FROM orders WHERE customer = o.customer);`,'Immediate Food Delivery II'),
p(3,B,'Salary groups','Medium','Count the accounts in each income group.','The group and the number, in the order `low`, `middle`, `high`.',['Below 20 is `low`, above 50 is `high`, and the rest is `middle`.','All three groups appear, also with 0.'],
 {accounts:t('id INTEGER PRIMARY KEY, income INTEGER',[1,10],[2,87],[3,15],[4,60])},'low | 2\nmiddle | 0\nhigh | 2',
 [['No accounts',{accounts:[]},'low | 0\nmiddle | 0\nhigh | 0','A group without rows doesn’t appear in GROUP BY.'],['At the limits',{accounts:[[1,20],[2,50],[3,19],[4,51]]},'low | 1\nmiddle | 2\nhigh | 1']],'The data can’t tell you about a group that has no rows. Where else could the names come from?','Make a small table with the three groups and their limits, and left join the accounts to it.',`WITH ranges(place, name, low, high) AS (
  VALUES (1, 'low', -1000000, 19), (2, 'middle', 20, 50), (3, 'high', 51, 1000000000)
)
SELECT r.name, COUNT(a.id)
FROM ranges r
LEFT JOIN accounts a ON a.income BETWEEN r.low AND r.high
GROUP BY r.place, r.name
ORDER BY r.place;`,'Count Salary Categories'),
p(3,B,'Free rooms','Medium','Find rooms that are free from March 10 to March 15.','The room’s `name`, sorted.',['The visit starts on `2026-03-10` and ends on `2026-03-15`.','A booking may end on the day the visit starts, or start on the day it ends.','A room without bookings is free.'],
 {rooms:t('id INTEGER PRIMARY KEY, name TEXT',[1,'Blue'],[2,'Red'],[3,'Green']),bookings:t('room_id INTEGER, first_day TEXT, last_day TEXT',[1,'2026-03-05','2026-03-10'],[1,'2026-03-15','2026-03-17'],[2,'2026-03-14','2026-03-16'],[2,'2026-01-01','2026-01-05'])},'Blue\nGreen',
 [['A long booking',{bookings:[[3,'2026-01-01','2026-12-31']]},'Blue\nRed'],['No bookings',{bookings:[]},'Blue\nGreen\nRed']],'It is easier to say when a room isn’t free.','Look for an overlapping booking, and keep the rooms without one. One harmless booking isn’t enough to call a room free.',`SELECT r.name
FROM rooms r
LEFT JOIN bookings b ON b.room_id = r.id
  AND b.first_day < '2026-03-15' AND b.last_day > '2026-03-10'
WHERE b.room_id IS NULL
ORDER BY r.name;`),
p(3,A,'Keep one of each','Easy','Delete rows so that each email address is left only once.','Nothing. Write a `DELETE`. We look at the table afterwards.',['Of equal addresses, keep the row with the smallest id.'],
 {users:t('id INTEGER PRIMARY KEY, email TEXT',[1,'a@x.com'],[2,'b@x.com'],[3,'a@x.com'],[4,'a@x.com'])},'1 | a@x.com\n2 | b@x.com',
 [['No repeats',{users:[[1,'a@x.com'],[2,'b@x.com']]},'1 | a@x.com\n2 | b@x.com'],['Mixed ids',{users:[[9,'a@x.com'],[5,'b@x.com'],[7,'a@x.com'],[6,'b@x.com']]},'5 | b@x.com\n7 | a@x.com']],'Which ids do you want to keep? Delete the others.','The smallest id of each address stays. In real life, run it as a `SELECT` first.',`DELETE FROM users
WHERE id NOT IN (
  SELECT MIN(id) FROM users GROUP BY email
);`,'Delete Duplicate Emails','SELECT id, email FROM users ORDER BY id;'),
// ---- Stage 4: hard
p(4,F,'Top three salaries in each team','Hard','Find the people with one of the three highest salaries in their team.','`team`, `name` and `salary`. Sorted by team, then from high to low, then by name.',['The three highest different salaries count. Everyone who earns one of them is in the list.'],
 {staff:t(staff,[1,'Aki','Web',85],[2,'Mia','Data',80],[3,'Ken','Data',60],[4,'Yui','Web',90],[5,'Tom','Web',69],[6,'Zoe','Web',85],[7,'Bo','Web',70])},'Data | Mia | 80\nData | Ken | 60\nWeb | Yui | 90\nWeb | Aki | 85\nWeb | Zoe | 85\nWeb | Bo | 70',
 [['Three at the top',{staff:[[1,'A','T',9],[2,'B','T',9],[3,'C','T',9],[4,'D','T',8],[5,'E','T',7],[6,'F','T',6]]},'T | A | 9\nT | B | 9\nT | C | 9\nT | D | 8\nT | E | 7','ROW_NUMBER and RANK count people. You want to count different salaries.']],'You need places that don’t skip after equal salaries.','`DENSE_RANK` per team in an inner query, then keep places 1 to 3.',`SELECT team, name, salary
FROM (
  SELECT team, name, salary,
    DENSE_RANK() OVER (PARTITION BY team ORDER BY salary DESC) AS place
  FROM staff
) AS ranked
WHERE place <= 3
ORDER BY team, salary DESC, name;`,'Department Top Three Salaries'),
p(4,F,'The longest streak','Hard','Find how many days in a row each person studied at most.','`name` and the length of the longest streak, sorted by name.',['Several rows can be from the same day. They count as one day.'],
 {study:t('name TEXT, day TEXT',['Aki','2026-01-01'],['Aki','2026-01-02'],['Aki','2026-01-02'],['Aki','2026-01-03'],['Aki','2026-01-07'],['Mia','2026-01-31'],['Mia','2026-02-01'],['Mia','2026-02-05'])},'Aki | 3\nMia | 2',
 [['Single days',{study:[['Ken','2026-01-01'],['Ken','2026-01-03']]},'Ken | 1'],['The second streak is longer',{study:[['Yui','2026-01-01'],['Yui','2026-01-02'],['Yui','2026-03-01'],['Yui','2026-03-02'],['Yui','2026-03-03'],['Yui','2026-03-04']]},'Yui | 4']],'Number the days of each person. In a streak, the day and its number grow together. What stays the same?','The day minus its number is the same for all days of a streak, so you can group by it. This is called “gaps and islands”.',`WITH days AS (
  SELECT DISTINCT name, day FROM study
), marked AS (
  SELECT name, julianday(day) - ROW_NUMBER() OVER (PARTITION BY name ORDER BY day) AS streak
  FROM days
), lengths AS (
  SELECT name, COUNT(*) AS n FROM marked GROUP BY name, streak
)
SELECT name, MAX(n) FROM lengths
GROUP BY name
ORDER BY name;`),
p(4,F,'The salary in the middle','Hard','Find the median salary of each team.','`team` and the median, sorted by team.',['Sort the salaries of a team. The median is the one in the middle.','With an even number of people, it is the average of the two in the middle.'],
 {staff:t(staff,[1,'Aki','Web',10],[2,'Mia','Web',50],[3,'Ken','Web',20],[4,'Yui','Data',30],[5,'Tom','Data',41])},'Data | 35.5\nWeb | 20',
 [['Equal salaries',{staff:[[1,'A','T',5],[2,'B','T',5],[3,'C','T',5],[4,'D','T',9]]},'T | 5'],['One person',{staff:[[1,'A','T',7]]},'T | 7']],'If you know each person’s position and the number of people, which positions are in the middle?','For n people, the middle is at (n + 1) / 2 and (n + 2) / 2, without the part after the point. For an odd n, both are the same.',`SELECT team, AVG(salary)
FROM (
  SELECT team, salary,
    ROW_NUMBER() OVER (PARTITION BY team ORDER BY salary) AS place,
    COUNT(*) OVER (PARTITION BY team) AS n
  FROM staff
) AS placed
WHERE place IN ((n + 1) / 2, (n + 2) / 2)
GROUP BY team
ORDER BY team;`),
p(4,F,'Busy days in a row','Hard','Find days in a run of at least three busy days.','`id`, `day` and `people`, sorted by id.',['A day is busy with at least 100 people.','“In a row” means by `id`. Ids can be missing, and then the run is broken.','List every day of such a run.'],
 {visits:t('id INTEGER PRIMARY KEY, day TEXT, people INTEGER',[1,'2026-01-01',10],[2,'2026-01-02',109],[3,'2026-01-03',150],[4,'2026-01-04',99],[5,'2026-01-05',145],[6,'2026-01-06',1455],[7,'2026-01-07',199],[8,'2026-01-09',188])},'5 | 2026-01-05 | 145\n6 | 2026-01-06 | 1455\n7 | 2026-01-07 | 199\n8 | 2026-01-09 | 188',
 [['A missing id',{visits:[[1,'2026-01-01',100],[2,'2026-01-02',100],[4,'2026-01-03',100],[5,'2026-01-04',100]]},'no rows'],['Exactly three',{visits:[[1,'2026-01-01',100],[2,'2026-01-02',100],[3,'2026-01-03',100]]},'1 | 2026-01-01 | 100\n2 | 2026-01-02 | 100\n3 | 2026-01-03 | 100']],'Take only the busy days first. Then the id minus its place is the same within a run.','“Gaps and islands” again: mark each run, count its rows in a window, and keep the long ones.',`WITH busy AS (
  SELECT id, day, people, id - ROW_NUMBER() OVER (ORDER BY id) AS run
  FROM visits WHERE people >= 100
), counted AS (
  SELECT id, day, people, COUNT(*) OVER (PARTITION BY run) AS n FROM busy
)
SELECT id, day, people FROM counted
WHERE n >= 3
ORDER BY id;`,'Human Traffic of Stadium'),
p(4,D,'Cancelled rides','Hard','Calculate the share of cancelled rides for each day.','`day` and the share, rounded to 2 places. Sorted by day.',['Leave out a ride if the client or the driver is banned.','`status` is `done`, `cancelled by client` or `cancelled by driver`.','A day on which no ride is left isn’t in the list.'],
 {users:t('id INTEGER PRIMARY KEY, banned TEXT',[1,'no'],[2,'yes'],[3,'no'],[10,'no'],[11,'no']),rides:t('id INTEGER PRIMARY KEY, client_id INTEGER, driver_id INTEGER, status TEXT, day TEXT',[1,1,10,'done','2026-10-01'],[2,2,11,'cancelled by driver','2026-10-01'],[3,3,10,'cancelled by client','2026-10-01'],[4,3,11,'done','2026-10-02'],[5,1,11,'done','2026-10-01'])},'2026-10-01 | 0.33\n2026-10-02 | 0',
 [['A banned driver',{users:[[1,'no'],[10,'yes'],[11,'no']],rides:[[1,1,10,'cancelled by driver','2026-01-01'],[2,1,11,'cancelled by driver','2026-01-02']]},'2026-01-02 | 1','Check both people of the ride.']],'You need the users table twice. After that, it is a share per day.','Join the users once as the client and once as the driver, and average ones and zeros per day.',`SELECT r.day,
  ROUND(AVG(CASE WHEN r.status LIKE 'cancelled%' THEN 1.0 ELSE 0 END), 2) AS share
FROM rides r
JOIN users c ON c.id = r.client_id AND c.banned = 'no'
JOIN users d ON d.id = r.driver_id AND d.banned = 'no'
GROUP BY r.day
ORDER BY r.day;`,'Trips and Users'),
p(4,G,'Who came back','Hard','Show how many customers of each starting month came back later.','The starting month, the number of months later, and the number of customers. Sorted by month, then by the months later.',['A customer’s starting month is the month of their first order.','0 months later is the starting month itself.','Leave out combinations without customers. Count each customer once.'],
 {orders:t('customer TEXT, day TEXT',['Aki','2025-12-03'],['Mia','2025-12-20'],['Aki','2026-01-05'],['Aki','2026-01-09'],['Ken','2026-01-31'],['Mia','2026-02-01'])},'2025-12 | 0 | 2\n2025-12 | 1 | 1\n2025-12 | 2 | 1\n2026-01 | 0 | 1',
 [['More than a year later',{orders:[['Aki','2024-11-30'],['Aki','2026-01-01']]},'2024-11 | 0 | 1\n2024-11 | 14 | 1','Use the year, too: 12 months for each one.']],'Turn each month into one number, so that you can subtract.','Year times 12 plus the month is a number without jumps at New Year. The rest is one step for the starts and one for the counting.',`WITH active AS (
  SELECT DISTINCT customer, substr(day, 1, 7) AS month,
    substr(day, 1, 4) * 12 + substr(day, 6, 2) AS number
  FROM orders
), starts AS (
  SELECT customer, MIN(month) AS month, MIN(number) AS number FROM active GROUP BY customer
)
SELECT s.month, a.number - s.number AS later, COUNT(*)
FROM active a
JOIN starts s ON s.customer = a.customer
GROUP BY s.month, later
ORDER BY s.month, later;`),
p(4,G,'Visits to a website','Hard','Count how many visits each user made.','`user_id` and the number of visits, sorted by user.',['Each row is one click. `minute` says when it was.','A new visit starts when there was no click for more than 30 minutes.','The first click always starts a visit.'],
 {clicks:t('user_id INTEGER, minute INTEGER',[1,0],[1,10],[1,41],[1,200],[2,5],[2,35])},'1 | 3\n2 | 1',
 [['Exactly 30 and 31 minutes',{clicks:[[1,0],[1,30],[1,61]]},'1 | 2'],['Many clicks, not in order',{clicks:[[3,100],[3,0],[3,20],[3,50],[3,75]]},'3 | 1','Compare with the click before, not with the first one.']],'For each click, how long ago was the one before? Which clicks start a visit?','`LAG` finds the click before. A click with none before it, or a large gap, starts a visit. Then add up the starts.',`WITH gaps AS (
  SELECT user_id, minute - LAG(minute) OVER (PARTITION BY user_id ORDER BY minute) AS gap
  FROM clicks
)
SELECT user_id, SUM(CASE WHEN gap IS NULL OR gap > 30 THEN 1 ELSE 0 END) AS visits
FROM gaps
GROUP BY user_id
ORDER BY user_id;`),
p(4,B,'How many rooms','Hard','Find how many meeting rooms are needed.','One row with the number.',['Two meetings that overlap need two rooms.','A meeting may start in the minute another one ends, in the same room.','There is at least one meeting.'],
 {meetings:t('id INTEGER PRIMARY KEY, starts INTEGER, ends INTEGER',[1,0,30],[2,5,10],[3,15,20],[4,18,25])},'3',
 [['One after the other',{meetings:[[1,0,10],[2,10,20],[3,20,30]]},'1','The end itself is already free.'],['All at once',{meetings:[[1,1,9],[2,1,9],[3,1,9],[4,2,3]]},'4']],'The number of meetings only grows when one starts. So it is enough to look at the starts.','For each start, count the meetings that are running at that moment. The largest number is the answer.',`SELECT MAX(n)
FROM (
  SELECT m.id, COUNT(*) AS n
  FROM meetings m
  JOIN meetings o ON o.starts <= m.starts AND o.ends > m.starts
  GROUP BY m.id
) AS running;`)
];
