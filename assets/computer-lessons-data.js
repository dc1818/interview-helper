// Operating systems and computer science basics, for the interview topics. Written for this site.
import {q,py,code,lesson} from './lesson-parts.js';
const book='https://pages.cs.wisc.edu/~remzi/OSTEP/',docs='https://docs.python.org/3/',ostep=(name,file)=>[name+', in the free book Operating Systems: Three Easy Pieces',book+file+'.pdf'];
export const systemLessons=[
lesson('Processes And Threads','System','“What is the difference between a process and a thread?” is the most common operating systems question.',
 [['process','a running program with its own memory'],['thread','one line of work inside a process. All threads of a process share its memory'],['kernel','the core of the operating system. It controls memory, devices and who may run'],['PID','the number of a process']],
 [ostep('processes','cpu-intro'),ostep('threads','threads-intro')],[
 q('A program is a file. When you start it, the operating system makes a process: it loads the code and gives it memory of its own.','You start the same program twice. What do you have?',['One process with two programs','Two processes, each with its own memory','One process with twice the memory'],1,'They run the same code, but neither can see the other’s variables.'),
 q('A process has at least one thread, and can have many. Threads share the memory of the process: its global data, its objects and its open files. Each has its own stack, for its own function calls.','What do two threads of one process not share?',['The global variables of the program','The files that the program has opened','The local variables of a running function'],2,'These are on the stack, and each thread has its own.'),
 q('Because processes are separate, one can crash without taking the others along. Threads don’t have this protection.','Why do browsers run different sites in different processes?',['A crash or attack in one site can’t reach the others so easily','Several processes together need less memory than one','Threads can’t show pictures and play sounds at the same time'],0,'It is called isolation. The price is more memory.'),
 q('Threads can use shared data directly, but have to take care not to disturb each other. Processes have to send messages, for example through a pipe or a socket.','Four workers need the same large table in memory. What speaks for threads?',['They can’t go wrong','They can all read one copy','They start on different computers'],1,'Processes would each need a copy, or shared memory that you set up yourself. Threads are also quicker to start.')],
 code('Work out what a process sees after several threads wrote to its memory.',['Finish `value(writes, process, name)`.','Each write is `[process, thread, name, value]`, in the order in which it happened.','Return the last value that any thread of this process wrote to `name`.','Writes by other processes don’t count, even if the name is the same.','If there is none, return `None`.'],
`value([[1, 'a', 'x', 5], [1, 'b', 'x', 7]], 1, 'x')  # 7
value([[1, 'a', 'x', 5]], 2, 'x')  # None`,
`def value(writes, process, name):
    pass`,'Go through the writes and remember the newest one that fits. Do you need the thread at all?',
 [['Two threads share',[[[1,'a','x',5],[1,'b','x',7]],1,'x'],7],['Processes don’t',[[[1,'a','x',5],[2,'a','x',9]],1,'x'],5],['Another name',[[[1,'a','y',5]],1,'x'],null],['Zero is a value',[[[3,'a','x',4],[3,'b','x',0]],3,'x'],0]],
`def value(writes, process, name):
    result = None
    for owner, thread, key, new in writes:
        if owner == process and key == name:
            result = new
    return result`),
 'What is the difference between a process and a thread?','A process is a running program with its own memory. A thread is a line of work inside a process, and all threads of a process share its memory, while each has its own stack. Threads are quicker to start and share data easily, but they need locks, and one crash can end the whole process. Processes are isolated, but cost more memory and have to send messages.'),

lesson('How The CPU Is Shared','System','A laptop runs hundreds of programs on a few processor cores. How does that work?',
 [['core','a part of the processor that runs one thread at a time'],['scheduler','the part of the kernel that decides who runs next'],['context switch','saving one thread’s state and loading another’s'],['system call','a request from a program to the kernel, for example to read a file'],['time slice','how long a thread may run before it is another one’s turn']],
 [ostep('how the kernel stays in control','cpu-mechanisms'),ostep('scheduling','cpu-sched')],[
 q('A core runs one thread at a time. The scheduler switches between threads so quickly that they all seem to run at once.','One core, two threads. What is this called?',['Concurrency: both make progress, taking turns','Parallelism: both run at the same moment','Neither'],0,'Parallelism needs two cores. This difference is a favorite follow-up question.'),
 q('In a context switch, the kernel saves the registers of one thread and loads those of another. The processor’s caches then hold the wrong data for a while.','What happens if time slices are extremely short?',['Every program gets finished sooner','Nothing, as switching costs no time','Much of the time goes into switching'],2,'Short slices react quickly, long ones waste less. Real systems choose a few milliseconds and adapt.'),
 q('Programs run in user mode, where some instructions are forbidden. For a file or the network, they make a system call: the processor changes to kernel mode, and the kernel checks and does the work.','Why can’t a program read the disk directly?',['It would be too fast for the disk, so the kernel slows it down','It could read other people’s files, so the kernel checks first','Disks only understand the language in which the kernel is written'],1,'The kernel is the only one with access. A system call also takes longer than a normal function call.'),
 q('A thread that waits for the disk or the network doesn’t need the processor. The scheduler puts it aside until the data is there.','A program spends most of its time waiting for the network. Do more cores make it faster?',['Yes, twice as many are twice as fast','Hardly','Only at night'],1,'It is limited by input and output, not by the processor. Doing several waits at once helps.')],
 code('Simulate a scheduler that gives every job a turn.',['Finish `finish_order(jobs, slice)`.','Each job is `[name, time it needs]`. They wait in a line, in the given order.','The first job runs for one `slice`, or less if it finishes earlier.','If it isn’t finished, it goes to the back of the line.','Return the names in the order in which they finish.'],
`finish_order([['a', 3], ['b', 1]], 1)  # ['b', 'a']
finish_order([['a', 3], ['b', 1]], 5)  # ['a', 'b']`,
`def finish_order(jobs, slice):
    pass`,'A deque from collections is a good line: popleft() takes the first, append() adds at the back.',
 [['Taking turns',[[['a',3],['b',1]],1],['b','a']],['A long slice',[[['a',3],['b',1]],5],['a','b']],['Three jobs',[[['a',5],['b',2],['c',4]],2],['b','c','a']],['No jobs',[[],2],[]]],
`from collections import deque

def finish_order(jobs, slice):
    line = deque((name, time) for name, time in jobs)
    done = []
    while line:
        name, time = line.popleft()
        if time <= slice:
            done.append(name)
        else:
            line.append((name, time - slice))
    return done`),
 'What is a context switch, and what is the difference between concurrency and parallelism?','In a context switch, the kernel saves the state of one thread and loads another’s, so they can share a core. It costs time, partly because the caches have to fill again. Concurrency means that several tasks make progress in the same period, perhaps by taking turns on one core. Parallelism means that they really run at the same moment, on several cores.'),

lesson('Stack, Heap And Garbage','System','Where do variables live, and who cleans up after them?',
 [['stack','memory for function calls. Each call puts its local variables on top, and takes them off when it returns'],['heap','memory for objects that live as long as something needs them'],['reference','a pointer to an object, not the object itself'],['garbage collector','the part of a language that frees objects nobody can reach'],['memory leak','memory that is no longer needed but never freed']],
 [ostep('the memory of a program','vm-api'),['objects and memory, in the Python documentation',docs+'reference/datamodel.html#objects-values-and-types']],[
 py('A variable in Python or JavaScript holds a reference. When you assign a list to a second name, both names point to the same object on the heap.',
`a = [1, 2]
b = a
b.append(3)
print(a)`,['[1, 2]','[1, 2, 3]','[3]'],1,'There is only one list. `b = a.copy()` would make a second one.'),
 q('Every function call puts a frame on the stack. The stack has a limited size.','A function calls itself and never stops. What happens?',['The stack fills up, and the program stops with a stack overflow','The garbage collector removes the oldest calls, and it goes on','It runs forever, but it needs no more memory than before'],0,'Python stops earlier, with a `RecursionError`. That is why a recursion needs an end.'),
 q('In C, you free heap memory yourself. Python, Java and JavaScript do it for you: an object can go when nothing can reach it any more.','Which object may be removed?',['One that hasn’t been used for more than an hour','One that takes up more than a megabyte of memory','One that no variable or reachable object points to'],2,'The collector can’t know what you still want. It only knows what you can still reach.'),
 q('So you can leak memory in Python and JavaScript, too: by keeping references that you don’t need.','Which one is a typical leak?',['A local variable in a short function','A cache that only grows','A number'],1,'Everything in the cache can be reached, so nothing is freed. Give it a maximum size or an age limit. Forgotten event listeners are another classic.')],
 code('Find the garbage: the objects that nothing can reach.',['Finish `garbage(links, roots)`.','`links` tells you which objects each object points to: `{\'a\': [\'b\']}` means that a points to b.','`roots` are the objects that variables point to directly.','An object is reachable if it is a root, or if a reachable object points to it.','Return the names of all others, sorted.'],
`garbage({'a': ['b'], 'b': [], 'c': ['b']}, ['a'])  # ['c']
garbage({'x': ['y'], 'y': ['x']}, [])  # ['x', 'y']`,
`def garbage(links, roots):
    pass`,'This is a graph search. Start at the roots, follow the links, and remember what you have seen.',
 [['One object',[{a:['b'],b:[],c:['b']},['a']],['c']],['Two that only point to each other',[{x:['y'],y:['x']},[]],['x','y']],['A long chain',[{a:['b'],b:['c'],c:['d'],d:[]},['a']],[]],['A circle that is in use',[{a:['b'],b:['a'],c:[]},['b']],['c']]],
`def garbage(links, roots):
    seen = set()
    todo = list(roots)
    while todo:
        name = todo.pop()
        if name not in seen:
            seen.add(name)
            todo.extend(links[name])
    return sorted(set(links) - seen)`),
 'What is the difference between the stack and the heap?','The stack holds the local variables of running function calls. It grows with each call, shrinks when it returns, and is limited in size. The heap holds objects that can outlive a call. In C you free them yourself. In Python, Java or JavaScript, a garbage collector frees what can’t be reached any more. You can still leak memory by keeping references, for example in a cache without a limit.'),

lesson('Virtual Memory','System','Every program thinks it has the whole memory for itself. Interviewers like to ask how.',
 [['virtual address','the address a program uses. It is translated before the real memory is read'],['page','a block of memory of fixed size, often 4 KB'],['page table','the list that says where each page of a process really is'],['page fault','a page isn’t in memory when it is needed, so the kernel has to step in'],['TLB','a small, very fast memory for recent translations']],
 [ostep('address spaces','vm-intro'),ostep('paging','vm-paging'),ostep('which page to remove','vm-beyondphys-policy')],[
 q('A program uses virtual addresses. The processor translates each one with the page table of the process, page by page.','Two processes both use the address 5000. What happens?',['The second one overwrites the data of the first','The second one has to wait until it is free','They reach different places in the real memory'],2,'Each process has its own page table. That is how the system keeps them apart.'),
 q('Pages don’t have to be next to each other in the real memory. And a page that isn’t needed right now can wait on the disk.','What does that make possible?',['Programs can use more memory than is free right now','Reading from the disk gets as fast as memory','Data stays in memory after the power is off'],0,'Moving pages to the disk is called swapping. The disk is much slower, so this is only a way out.'),
 q('If a page isn’t in memory, the processor reports a page fault. The kernel loads the page and lets the program go on.','Is a page fault always a mistake in the program?',['Yes, the program crashes','No, it is often normal','Only in Python'],1,'New pages are often loaded only when they are first used. If the address doesn’t belong to the program at all, the kernel stops it: a segmentation fault.'),
 q('If all programs together need far more memory than there is, the system is busy moving pages in and out, and hardly gets any work done. This is called thrashing.','A server suddenly becomes extremely slow, and the disk never rests. What do you check?',['The screen','The memory','The clock'],1,'Then find out who uses it: a leak, too many processes, or simply too little memory for the job.')],
 code('Count the page faults when the memory is small.',['Finish `faults(pages, frames)`.','`pages` are the page numbers a program uses, in order. `frames` is how many pages fit into memory, at least 1.','If the page is in memory, there is no fault.','If not, it is one fault, and the page is loaded.','If the memory is full, remove the page that wasn’t used for the longest time. This is called LRU.'],
`faults([1, 2, 1, 3, 1], 2)  # 3
faults([1, 2, 3, 1], 2)  # 4`,
`def faults(pages, frames):
    pass`,'Keep the pages in a list, the most recently used one at the end. Using a page moves it to the end.',
 [['The used page stays',[[1,2,1,3,1],2],3],['Too small',[[1,2,3,1],2],4],['Large enough',[[1,2,3,1,2,3],3],3],['One place',[[7,7,8,7],1],3],['Nothing used',[[],2],0]],
`def faults(pages, frames):
    memory = []
    count = 0
    for page in pages:
        if page in memory:
            memory.remove(page)
        else:
            count += 1
            if len(memory) == frames:
                memory.pop(0)
        memory.append(page)
    return count`),
 'What is virtual memory?','Each process uses its own virtual addresses, and the processor translates them into real ones with a page table. That keeps processes apart, and lets the system place pages anywhere, or put rarely used ones on the disk. If a page isn’t in memory, there is a page fault, and the kernel loads it. If there is far too little memory, the system thrashes: it only moves pages in and out.'),

lesson('Race Conditions And Locks','System','Two threads, one variable, and a result that is sometimes wrong. Know why, and how to prevent it.',
 [['race condition','the result depends on who happens to be faster'],['critical section','code that only one thread may run at a time'],['lock, or mutex','something only one thread can hold. Others wait until it is released'],['semaphore','a counter that lets a certain number of threads in'],['atomic','done in one step that nobody can interrupt']],
 [ostep('locks','threads-locks'),ostep('semaphores','threads-sema'),['threads and locks, in the Python documentation',docs+'library/threading.html#lock-objects']],[
 q('`balance = balance + 10` looks like one step, but it is three: read, add, write. Another thread can come in between.','The balance is 100. Two threads each add 10 at the same moment. What can come out?',['Only 120','110 or 120','Only 110'],1,'If both read 100 before one of them writes, both write 110. One payment is lost.'),
 q('A lock protects the critical section. A thread takes the lock, does all three steps, and gives it back. Others wait.','What has to be inside the lock?',['The read, the calculation and the write','Only the write, because reading is harmless','The whole program, from start to end'],0,'If the read is outside, the value may be old by the time you write. But keep it short, because the others are waiting.'),
 py('In Python, `with lock:` takes the lock and always gives it back, even after an error.',
`import threading
total = 0
lock = threading.Lock()

def add():
    global total
    with lock:
        total += 10

add()
add()
print(total, lock.locked())`,['20 True','10 False','20 False'],2,'Both additions counted, and the lock is free again.'),
 q('A semaphore starts with a number. Each thread that enters lowers it, and at 0 the next one waits.','Only five threads may use the database at once. What fits?',['A lock','A semaphore that starts at 5','Five copies of the database'],1,'A lock is like a semaphore that starts at 1, with one more rule: whoever took it has to release it.'),
 q('Tests often miss race conditions, because the bad moment is rare.','What is the best protection?',['Run the program many times before you release it','Add a short pause before each write','Share less: pass messages, or use data that doesn’t change'],2,'What isn’t shared needs no lock. Where you must share, use a lock, or let the database do the step at once.')],
 code('Replay what several threads did, and find the final balance.',['Finish `balance(start, steps)`.','Each step is `[thread, action]` or `[thread, \'add\', amount]`, in the order in which it happened.','`read`: the thread copies the shared balance into its own memory.','`add`: the thread adds the amount to its own copy.','`write`: the thread puts its copy into the shared balance.','Return the shared balance at the end.'],
`balance(100, [['a', 'read'], ['a', 'add', 10], ['a', 'write']])  # 110
balance(100, [['a', 'read'], ['b', 'read'], ['a', 'add', 10], ['b', 'add', 5], ['a', 'write'], ['b', 'write']])  # 105`,
`def balance(start, steps):
    pass`,'A dictionary can hold the copy of each thread. Only write changes the shared balance.',
 [['One thread',[100,[['a','read'],['a','add',10],['a','write']]],110],['A lost payment',[100,[['a','read'],['b','read'],['a','add',10],['b','add',5],['a','write'],['b','write']]],105],['One after the other',[100,[['a','read'],['a','add',10],['a','write'],['b','read'],['b','add',5],['b','write']]],115],['Never written',[50,[['a','read'],['a','add',10]]],50]],
`def balance(start, steps):
    shared = start
    copies = {}
    for thread, action, *amount in steps:
        if action == 'read':
            copies[thread] = shared
        elif action == 'add':
            copies[thread] += amount[0]
        else:
            shared = copies[thread]
    return shared`),
 'What is a race condition, and how do you prevent it?','Two threads use the same data, at least one of them changes it, and the result depends on their timing. The classic case is read, add, write, where one update gets lost. I put all of these steps into one critical section with a lock, and keep it short. Better still, I share less: messages, data that doesn’t change, or one atomic step in the database.'),

lesson('Deadlock','System','Everyone waits, and nobody moves. Interviewers want the four conditions and one good way out.',
 [['deadlock','threads wait for each other in a circle, forever'],['livelock','threads keep reacting to each other, but get nowhere'],['starvation','one thread never gets its turn, because others always go first'],['timeout','giving up after a certain time']],
 [ostep('common concurrency bugs','threads-bugs')],[
 q('Thread A holds lock 1 and wants lock 2. Thread B holds lock 2 and wants lock 1.','What happens?',['The faster one wins','Both wait forever','The kernel gives both locks to A'],1,'Each one waits for something that only the other can release.'),
 q('A deadlock needs four things at once: only one can hold a lock (mutual exclusion), someone holds one and waits for another (hold and wait), nobody can take it away (no preemption), and the waiting forms a circle (circular wait).','How many of the four do you have to break to prevent it?',['All four','Two','One'],2,'All four are needed for a deadlock. So it is enough to remove the one that is easiest to remove.'),
 q('The most common way is a fixed order: everyone takes the locks in the same order, for example by their number.','You move money from account 7 to account 3. Which lock do you take first?',['Always the one with the smaller number, 3','Always the one that pays, account 7','Whichever of the two is free first'],0,'Then a transfer from 3 to 7 also starts with 3, and no circle can form.'),
 q('Databases also lock rows. PostgreSQL notices a deadlock, and cancels one of the transactions with an error.','What should your program do then?',['Ignore the error, as it was cancelled','Start the transaction again','Delete the rows that were locked'],1,'The cancelled transaction has changed nothing, so you can safely repeat it. If it happens often, look at the order of your updates.')],
 code('Find out whether threads are stuck.',['Finish `stuck(waits)`.','`waits` says who waits for whom: `{\'a\': \'b\'}` means that a waits for b.','Each thread waits for at most one other. Someone who isn’t a key is running.','Return `True` if some threads wait for each other in a circle, otherwise `False`.'],
`stuck({'a': 'b', 'b': 'a'})  # True
stuck({'a': 'b', 'b': 'c'})  # False`,
`def stuck(waits):
    pass`,'Start at each thread and follow the arrows. What does it mean if you meet someone for the second time?',
 [['Two',[{a:'b',b:'a'}],true],['A chain that ends',[{a:'b',b:'c'}],false],['A circle of three, and one more',[{x:'a',a:'b',b:'c',c:'a'}],true],['Nobody waits',[{}],false],['Two wait for the same one',[{a:'c',b:'c'}],false]],
`def stuck(waits):
    for start in waits:
        seen = set()
        now = start
        while now in waits:
            if now in seen:
                return True
            seen.add(now)
            now = waits[now]
    return False`),
 'What is a deadlock, and how do you prevent one?','Threads wait for each other in a circle, so none can go on. It needs four conditions at once: mutual exclusion, hold and wait, no preemption, and circular wait. Breaking one is enough. I usually break the circle, by always taking locks in the same order. Other ways are taking all locks at once, or giving up after a timeout and trying again. A database cancels one transaction, and I repeat it.'),

lesson('Concurrency In Python And JavaScript','System','Your two languages both have a main thread, and both have their own way around it.',
 [['GIL','the lock in standard Python that lets only one thread run Python code at a time'],['event loop','one thread that takes the next piece of work whenever the current one is finished'],['async / await','marks places where a function may pause while it waits'],['worker','a second thread in JavaScript, with its own memory'],['I/O-bound','slow because of waiting. The opposite, CPU-bound, is slow because of calculating']],
 [['asyncio, in the Python documentation',docs+'library/asyncio.html'],['how JavaScript runs, on MDN','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model'],['thread and process pools in Python',docs+'library/concurrent.futures.html']],[
 q('Standard Python has a lock, the GIL: only one thread runs Python code at a time. While a thread waits for the network or a file, it gives the lock away. Since version 3.13 there are also builds without the GIL, but they aren’t the default.','You download 50 pages. Do threads help in normal Python?',['No, because of the GIL','Yes, because they mostly wait','Only on Linux'],1,'While one waits, another can run. For calculations, threads don’t help much, so you use several processes.'),
 q('JavaScript has one main thread with an event loop. While it calculates, nothing else can happen: no clicks, no timers.','A loop runs for five seconds in a web page. What does the user notice?',['Nothing','The page gets faster afterwards','The page doesn’t react for five seconds'],2,'Move long calculations into a worker, or cut them into small pieces.'),
 q('`await` doesn’t block the thread. The function pauses, and the event loop does other work until the result is there.','Three requests take one second each and don’t need each other. How do you wait for them?',['`await Promise.all([a(), b(), c()])`, about one second','Three `await`s, one below the other, about one second','Three `await`s are the only way, three seconds'],0,'All three start at once. With `await` on each call in turn, the second starts only after the first has finished. In Python, it is `asyncio.gather`.'),
 q('Even with one thread, things can happen in an unexpected order, because others run during every `await`.','You read a balance, `await` something, then write the balance plus 10. Is that safe?',['Yes, because there is only one thread','No, someone may have changed it in between','Yes, because `await` locks the variable'],1,'It is the same race as with threads. Here it can only happen at an `await`, which makes it easier to find.')],
 code('Calculate when an event loop is done with all its tasks.',['Finish `done_after(tasks)`.','Each task is `[work, wait]` in milliseconds: it first calculates, then waits for the network.','There is one thread. The calculations run one after the other, in the given order.','While a task waits, the next one can calculate.','Return the time at which the last wait is over. Without tasks, it is 0.'],
`done_after([[1, 100], [1, 100]])  # 102
done_after([[50, 0], [50, 0]])  # 100`,
`def done_after(tasks):
    pass`,'Keep the time at which the thread is free again. A task ends at that time plus its wait.',
 [['Mostly waiting',[[[1,100],[1,100]]],102],['Only calculating',[[[50,0],[50,0]]],100],['The first waits longest',[[[10,500],[10,20]]],510],['No tasks',[[]],0]],
`def done_after(tasks):
    free = 0
    end = 0
    for work, wait in tasks:
        free += work
        end = max(end, free + wait)
    return end`),
 'When do you use threads, processes or async in Python?','If the program mostly waits for the network or files, async or threads help, because others can run during the wait. If it mostly calculates, standard Python’s GIL lets only one thread run Python code at a time, so I use several processes. JavaScript has one main thread with an event loop: waiting doesn’t block it, but long calculations do, so they belong in a worker.'),

lesson('Files And Safe Writing','System','What really happens when you save something, and why it can still be lost.',
 [['file descriptor','the number a process uses for an open file'],['buffer','memory in which data waits before it is passed on in one go'],['fsync','a system call that waits until the data is really on the disk'],['inode','where a Unix file system keeps the facts about a file, without its name'],['journal','a list of planned changes that a file system can finish after a crash']],
 [ostep('files and directories','file-intro'),ostep('surviving a crash','file-journaling')],[
 q('Opening a file gives you a file descriptor. On Linux, sockets and pipes have one, too. A process can only have a limited number open.','A server opens a file for every request and never closes it. What happens after a while?',['Nothing','“Too many open files”','The files get larger'],1,'In Python, `with open(…) as file:` closes the file for you, also after an error.'),
 q('Writing goes through buffers: first in your program, then in the kernel. That is fast, because the disk gets one large piece instead of many small ones.','`write()` is finished. Is the data on the disk?',['Yes, always','Only for small files','Not necessarily'],2,'After a crash of the program, what was in its own buffer is lost. After a power cut, what was in the kernel’s buffer is lost, too.'),
 q('Databases have to keep what they promised. So they write each change to a log, and call `fsync` before they report success.','Why don’t all programs do that for every line?',['It is forbidden','It is slow','It doesn’t work on SSDs'],1,'Waiting for the disk takes far longer than writing to memory. You pay the price where losing data would be bad.'),
 q('To replace a file safely, write the new version under another name, then rename it. On Unix systems, renaming within a file system replaces the old name in one step.','The computer stops in the middle of writing. What do you have?',['The complete old file','Half of the new file under the old name','No file'],0,'The old one is only replaced when the new one is complete.')],
 code('Work out what is on the disk after a crash.',['Finish `on_disk(steps)`.','`[\'write\', text]` adds the text to the program’s buffer.','`[\'flush\']` moves the program’s buffer into the kernel’s buffer.','`[\'sync\']` moves the kernel’s buffer to the disk. It doesn’t touch the program’s buffer.','The power fails after the last step. Return the text on the disk.'],
`on_disk([['write', 'a'], ['flush'], ['sync'], ['write', 'b']])  # 'a'
on_disk([['write', 'a'], ['sync']])  # ''`,
`def on_disk(steps):
    pass`,'Use three texts: program, kernel and disk. Moving means adding to the next one and emptying this one.',
 [['The second text is lost',[[['write','a'],['flush'],['sync'],['write','b']]],'a'],['Only a sync',[[['write','a'],['sync']]],''],['Twice',[[['write','a'],['flush'],['write','b'],['flush'],['sync']]],'ab'],['Only a flush',[[['write','a'],['flush']]],''],['In the right order',[[['write','a'],['flush'],['sync'],['write','b'],['flush'],['sync']]],'ab']],
`def on_disk(steps):
    program = kernel = disk = ''
    for action, *text in steps:
        if action == 'write':
            program += text[0]
        elif action == 'flush':
            kernel, program = kernel + program, ''
        else:
            disk, kernel = disk + kernel, ''
    return disk`),
 'Your program wrote to a file, and then the power failed. Is the data safe?','Not necessarily. The data may still be in the buffer of the program or of the kernel. Only after a flush and an fsync is it on the disk. That is slow, so I use it where it matters, as databases do with their log. To replace a file, I write a new one, sync it, and rename it, so there is always one complete version.')
];
export const basicsLessons=[
lesson('How Numbers And Text Are Stored','Software','0.1 + 0.2 isn’t 0.3, and an emoji can be longer than one letter. Here is why.',
 [['bit','a 0 or a 1. Eight of them are a byte'],['overflow','a number needs more bits than there are'],['floating point','numbers with a point, stored with limited accuracy'],['Unicode','a list that gives every character a number'],['UTF-8','a way to store these numbers in one to four bytes']],
 [['floating point, in the Python tutorial',docs+'tutorial/floatingpoint.html'],['Unicode in Python',docs+'howto/unicode.html']],[
 py('Computers store decimal numbers in base 2. There, 0.1 has no exact form, just as ⅓ has none in base 10.',
`print(0.1 + 0.2 == 0.3)
print(abs(0.1 + 0.2 - 0.3) < 1e-9)`,['True\nTrue','False\nTrue','False\nFalse'],1,'The result is wrong by a tiny bit. So compare with a small tolerance, and store money as whole cents.'),
 py('`&`, `|`, `^`, `<<` and `>>` work on the bits themselves. `5` is `101`, and `3` is `011`.',
`print(5 & 3, 5 | 3, 5 ^ 3, 1 << 4)`,['1 7 6 16','8 2 15 4','1 7 2 5'],0,'`&` keeps bits that are 1 in both, `|` those that are 1 in at least one, `^` those that differ. Moving 1 four places makes 16.'),
 q('In many languages, a whole number has 32 bits. The largest one with a sign is 2,147,483,647. Python’s whole numbers simply grow, but databases and Java have limits.','A Java `int` is at the maximum, and you add 1. What do you get?',['An error','2,147,483,648','A negative number'],2,'The bits run over into the sign. That is why `(low + high) / 2` can fail in a binary search in Java.'),
 py('Text is stored as bytes. In UTF-8, English letters need one byte, and others need more.',
`word = 'né'
print(len(word), len(word.encode('utf-8')))`,['2 2','2 3','3 2'],1,'Two characters, but three bytes. When text looks like `nÃ©`, someone read UTF-8 with the wrong encoding.')],
 code('Add two numbers the way a processor with few bits does.',['Finish `add(a, b, bits)`. Numbers with a sign use one bit for it.','With 8 bits, the numbers go from -128 to 127.','If the sum is too large, it continues from the smallest number: 127 + 1 is -128.','If it is too small, it continues from the largest: -128 - 1 is 127.'],
`add(127, 1, 8)  # -128
add(3, 4, 8)  # 7`,
`def add(a, b, bits):
    pass`,'With n bits, there are 2 ** n different numbers. The remainder % brings any sum into this range. What if the result belongs to the negative half?',
 [['Too large',[127,1,8],-128],['It fits',[3,4,8],7],['Too small',[-128,-1,8],127],['Two negative ones',[-5,-6,8],-11],['16 bits',[32767,2,16],-32767]],
`def add(a, b, bits):
    size = 2 ** bits
    total = (a + b) % size
    if total >= size // 2:
        total -= size
    return total`),
 'Why is 0.1 + 0.2 not equal to 0.3?','Decimal numbers are stored in binary with a limited number of bits. 0.1 and 0.2 have no exact binary form, so both are rounded, and the sum is off by a tiny amount. I compare such numbers with a tolerance. For money I use whole cents or a decimal type.'),

lesson('Inside Arrays And Hash Tables','Software','You use them every day. Interviewers ask what happens inside.',
 [['array','values next to each other in memory, so any position can be found at once'],['hash function','turns a key into a number'],['bucket','one place in a hash table'],['collision','two keys end up in the same bucket'],['amortized','the average cost over many steps, even if a single one is expensive']],
 [['the cost of Python’s operations','https://wiki.python.org/moin/TimeComplexity'],['hash tables, in the Tech Interview Handbook','https://www.techinterviewhandbook.org/algorithms/hash-table/']],[
 q('The values of an array are next to each other. The computer calculates where number 500 is, and goes there directly.','You insert a value at the start of an array with a million values. What does that cost?',['One step','About a million steps','About twenty steps'],1,'All others have to move one place. At the end, there is nothing to move.'),
 q('A Python list grows by itself. When it is full, it gets a larger block of memory, and everything is copied. It takes more than it needs, so this is rare.','What does `append` cost?',['O(n) every time, because the list is copied','O(log n), because the list doubles in size','O(1) on average, because copying is rare'],2,'This is called amortized O(1). A single append can be slow, but a thousand together are fast.'),
 q('A hash table is an array of buckets. The hash of the key says which bucket. Two keys can get the same one, so each bucket has to be able to hold several, or the table looks for another free place.','All keys end up in the same bucket. How long does a search take?',['O(1), because the hash still tells you the bucket','O(n), because you have to go through all of them','O(log n), because each step leaves out half of them'],1,'O(1) is the average, with a good hash function and enough space. The worst case is O(n).'),
 py('The hash of a key must not change while it is in the table. So Python only accepts keys that can’t change.',
`places = {}
places[(3, 5)] = 'home'
try:
    places[[3, 5]] = 'work'
except TypeError:
    print('no list')
print(len(places))`,['2','no list\n2','no list\n1'],2,'A tuple works, a list doesn’t. In Java, a class that changes `equals` has to change `hashCode` as well.')],
 code('Sort keys into the buckets of a small hash table.',['Finish `buckets(keys, size)`.','`keys` are whole numbers, 0 or larger. The bucket of a key is the remainder of key divided by `size`.','Return a list of `size` lists, one for each bucket.','In a bucket, keys stay in the order in which they came.','If a key is already there, don’t add it again.'],
`buckets([1, 4, 2], 3)  # [[], [1, 4], [2]]
buckets([5, 5], 2)  # [[], [5]]`,
`def buckets(keys, size):
    pass`,'Make the empty lists with [[] for _ in range(size)]. [[]] * size would be the same list several times.',
 [['A collision',[[1,4,2],3],[[],[1,4],[2]]],['Twice the same',[[5,5],2],[[],[5]]],['One bucket',[[3,1,2],1],[[3,1,2]]],['No keys',[[],2],[[],[]]]],
`def buckets(keys, size):
    table = [[] for _ in range(size)]
    for key in keys:
        bucket = table[key % size]
        if key not in bucket:
            bucket.append(key)
    return table`),
 'How does a hash table work, and what is its worst case?','It is an array of buckets. A hash function turns the key into a number, and that gives the bucket, so finding, adding and removing take O(1) on average. Two keys can get the same bucket. Then they share it, or the table looks for another place. If too many collide, a search becomes O(n), so the table grows when it gets full. Keys must not change while they are in it.'),

lesson('Comparing Sorts','Software','You will rarely write a sort at work. But you should know what your language does, and what it costs.',
 [['stable','equal values keep their order'],['in place','without a second list of the same size'],['merge sort','split in half, sort both, merge them'],['quicksort','put smaller values left of a chosen one and larger ones right, then repeat on both sides']],
 [['sorting in Python',docs+'howto/sorting.html'],['sorting, in the Tech Interview Handbook','https://www.techinterviewhandbook.org/algorithms/sorting-searching/']],[
 q('Simple sorts, such as insertion sort, compare each value with many others: O(n²). For short or nearly sorted lists, they are still good.','A list has a million values. About how many comparisons does an O(n²) sort need at worst?',['A million','A million times a million','Twenty million'],1,'That takes hours or days. An O(n log n) sort needs about 20 million.'),
 q('Merge sort always takes O(n log n), and is stable, but needs a second list. Quicksort usually takes O(n log n) in place, but O(n²) if the chosen values are bad.','What makes a bad case for quicksort less likely?',['Choosing the dividing value at random','Always taking the first value','Sorting twice'],0,'With the first value, an already sorted list is the worst case.'),
 py('Python’s `sorted` is stable, and O(n log n) at worst. So you can sort by one thing, then by another.',
`people = [('Mia', 30), ('Aki', 25), ('Ken', 30)]
print([name for name, age in sorted(people, key=lambda p: p[1])])`,["['Aki', 'Ken', 'Mia']","['Mia', 'Aki', 'Ken']","['Aki', 'Mia', 'Ken']"],2,'Mia and Ken are both 30, and Mia came first. Stable means that this stays so.'),
 q('A sort that compares values can’t be faster than O(n log n) in general. If you know more about the values, you can do better.','You sort a million exam scores from 0 to 100. What is fastest?',['Quicksort','Count how often each score appears','Merge sort'],1,'Counting takes O(n), because there are only 101 different values. It is called counting sort.')],
 code('Merge two sorted lists, the heart of merge sort.',['Finish `merge(left, right)`. Both lists hold pairs `[number, name]`, and are sorted by number.','Return one list with all pairs, sorted by number.','If two numbers are equal, the pair from `left` comes first. That makes it stable.','Go through both lists once. Don’t use `sorted`.'],
`merge([[1, 'a'], [3, 'b']], [[2, 'c']])  # [[1, 'a'], [2, 'c'], [3, 'b']]
merge([[5, 'x']], [[5, 'a']])  # [[5, 'x'], [5, 'a']]`,
`def merge(left, right):
    pass`,'One position in each list. Take the smaller one, and move on in that list. At the end, one list still has something left.',
 [['Mixed',[[[1,'a'],[3,'b']],[[2,'c']]],[[1,'a'],[2,'c'],[3,'b']]],['Equal numbers',[[[5,'x']],[[5,'a']]],[[5,'x'],[5,'a']]],['One is empty',[[],[[1,'a']]],[[1,'a']]],['Something left over',[[[1,'a']],[[2,'b'],[3,'c'],[4,'d']]],[[1,'a'],[2,'b'],[3,'c'],[4,'d']]]],
`def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i][0] <= right[j][0]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]`),
 'Compare merge sort and quicksort.','Both split the list and usually take O(n log n). Merge sort always does, and it is stable, but needs O(n) extra space. Quicksort works in place and is often faster in practice, but takes O(n²) in the worst case, which a random dividing value makes unlikely. At work I use the language’s own sort. Python’s is stable.'),

lesson('Trees That Stay Fast','Software','A search tree is only fast while it is balanced. That is why databases use a special kind.',
 [['binary search tree','smaller values on the left, larger ones on the right'],['height','the number of levels, from the top to the deepest value'],['balanced','no side is much deeper than the other'],['red-black tree','a search tree that balances itself'],['B-tree','a balanced tree whose nodes hold many keys. Databases use it for indexes']],
 [['trees, in the Tech Interview Handbook','https://www.techinterviewhandbook.org/algorithms/tree/'],['indexes in PostgreSQL','https://www.postgresql.org/docs/current/btree.html']],[
 q('In a search tree, each comparison leaves out one side. If both sides are about the same size, half of the values are gone each time.','A balanced tree holds a million values. How many levels does it have?',['About 20','About 1,000','A million'],0,'2 to the power of 20 is about a million. So a search takes about 20 steps.'),
 q('Nothing makes a simple search tree balanced.','You add 1, 2, 3, 4, 5 in this order. What does the tree look like?',['Perfectly balanced','Everything on the left','A chain to the right'],2,'It is a linked list now, and a search takes O(n). Sorted data is common, so this really happens.'),
 q('Self-balancing trees, such as red-black trees, turn a few nodes after a change, so the height stays O(log n).','What can a balanced tree do that a hash table can’t do well?',['Find a single key in fewer steps on average','Give all keys between 10 and 20, in order','Store the same keys in much less memory'],1,'A tree is sorted. A hash table is faster for single keys, but knows no order.'),
 q('Reading from a disk is slow, but gives you a whole block at once. So a node of a B-tree is as large as a block, and holds hundreds of keys.','Why do databases prefer B-trees to binary trees?',['They are easier to write, so they have fewer mistakes in them','They have fewer levels, so fewer blocks have to be read','They don’t have to be kept in order when rows are added'],1,'With hundreds of keys in each node, three or four levels are enough for millions of rows.')],
 code('Find the height of a search tree after adding values.',['Finish `height(values)`.','Add the values to an empty search tree, one after the other: smaller ones to the left, larger ones to the right.','If a value is already there, don’t add it.','Don’t balance the tree.','Return the number of levels. An empty tree has 0.'],
`height([2, 1, 3])  # 2
height([1, 2, 3])  # 3`,
`def height(values):
    pass`,'A node can be a list: [value, left, right]. Walk down from the top until you find a free place, and count the levels.',
 [['Balanced',[[2,1,3]],2],['Sorted',[[1,2,3]],3],['Empty',[[]],0],['The same value again',[[5,5,5]],1],['Zigzag',[[5,1,4,2,3]],5]],
`def height(values):
    root = None
    deepest = 0
    for value in values:
        level = 1
        if root is None:
            root = [value, None, None]
        node = root
        while node[0] != value:
            level += 1
            side = 1 if value < node[0] else 2
            if node[side] is None:
                node[side] = [value, None, None]
            node = node[side]
        deepest = max(deepest, level)
    return deepest`),
 'When would you use a balanced tree instead of a hash table?','When I need order: all values in a range, the next larger one, or everything sorted. A balanced tree finds, adds and removes in O(log n), while a hash table takes O(1) on average but knows no order. The tree has to be balanced, because sorted input turns a simple one into a list. Databases use B-trees, whose large nodes mean only a few reads from the disk.'),

lesson('Problems Without A Fast Solution','Software','For some problems, nobody knows a fast exact way. Good engineers recognize them.',
 [['polynomial','a cost such as n, n² or n³. We call that manageable'],['exponential','a cost such as 2ⁿ. One more value doubles the work'],['P','problems that can be solved in polynomial time'],['NP','problems whose solution can be checked in polynomial time'],['NP-complete','the hardest problems in NP. A fast way for one would be a fast way for all']],
 [['NP-completeness, on Wikipedia','https://en.wikipedia.org/wiki/NP-completeness']],[
 q('Exponential costs grow faster than any computer.','Trying all choices for 20 things takes a second. How long do 40 things take?',['Two seconds','About a minute','About 12 days'],2,'There are 2²⁰, about a million, times as many choices.'),
 q('For some problems, a solution is hard to find but easy to check. An example is a packed bag: is there a choice of things that fits the weight and is worth at least 100?','Someone shows you their choice. How do you check it?',['Try all other choices and compare','Add up the weights and the values','Sort the things by weight first'],1,'That takes one pass. Problems like this are in NP.'),
 q('Nobody has proved whether every problem in NP also has a fast solution. This is the famous question P = NP.','What does it mean that a problem is NP-complete?',['It can’t be solved by any computer, and somebody has already proved that this is so','No fast exact way is known, and finding one would solve thousands of others, too','It takes n² steps, so it is only slow if there are more than a million values'],1,'It can be solved, just not quickly for every large case, as far as anyone knows.'),
 q('In practice, you often don’t need the perfect answer. You can take a good guess, limit the size, or use a special property of your data.','You plan delivery routes for 60 stops, a travelling salesman problem. What is sensible?',['Try all routes','Tell the customer that it is impossible','A rule of thumb that gives a good route quickly'],2,'“Always go to the nearest stop, then improve it” is a start. Say clearly that the result is good, but perhaps not the best.')],
 code('Check a proposed solution quickly, without searching for one.',['Finish `works(items, chosen, limit, goal)`.','Each item is `[weight, value]`. `chosen` holds the positions of the chosen items.','Return `True` if all of this is true, otherwise `False`:','No position is chosen twice, and each one exists. Positions start at 0.','The total weight is at most `limit`, and the total value is at least `goal`.'],
`works([[2, 10], [3, 20]], [0, 1], 5, 30)  # True
works([[2, 10], [3, 20]], [1, 1], 6, 40)  # False`,
`def works(items, chosen, limit, goal):
    pass`,'len(set(chosen)) tells you how many different positions there are. Check them before you use them.',
 [['It fits',[[[2,10],[3,20]],[0,1],5,30],true],['The same one twice',[[[2,10],[3,20]],[1,1],6,40],false],['Too heavy',[[[2,10],[3,20]],[0,1],4,10],false],['Not enough value',[[[2,10],[3,20]],[0],5,11],false],['A position that doesn’t exist',[[[2,10]],[1],5,0],false],['Nothing chosen',[[[2,10]],[],5,0],true]],
`def works(items, chosen, limit, goal):
    if len(set(chosen)) != len(chosen):
        return False
    if any(i < 0 or i >= len(items) for i in chosen):
        return False
    weight = sum(items[i][0] for i in chosen)
    value = sum(items[i][1] for i in chosen)
    return weight <= limit and value >= goal`),
 'What does NP-complete mean, and what do you do when you meet such a problem?','NP contains the problems whose solutions can be checked quickly. The NP-complete ones are the hardest of them: no fast exact way is known, and one for any of them would work for all. At work I first check whether my cases are small or special. Otherwise I use an approximation or a rule of thumb, and say that the result may not be perfect.')
];
