// One short Python lesson for each algorithm technique, before its LeetCode problems. Written for this site.
// Titles match the groups in algorithm-problems.js. A test runs every example, exercise and answer.
import {techniqueOrder} from './algorithm-problems.js';
const s=(say,code,options,answer,because,ask)=>({say,code,options,answer,because,ask});
const handbook='https://www.techinterviewhandbook.org/algorithms/',docs='https://docs.python.org/3/';
const lesson=(title,why,read,docsPage,steps,task,question,answer)=>({title,why,steps,question,answer,links:[['the Tech Interview Handbook',handbook+read+'/'],['the Python documentation',docs+docsPage]],
  task:{...task,python:true,files:{'solution.py':task.starter},checks:task.tests.map(([name,args,expected,more])=>({name,args,expected,...more}))}});
const upTo=n=>Array.from({length:n},(_,i)=>i+1);
const tree='A tree is `None` when it is empty. Otherwise it is `[value, left, right]`.';
export const techniqueLessons=[
lesson('Hash maps','Look things up at once, instead of searching for them.','hash-table','library/collections.html',[
 s('A dictionary stores values under keys. Python turns the key into a number, its hash, and that tells it where to look. So finding a key takes about the same time in a small dictionary and a huge one.',
`ages = {'Aki': 30, 'Mia': 25}
ages['Ken'] = 41
print('Mia' in ages, len(ages))`,['True 2','False 3','True 3'],2,'Ken was added, so there are three keys. `in` checks the keys without going through all of them.'),
 s('A common use is counting. `get(key, 0)` gives the count so far, or 0 the first time you see a key.',
`counts = {}
for letter in 'banana':
    counts[letter] = counts.get(letter, 0) + 1
print(counts['a'])`,['3','1','6'],0,'Each “a” adds one to its own count. Python’s `Counter` does the same thing for you.'),
 s('A set is a dictionary with only keys. Use it when all you need to know is “have I seen this before?”',
`seen = set()
for n in [4, 7, 4, 9]:
    if n in seen:
        print('again:', n)
    seen.add(n)`,['again: 9','again: 4','again: 7'],1,'The second 4 is already in the set. One pass was enough.'),
 s('Look for a loop inside a loop that searches for something. Remembering what you have seen in a dictionary often removes the inner loop.',null,['O(log n) time and no extra space','O(n) time, but it uses extra space','O(n²) time, but it uses less space'],1,'Each lookup is about O(1), so one pass is O(n). The price is the memory for the dictionary.','You replace the inner loop with a dictionary. What do you get?')],
 {goal:'Find the first letter that appears only once.',todo:['Finish `first_single(text)`. `text` is a string.','First, go through the text and count each letter in a dictionary.','Then go through the text again, and return the first letter whose count is 1.','If there is no such letter, return `None`.'],
 example:`first_single('noon')  # None
first_single('level')  # 'v'`,starter:`def first_single(text):
    counts = {}
    # Count the letters, then find the first single one.
`,hint:'You need two loops, one after the other, not one inside the other. The second loop goes over text again, because you want the first letter in the text.',
 tests:[['One letter appears once',['level'],'v'],['The first of several',['swiss'],'w'],['Every letter repeats',['noon'],null],['An empty string',[''],null],['A single letter',['z'],'z']],
 solution:`def first_single(text):
    counts = {}
    for letter in text:
        counts[letter] = counts.get(letter, 0) + 1
    for letter in text:
        if counts[letter] == 1:
            return letter
    return None`},
 'When would you use a hash map, and what does it cost?','I use one when I need to look something up quickly, count things, or remember what I have seen. Lookups and inserts are O(1) on average, but O(n) in the worst case, if many keys collide. It also needs O(n) extra memory.'),

lesson('Two pointers','Use two positions in a list, so you only go through it once.','array','tutorial/datastructures.html',[
 s('A pointer here is just a variable that holds a position. Two of them can start at both ends and walk towards each other.',
`word = 'level'
left, right = 0, len(word) - 1
while left < right:
    print(word[left], word[right])
    left += 1
    right -= 1`,['l l\ne e\nv v','l l\ne e','l e\nv e'],1,'The loop stops when both reach the middle letter, because left is no longer smaller than right.'),
 s('In a sorted list, moving a pointer has a known effect. Moving the left one to the right makes the sum larger. Moving the right one to the left makes it smaller.',
`values = [1, 4, 6, 9]
left, right = 0, 3
# We want a sum of 10.
if values[left] + values[right] > 10:
    right -= 1
elif values[left] + values[right] < 10:
    left += 1
print(left, right)`,['0 3','1 3','0 2'],0,'1 + 9 is exactly 10, so neither pointer moves.'),
 s('Pointers can also go in the same direction. One reads every item, and the other marks where the next good item goes.',
`values = [3, 0, 5, 0]
write = 0
for read in range(len(values)):
    if values[read] != 0:
        values[write] = values[read]
        write += 1
print(write, values[:write])`,['4 [3, 0, 5, 0]','2 [3, 0]','2 [3, 5]'],2,'Only 3 and 5 are kept. `write` moves on only when something was written.'),
 s('Each time you move a pointer, you must be sure that you aren’t skipping the answer.',null,['Finding a pair with a given sum in a sorted list','Finding a pair with a given sum in an unsorted list','Counting how often each word appears'],0,'Sorted order is what tells you which pointer to move. Without it, you would sort first or use a dictionary.','Where do pointers from both ends work well?')],
 {goal:'Join two sorted lists into one sorted list.',todo:['Finish `merge(first, second)`. Both are lists of numbers, smallest first.','Use one pointer for each list. Both start at 0.','Compare the two numbers they point at. Add the smaller one to the result, and move that pointer on.','When one list is finished, add everything left in the other.','Return the result. Don’t use `sort` or `sorted`: the lists are already in order.'],
 example:`merge([1, 4, 9], [2, 3])  # [1, 2, 3, 4, 9]`,starter:`def merge(first, second):
    result = []
    i, j = 0, 0
    # Compare first[i] with second[j], and keep the smaller one.
    return result
`,hint:'Loop while i < len(first) and j < len(second). After the loop, return result + first[i:] + second[j:]. One of those two parts is empty.',
 tests:[['Two short lists',[[1,4,9],[2,3]],[1,2,3,4,9]],['One list is empty',[[],[5,6]],[5,6]],['The same number in both',[[1,2],[2,3]],[1,2,2,3]],['All of one comes first',[[1,2],[8,9]],[1,2,8,9]],['Both are empty',[[],[]],[]]],
 solution:`def merge(first, second):
    result = []
    i, j = 0, 0
    while i < len(first) and j < len(second):
        if first[i] <= second[j]:
            result.append(first[i])
            i += 1
        else:
            result.append(second[j])
            j += 1
    return result + first[i:] + second[j:]`},
 'How do you know a problem might need two pointers?','The input is a list or string, and it is often sorted. I need a pair, or I compare both ends, or I move items within the list. Each step moves a pointer and safely rules something out, so it takes O(n) time and usually O(1) extra space.'),

lesson('Binary search','Throw away half of what is left at every step.','sorting-searching','library/bisect.html',[
 s('Think of finding a page in a book. You open it in the middle, see that you are too far, and ignore everything after it. Binary search does the same with a sorted list.',
`low, high = 0, 100
steps = 0
while low < high:
    middle = (low + high) // 2
    high = middle
    steps += 1
print(steps)`,['7','100','50'],0,'100 is halved 7 times before nothing is left: 50, 25, 12, 6, 3, 1, 0. A million would take only about 20.'),
 s('Keep one promise all the way through: if the target is there, it is between low and high. When the middle is too small, the middle itself is ruled out too.',
`values = [2, 5, 8, 12, 16]
target = 12
low, high = 0, len(values) - 1
middle = (low + high) // 2
if values[middle] < target:
    low = middle + 1
print(low, high)`,['2 4','3 4','0 2'],1,'The middle is 8, at position 2. That is too small, so the search goes on from position 3.'),
 s('The usual bug is a loop that never ends, because low and high stop changing.',
`low, high = 3, 4
middle = (low + high) // 2
low = middle
print(low, high)`,['4 4','3 3','3 4'],2,'Nothing changed, so this would repeat forever. `low = middle + 1` always makes progress.'),
 s('You don’t need a target number. Any list that switches once from “no” to “yes” can be searched this way.',null,['The first day a sorted price list goes above 100','The largest number in an unsorted list','A word in a shuffled list'],0,'Every day before it is “no”, and every day from there on is “yes”. That single switch is all binary search needs.','What can you find with binary search?')],
 {goal:'Find where a list switches from False to True.',todo:['Finish `first_true(values)`. The list has some `False` values, and then only `True` values.','Use binary search. Look at the middle: if it is `True`, the first one is there or to its left. If it is `False`, it is to its right.','Return the position of the first `True`, starting at 0.','If there is no `True`, return `-1`.'],
 example:`first_true([False, False, True, True])  # 2
first_true([False, False])  # -1`,starter:`def first_true(values):
    low, high = 0, len(values)
    # Narrow the range until low and high meet.
`,hint:'While low < high: if values[middle] is True, set high = middle, because the middle might be the answer. Otherwise set low = middle + 1. At the end, check whether low is still inside the list.',
 tests:[['The switch is in the middle',[[false,false,true,true]],2],['It never switches',[[false,false]],-1],['True from the start',[[true,true]],0],['Only the last one',[[false,false,false,true]],3],['An empty list',[[]],-1]],
 solution:`def first_true(values):
    low, high = 0, len(values)
    while low < high:
        middle = (low + high) // 2
        if values[middle]:
            high = middle
        else:
            low = middle + 1
    return low if low < len(values) else -1`},
 'Why is binary search O(log n), and what does it need?','Every comparison removes half of what is left, so doubling the list adds only one step. It needs sorted data, or at least one clear switch from no to yes, and a way to jump straight to the middle.'),

lesson('Trees','Solve the same small problem for each side.','tree','tutorial/controlflow.html#defining-functions',[
 s('A tree starts with one value, the root. It can have a left side and a right side, and each of those is a tree too. On this site, a tree is written as `[value, left, right]`, and an empty one is `None`.',
`tree = [5, [3, None, None], [8, None, None]]
value, left, right = tree
print(value, left[0], right[0])`,['5 None 8','3 5 8','5 3 8'],2,'The root is 5. `left` and `right` are whole trees, and their first item is their value.'),
 s('Because each side is a tree, a function can call itself on both sides. This is recursion. The empty tree is where it stops.',
`def count(tree):
    if tree is None:
        return 0
    value, left, right = tree
    return 1 + count(left) + count(right)

print(count([5, [3, None, None], [8, None, None]]))`,['1','3','2'],1,'One for the root, plus one from each side. Every empty side adds 0.'),
 s('It helps to trust the function. Assume it already gives the right answer for each side, and only decide how to combine the two.',null,['The larger of the two sides’ depths, plus 1','Both sides’ depths added together','The left side’s depth, plus 1'],0,'The deepest path goes through the deeper side, and the root adds one more level.','You know the depth of the left side and of the right side. What is the depth of the whole tree?'),
 s('When you visit matters. Doing the left side first, then the value, then the right side is called in-order.',
`def show(tree):
    if tree is None:
        return
    value, left, right = tree
    show(left)
    print(value, end=' ')
    show(right)

show([5, [3, None, None], [8, None, None]])`,['5 3 8','3 8 5','3 5 8'],2,'In a binary search tree, smaller values are on the left and larger ones on the right. So in-order gives them sorted.')],
 {goal:'Add up every number in a tree.',todo:['Finish `total(tree)`. '+tree,'If the tree is empty, return `0`.','Otherwise, return its value plus the total of the left side and the total of the right side.'],
 example:`total([5, [3, None, None], [8, None, None]])  # 16
total(None)  # 0`,starter:`def total(tree):
    if tree is None:
        return 0
    value, left, right = tree
    # Call total on both sides, and combine the results.
`,hint:'The last line adds three things: value, total(left) and total(right).',
 tests:[['Two levels',[[5,[3,null,null],[8,null,null]]],16],['An empty tree',[null],0],['One value',[[7,null,null]],7],['One long side',[[1,[2,[3,null,null],null],null]],6],['Negative numbers',[[5,[-5,null,null],null]],0]],
 solution:`def total(tree):
    if tree is None:
        return 0
    value, left, right = tree
    return value + total(left) + total(right)`},
 'How do you write a recursive function for a tree?','I start with the empty tree, because that is where it stops. Then I assume the function works for the left and right sides, and combine their answers with the root’s value. It visits every node once, so it takes O(n) time. The space is the height of the tree, because of the calls that are still waiting.'),

lesson('Heaps','Always have the smallest item ready.','heap','library/heapq.html',[
 s('A heap is a list kept in a special order, so that the smallest item is always first. Python’s `heapq` works on a normal list.',
`import heapq
heap = []
for n in [5, 1, 8]:
    heapq.heappush(heap, n)
print(heap[0])`,['5','8','1'],2,'The smallest item is always at position 0, whatever order you added them in.'),
 s('`heappop` removes the smallest item and gives it to you. Then the next smallest moves to the front.',
`import heapq
heap = [4, 9, 2, 7]
heapq.heapify(heap)
print(heapq.heappop(heap), heapq.heappop(heap))`,['2 4','4 9','2 7'],0,'`heapify` turns a list into a heap in O(n) time. Each push or pop takes O(log n).'),
 s('`heapq` only gives you the smallest. To get the largest, store the numbers as negatives, and turn them back when you take them out.',
`import heapq
heap = [-4, -9, -2]
heapq.heapify(heap)
print(-heapq.heappop(heap))`,['2','9','-9'],1,'−9 is the smallest of the negatives, so 9 is the largest of the real numbers.'),
 s('A heap is not a fully sorted list. Only the first item is guaranteed. If you need everything in order once, sorting is simpler.',null,['You need the whole list sorted once','You need to find an item by its name','New items keep arriving, and you keep needing the smallest'],2,'Sorting again after every new item would be slow. A heap only does the little work that is needed.','When is a heap the better choice?')],
 {goal:'Take the k smallest numbers from a list.',todo:['Finish `smallest(values, k)`. `values` is a list of numbers, and `k` is how many you want.','Make a copy of the list, and turn the copy into a heap with `heapq.heapify`.','Pop the smallest item `k` times, and put each one in a result list.','Return the result, smallest first. `k` is never larger than the list.'],
 example:`smallest([7, 2, 9, 4], 2)  # [2, 4]`,starter:`import heapq

def smallest(values, k):
    heap = list(values)
    # Turn heap into a real heap, then pop k times.
`,hint:'heapq.heapify(heap) changes the list itself and returns nothing, so don’t write heap = heapq.heapify(heap).',
 tests:[['The two smallest',[[7,2,9,4],2],[2,4]],['None at all',[[3,1],0],[]],['All of them',[[3,1,2],3],[1,2,3]],['Equal numbers',[[5,5,1],2],[1,5]],['Negative numbers',[[0,-3,4],1],[-3]]],
 solution:`import heapq

def smallest(values, k):
    heap = list(values)
    heapq.heapify(heap)
    return [heapq.heappop(heap) for _ in range(k)]`},
 'What is a heap, and when is it better than sorting?','A heap keeps its smallest item at the front, and adding or removing takes O(log n). It is better than sorting when I only need the top few, or when items keep arriving. For the k largest, I keep a heap of size k, which takes O(n log k) time.'),

lesson('Graphs and grids','Visit everything that is connected, once.','graph','library/collections.html#collections.deque',[
 s('A graph is a set of nodes with connections between them, like stations on a train map. In Python, a dictionary can list each node’s neighbors.',
`trains = {'A': ['B', 'C'], 'B': ['A'], 'C': ['A', 'D'], 'D': ['C']}
print(len(trains['C']))`,['2','4','1'],0,'C is connected to A and D.'),
 s('To visit everything you can reach, keep a list of nodes that are still waiting, and a set of those you have seen. Without the set, A and B would send you back and forth forever.',
`trains = {'A': ['B'], 'B': ['A'], 'C': []}
seen = {'A'}
waiting = ['A']
while waiting:
    node = waiting.pop()
    for other in trains[node]:
        if other not in seen:
            seen.add(other)
            waiting.append(other)
print(sorted(seen))`,["['A', 'B', 'C']","['A']","['A', 'B']"],2,'C isn’t connected to A, so it is never reached.'),
 s('If you take the newest waiting node, you go deep first. That is depth-first search, with a stack. If you take the oldest, you go level by level. That is breadth-first search, with a queue.',
`from collections import deque
waiting = deque(['A', 'B', 'C'])
print(waiting.popleft(), waiting.pop())`,['C A','A C','A B'],1,'`popleft` takes the oldest and `pop` takes the newest. Use a deque for a queue, because `pop(0)` on a list is slow.'),
 s('A grid is a graph too. Each square is a node, and its neighbors are the squares above, below, left and right.',
`row, col = 0, 2
rows, cols = 2, 3
for r, c in [(row + 1, col), (row - 1, col), (row, col + 1), (row, col - 1)]:
    if 0 <= r < rows and 0 <= c < cols:
        print(r, c)`,['1 2\n0 1','1 2\n-1 2\n0 3\n0 1','0 1'],0,'The other two are outside the grid. Always check this first: in Python, `grid[-1]` is the last row, not an error.')],
 {goal:'Find every station you can reach on a train map.',todo:['Finish `reachable(trains, start)`. `trains` is a dictionary: each station has a list of its neighbors. `start` is where you begin.','Keep a set of the stations you have seen, and a list of stations that are waiting.','Take a station from the list. Add each neighbor you haven’t seen to both.','When nothing is waiting, return the stations you have seen as a sorted list. It includes `start`.'],
 example:`reachable({'A': ['B'], 'B': ['A'], 'C': []}, 'A')  # ['A', 'B']`,starter:`def reachable(trains, start):
    seen = {start}
    waiting = [start]
    # Visit until nothing is waiting.
    return sorted(seen)
`,hint:'Use while waiting: with node = waiting.pop(). Add a neighbor to seen at the same moment you add it to waiting, so it can’t get in twice.',
 tests:[['One station can’t be reached',[{A:['B'],B:['A'],C:[]},'A'],['A','B']],['No neighbors',[{A:['B'],B:['A'],C:[]},'C'],['C']],['A long line',[{A:['B'],B:['A','C'],C:['B','D'],D:['C']},'A'],['A','B','C','D']],['A circle',[{A:['B'],B:['C'],C:['A']},'B'],['A','B','C']],['One-way tracks',[{A:['B'],B:[]},'B'],['B']]],
 solution:`def reachable(trains, start):
    seen = {start}
    waiting = [start]
    while waiting:
        node = waiting.pop()
        for other in trains[node]:
            if other not in seen:
                seen.add(other)
                waiting.append(other)
    return sorted(seen)`},
 'What is the difference between breadth-first and depth-first search?','Breadth-first search uses a queue and visits level by level, so it finds the path with the fewest steps when every connection counts the same. Depth-first search uses a stack or recursion and follows one path to its end first. Both need a set of seen nodes, and both take O(nodes + connections) time.'),

lesson('Intervals','Sort time ranges, then compare neighbors.','interval','howto/sorting.html',[
 s('An interval is a start and an end, such as a meeting from 9 to 11. Two intervals overlap when each one starts before the other ends.',
`def overlap(a, b):
    return a[0] < b[1] and b[0] < a[1]

print(overlap([9, 11], [10, 12]), overlap([9, 10], [11, 12]))`,['True True','False True','True False'],2,'10 is between 9 and 11, so the first two overlap. The second pair is over before the other starts.'),
 s('Always ask what happens when two intervals only touch. It decides between `<` and `<=`.',
`first, second = [9, 10], [10, 11]
print(second[0] < first[1], second[0] <= first[1])`,['True True','False True','False False'],1,'With `<` they don’t overlap, and with `<=` they do. The problem has to tell you which one it means.'),
 s('Almost every interval problem starts by sorting. Python sorts lists of pairs by their first item. A `key` can choose something else.',
`meetings = [[5, 6], [1, 9], [2, 3]]
print(sorted(meetings)[0], sorted(meetings, key=lambda m: m[1])[0])`,['[1, 9] [2, 3]','[5, 6] [2, 3]','[1, 9] [1, 9]'],0,'[1, 9] starts first, but [2, 3] ends first.'),
 s('After sorting by start, an interval can only overlap the ones just before it. So you need one pass, not every pair.',null,['O(n²), because of the pairs','O(n), because of the pass','O(n log n), because of the sort'],2,'The pass afterwards is only O(n), so the sort decides the total.','You sort n intervals and then go through them once. How long does it take?')],
 {goal:'Check whether one person can attend every meeting.',todo:['Finish `can_attend(meetings)`. It gets a list of `[start, end]` pairs, in any order.','Sort the meetings by their start.','Compare each meeting with the one before it. If it starts before that one ends, return `False`.','If none overlap, return `True`. Meetings that only touch, such as `[9, 10]` and `[10, 11]`, are fine.'],
 example:`can_attend([[13, 14], [9, 10]])  # True
can_attend([[9, 11], [10, 12]])  # False`,starter:`def can_attend(meetings):
    meetings = sorted(meetings)
    # Compare each meeting with the one before it.
`,hint:'Loop with for i in range(1, len(meetings)). Compare meetings[i][0], the start, with meetings[i - 1][1], the previous end.',
 tests:[['Not in order, no overlap',[[[13,14],[9,10]]],true],['Two overlap',[[[9,11],[10,12]]],false],['They only touch',[[[9,10],[10,11]]],true],['No meetings',[[]],true],['One inside another',[[[1,9],[20,21],[2,3]]],false]],
 solution:`def can_attend(meetings):
    meetings = sorted(meetings)
    for i in range(1, len(meetings)):
        if meetings[i][0] < meetings[i - 1][1]:
            return False
    return True`},
 'How do you approach a problem about time ranges?','I ask whether ranges that only touch count as overlapping. Then I sort, usually by start, so that I only compare each range with the last one I kept. When I want to keep as many as possible, I sort by end. The sort makes it O(n log n).'),

lesson('Stacks','The last thing in is the first thing out.','stack','tutorial/datastructures.html#using-lists-as-stacks',[
 s('A stack is like a pile of plates: you add to the top and take from the top. A Python list does this with `append` and `pop`.',
`stack = []
stack.append('a')
stack.append('b')
stack.append('c')
stack.pop()
print(stack[-1])`,['c','b','a'],1,'c was on top, so it left first. `stack[-1]` looks at the top without removing it.'),
 s('Use a stack when the most recent thing has to be finished first. Brackets work this way, and so does the undo button.',
`stack = []
for c in '([':
    stack.append(c)
print('Close', stack.pop(), 'first')`,['Close [ first','Close ( first','Close ([ first'],0,'[ was opened last, so it has to be closed before (.'),
 s('Taking from an empty stack is an error, so check it first. An empty list counts as false.',
`stack = []
if stack and stack[-1] == '(':
    print('match')
else:
    print('no match')`,['match','an error','no match'],2,'`stack and …` stops at once when the stack is empty, so `stack[-1]` never runs.'),
 s('A stack can also hold things that are waiting for an answer. When a new item answers some of them, you take those off the top.',
`waiting = [70, 65, 60]
today = 68
while waiting and waiting[-1] < today:
    waiting.pop()
print(waiting)`,['[70]','[70, 65, 60]','[]'],0,'68 is warmer than 60 and 65, so both leave. 70 is still waiting. This is called a monotonic stack, because its numbers stay in order.')],
 {goal:'Remove neighboring letters that are the same, until none are left.',todo:['Finish `remove_pairs(text)`.','Go through the text one letter at a time, and keep a stack.','If the letter is the same as the top of the stack, take the top off. Both letters are gone.','Otherwise, put the letter on the stack.','Return what is left on the stack as a string.'],
 example:`remove_pairs('abbac')  # 'c'`,starter:`def remove_pairs(text):
    stack = []
    # Compare each letter with the top of the stack.
    return ''.join(stack)
`,hint:'In abbac, bb goes first. That puts the two a’s next to each other, and the stack handles this by itself. Check that the stack isn’t empty before you use stack[-1].',
 tests:[['One pair makes another',['abbac'],'c'],['Nothing to remove',['abc'],'abc'],['Everything goes',['noon'],''],['An empty string',[''],''],['Three in a row',['aaa'],'a']],
 solution:`def remove_pairs(text):
    stack = []
    for letter in text:
        if stack and stack[-1] == letter:
            stack.pop()
        else:
            stack.append(letter)
    return ''.join(stack)`},
 'When would you use a stack?','When the most recent item has to be handled first: matching brackets, undo, or visiting a graph depth-first. It also helps when items wait for a later one, such as the next warmer day. Adding and removing at the top are both O(1).'),

lesson('Dynamic programming','Solve small versions first, and remember the answers.','dynamic-programming','library/functools.html#functools.cache',[
 s('Some problems are made of smaller copies of themselves. In the Fibonacci numbers, each one is the sum of the two before it. Plain recursion works, but it solves the same small problems again and again.',
`calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(6), calls)`,['8 6','8 25','8 7'],1,'It took 25 calls for such a small number. For 40 it would take over 300 million.'),
 s('The fix is to remember each answer. This is called memoization, and Python’s `cache` does it for you.',
`from functools import cache
calls = 0

@cache
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(6), calls)`,['8 7','8 25','6 7'],0,'Each number from 0 to 6 is worked out once.'),
 s('You can also start with the smallest answers and build up in a list. There is no recursion, and it is easier to follow step by step.',
`best = [0, 1]
for n in range(2, 7):
    best.append(best[n - 1] + best[n - 2])
print(best)`,['[0, 1, 2, 3, 4, 5, 6]','[0, 1, 1, 2, 3, 5]','[0, 1, 1, 2, 3, 5, 8]'],2,'Every new answer uses the two before it. If you only need the last two, you can keep two variables instead of a list.'),
 s('To find the rule, look at the last choice you make. Say you take from a house or skip it, and you can never take from two next to each other.',null,['The best up to the previous house, plus 9','The best up to two houses back, plus 9','Just 9'],1,'If you take this house, the previous one is not allowed. Then compare that with skipping, and keep the larger.','This house has 9. What is the best total if you take it?')],
 {goal:'Climb a staircase as cheaply as possible.',todo:['Finish `cheapest(costs)`. `costs[i]` is what you pay when you stand on step `i`. There are at least two steps.','You can start on step 0 or step 1.','From a step, you can go up 1 or 2 steps.','The top is just after the last step. Return the lowest total cost to get there.'],
 note:'Work out the cheapest way to reach each step, starting from the bottom.',
 example:`cheapest([10, 15, 20])  # 15
cheapest([1, 100, 1, 1])  # 2`,starter:`def cheapest(costs):
    # reach[i] is the cheapest way to get to step i, before paying for it.
    # Getting to step 0 or step 1 is free, because you can start there.
    reach = [0, 0]
    return reach[-1]
`,hint:'You come to step i from step i - 1 or step i - 2, and you pay for the one you leave. So reach[i] is the smaller of reach[i - 1] + costs[i - 1] and reach[i - 2] + costs[i - 2]. Go up to i = len(costs), which is the top.',
 tests:[['Start on step 1 and jump',[[10,15,20]],15],['Avoid the expensive step',[[1,100,1,1]],2],['Two steps',[[5,3]],3],['Free steps',[[0,0,0]],0],['A longer staircase',[[1,100,1,1,1,100,1,1,100,1]],6]],
 solution:`def cheapest(costs):
    reach = [0, 0]
    for i in range(2, len(costs) + 1):
        one = reach[i - 1] + costs[i - 1]
        two = reach[i - 2] + costs[i - 2]
        reach.append(min(one, two))
    return reach[-1]`},
 'What is dynamic programming, and how do you spot it?','It means solving smaller versions of a problem and reusing their answers. I look for two signs: the best answer is built from the best answers to smaller parts, and the same parts come up again and again. I write the rule for the last choice, set the first answers, and then either cache a recursive function or fill a list.'),

lesson('Big O','Say how much slower your code gets when the input grows. Interviewers ask this after almost every problem.','study-cheatsheet','library/timeit.html',[
 s('Big O describes how the work grows with the size of the input, n. It isn’t about seconds. Here the inner line runs once for every pair.',
`steps = 0
n = 10
for i in range(n):
    for j in range(n):
        steps += 1
print(steps)`,['20','100','10'],1,'A loop inside a loop gives n × n steps, so this is O(n²). With 20 items it would take 400: twice the input, four times the work.'),
 s('Halving is the opposite. Count how often you can halve a number before you reach 1.',
`steps = 0
n = 1000
while n > 1:
    n = n // 2
    steps += 1
print(steps)`,['500','100','9'],2,'That is O(log n). A million items take only about 20 steps.'),
 s('Only the fastest-growing part counts, and constant factors are dropped. Two loops after each other are n + n steps, which is still O(n).',null,['O(n²)','O(n)','O(2n + 5)'],0,'n² + 3n grows like n² when n gets large, so the 3n disappears.','A function takes n² + 3n steps. What is its Big O?'),
 s('Some lines hide a loop. Searching a list with `in`, slicing it, or `insert(0, x)` can touch every item. In a set, `in` takes about O(1).',null,['O(n), because there is one loop','O(log n)','O(n²), because `in` searches the list each time'],2,'The loop runs n times, and each search can take n steps. With a set it would be O(n).','You loop over n names and check `if name in other_list` each time. Both lists have n names. How slow is that?'),
 s('Space works the same way: count the extra memory you use. The input itself usually doesn’t count, but waiting function calls do.',null,['O(n) space','O(1) space','O(n²) space'],1,'Three variables stay three variables, however long the list is.','You go through a list with three variables and make no new list. How much extra space is that?')],
 {goal:'Turn a slow function into a fast one.',todo:['`shared(first, second)` counts how many numbers in `first` are also in `second`. It works, but it takes O(n²) time.','Rewrite it so that it takes O(n) time. The results must stay the same.','A number that appears twice in `first` counts twice.','The last test uses 1,000 numbers and counts how often you compare two of them. The slow version doesn’t pass it.'],
 note:'It counts comparisons, not seconds, so a slow computer doesn’t matter.',
 example:`shared([1, 2, 3], [2, 3, 4])  # 2
shared([5, 5], [5])  # 2`,starter:`def shared(first, second):
    count = 0
    for a in first:
        for b in second:
            if a == b:
                count += 1
                break
    return count
`,hint:'The inner loop only asks “is a in second?” Put second into a set before the loop, and the answer comes at once.',
 tests:[['Some in both',[[1,2,3],[2,3,4]],2],['A number twice',[[5,5],[5]],2],['Nothing in both',[[1],[2]],0],['An empty list',[[],[1]],0],['Fast enough for 1,000 numbers',[upTo(1000),upTo(1000).reverse()],1000,{compares:5000,show:'shared(1,000 numbers, the same ones backwards)'}]],
 solution:`def shared(first, second):
    known = set(second)
    count = 0
    for a in first:
        if a in known:
            count += 1
    return count`},
 'What is Big O, and why do we use it?','It describes how time or memory grows as the input grows, ignoring constant factors and smaller parts. It lets us compare solutions without measuring on one computer. I say what n is, count the nested loops and hidden loops such as searching a list, and give both time and space.'),

lesson('Sliding window','Look at a stretch of a list, and move it along without starting over.','array','tutorial/datastructures.html',[
 s('A window is a stretch of neighbors in a list. To move it by one, add the new item and take away the one that drops out. You don’t add everything up again.',
`values = [2, 5, 1, 8]
total = 2 + 5
total += values[2] - values[0]
print(total)`,['8','13','6'],2,'The window was [2, 5] and is now [5, 1]. 7 + 1 - 2 is 6.'),
 s('A window can also change its size. The right end moves on every time. The left end only catches up when the window breaks a rule. Here the sum may be at most 7.',
`values = [4, 2, 1, 5]
left = total = 0
for right in range(len(values)):
    total += values[right]
    while total > 7:
        total -= values[left]
        left += 1
print(left, total)`,['2 6','1 8','0 12'],0,'Adding 5 makes 12, which is too much. Dropping 4 leaves 8, and dropping 2 leaves 6. The window is [1, 5].'),
 s('There is a loop inside a loop here, but it isn’t O(n²).',null,['O(log n), because the window shrinks','O(n), because each end only moves forward','O(n²), because of the two loops'],1,'Each item enters the window once and leaves at most once. That is at most 2n moves.','How long does the last example take for n numbers?'),
 s('Windows fit questions about neighbors: the longest, shortest or best stretch that follows a rule.',null,['The longest stretch without a repeated letter','The two largest numbers in a list','Whether two words have the same letters'],0,'Look for the words “substring” or “subarray”, which mean neighbors. If the items don’t have to be next to each other, a window doesn’t help.','Which question fits a sliding window?')],
 {goal:'Find the largest sum of neighbors.',todo:['Finish `best_sum(values, size)`. `values` is a list of whole numbers, and `size` is how many neighbors to add.','Add up the first `size` numbers. That is your first window.','Then move the window one step at a time: add the new number, and take away the one that drops out.','Return the largest sum you saw. `size` is at least 1, and never larger than the list.'],
 example:`best_sum([2, 5, 1, 8], 2)  # 9
best_sum([4, -1, 3], 1)  # 4`,starter:`def best_sum(values, size):
    total = sum(values[:size])
    best = total
    # Move the window from here.
    return best
`,hint:'Let i go from size to the end of the list. The new number is values[i], and the one that drops out is values[i - size].',
 tests:[['Two neighbors',[[2,5,1,8],2],9],['Windows of one',[[4,-1,3],1],4],['The whole list',[[1,2,3],3],6],['Only negative numbers',[[-5,-2,-3],2],-5],['The best is in the middle',[[1,9,9,1,1],2],18]],
 solution:`def best_sum(values, size):
    total = sum(values[:size])
    best = total
    for i in range(size, len(values)):
        total += values[i] - values[i - size]
        best = max(best, total)
    return best`},
 'How does a sliding window make a solution faster?','It keeps the result for one stretch and updates it when an end moves, instead of working it out again. Both ends only move forward, so it takes O(n) time. I use it for the longest, shortest or best substring or subarray that follows a rule.'),

lesson('Sorting','Put things in order, and know what it costs.','sorting-searching','howto/sorting.html',[
 s('`sorted` gives you a new list. `list.sort()` changes the list itself, and returns `None`. Mixing them up is a common bug.',
`values = [3, 1, 2]
result = values.sort()
print(result, values)`,['[1, 2, 3] [3, 1, 2]','None [1, 2, 3]','[1, 2, 3] [1, 2, 3]'],1,'The list was sorted in place, so there is nothing to return.'),
 s('A `key` function says what to compare. For more than one rule, return a tuple: Python compares the first part, and looks at the next one only when those are equal.',
`words = ['pear', 'fig', 'kiwi']
print(sorted(words, key=lambda w: (len(w), w)))`,["['fig', 'kiwi', 'pear']","['fig', 'pear', 'kiwi']","['kiwi', 'pear', 'fig']"],0,'“fig” is shortest. The other two have the same length, so the alphabet decides.'),
 s('Python’s sort is stable: items that compare as equal stay in the order they were in.',
`orders = [('Mia', 2), ('Aki', 1), ('Ken', 2)]
orders.sort(key=lambda o: o[1])
print([name for name, _ in orders])`,["['Aki', 'Ken', 'Mia']","['Mia', 'Aki', 'Ken']","['Aki', 'Mia', 'Ken']"],2,'Mia and Ken both have 2, and Mia came first.'),
 s('Merge sort cuts the list in half until each piece has one item, then joins the sorted pieces. There are about log n rounds of joining, and each one touches all n items.',null,['O(n log n)','O(n)','O(n²)'],0,'Sorting by comparing can’t do better than this in the general case. Quicksort is also O(n log n) on average, but O(n²) when it splits badly.','How long does merge sort take?')],
 {goal:'Write merge sort yourself.',todo:['Finish `merge_sort(values)`. `values` is a list of numbers.','A list with 0 or 1 items is already sorted, so return it. That part is done.','Cut the list in the middle, and call `merge_sort` on each half.','Join the two sorted halves by always taking the smaller first number.','Return the new list. Don’t use `sort` or `sorted`.'],
 note:'Joining works as in the two pointers lesson.',
 example:`merge_sort([3, 1, 2])  # [1, 2, 3]
merge_sort([5, 5, 1])  # [1, 5, 5]`,starter:`def merge_sort(values):
    if len(values) < 2:
        return values
    middle = len(values) // 2
    # Sort both halves, then join them.
`,hint:'left = merge_sort(values[:middle]) and right = merge_sort(values[middle:]). Then use one position for each half, and add what is left over at the end.',
 tests:[['Three numbers',[[3,1,2]],[1,2,3]],['Equal numbers',[[5,5,1]],[1,5,5]],['An empty list',[[]],[]],['Backwards',[[9,7,5,3,1]],[1,3,5,7,9]],['Negative numbers',[[0,-4,8,-1]],[-4,-1,0,8]]],
 solution:`def merge_sort(values):
    if len(values) < 2:
        return values
    middle = len(values) // 2
    left = merge_sort(values[:middle])
    right = merge_sort(values[middle:])
    result = []
    i, j = 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]`},
 'Compare merge sort and quicksort.','Both split the problem and take O(n log n) on average. Merge sort always takes that long, is stable, and needs O(n) extra space. Quicksort sorts in place around a pivot, so it needs little memory, but it takes O(n²) if the pivots split badly. A random pivot makes that unlikely. In real code I use the built-in sort.'),

lesson('Linked lists','Follow and change a chain of items, without losing the rest of it.','linked-list','tutorial/classes.html',[
 s('In a linked list, each item, called a node, holds a value and the way to the next node. On LeetCode a node is an object with `.val` and `.next`.',
`class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

head = Node(1, Node(2, Node(3)))
print(head.next.val, head.next.next.next)`,['2 None','1 3','2 3'],0,'The first node is called the head. After the last node comes `None`.'),
 s('On this site, a node is a small list, `[value, next]`, so you can see all of it. To go through the chain, keep a variable that moves on.',
`node = [4, [7, [9, None]]]
total = 0
while node:
    total += node[0]
    node = node[1]
print(total)`,['4','3','20'],2,'It visits 4, 7 and 9, and stops at `None`. There are no positions to jump to, so reaching item i takes O(n).'),
 s('To reverse a chain, turn each arrow around. But when you change where a node points, you lose the rest, unless you saved it first.',
`before, node = None, [1, [2, None]]
while node:
    after = node[1]
    node[1] = before
    before, node = node, after
print(before)`,['[1, [2, None]]','[2, [1, None]]','[2, None]'],1,'`after` keeps the rest of the chain. At the end, `before` is the new head.'),
 s('Two pointers at different speeds find the middle: when the fast one reaches the end, the slow one is halfway.',null,['They never meet','They meet only at the head','The fast one catches up with the slow one'],2,'Inside the loop, the gap closes by one each step. If there is no loop, the fast one reaches the end. This is the usual way to detect a cycle with O(1) space.','What happens when the chain ends in a loop?'),
 s('When the head itself might change, put an extra node in front of it. It is often called a dummy node. Then every real node has one before it.',
`dummy = [0, [5, [6, None]]]
dummy[1] = dummy[1][1]
print(dummy[1])`,['[6, None]','[5, [6, None]]','[0, [6, None]]'],0,'We removed the first real node, without a special case. The answer starts after the dummy.')],
 {goal:'Remove every node with a certain value.',todo:['Finish `remove(head, value)`. `head` is a node, `[value, next]`, or `None` if the chain is empty.','Put a dummy node before the head, so you can remove the head too. That part is done.','Go along the chain. If the next node has the value, skip it by pointing past it. Otherwise, move on.','Return the chain after the dummy node.'],
 example:`remove([1, [2, [1, None]]], 1)  # [2, None]
remove([3, None], 3)  # None`,starter:`def remove(head, value):
    dummy = [0, head]
    node = dummy
    # Look at node[1], the next node, until there is none.
    return head
`,hint:'Loop while node[1]. If node[1][0] == value, set node[1] = node[1][1] and stay where you are, because the new next node might also have the value. Else, node = node[1].',
 tests:[['First and last',[[1,[2,[1,null]]],1],[2,null]],['The only node',[[3,null],3],null],['Two in a row',[[1,[5,[5,[2,null]]]],5],[1,[2,null]]],['Not in the chain',[[1,[2,null]],9],[1,[2,null]]],['An empty chain',[null,1],null]],
 solution:`def remove(head, value):
    dummy = [0, head]
    node = dummy
    while node[1]:
        if node[1][0] == value:
            node[1] = node[1][1]
        else:
            node = node[1]
    return dummy[1]`},
 'When is a linked list better than an array?','When I add or remove items in places I already hold, because that only changes a pointer and takes O(1). An array has to move the items behind it. But a linked list has no quick way to reach item i, uses extra memory for the pointers, and is harder on the processor’s cache. So arrays are the usual choice.'),

lesson('Recursion','Let a function solve a smaller version of its own problem.','recursion','library/sys.html#sys.setrecursionlimit',[
 s('A recursive function calls itself. It needs two parts: a base case, where it stops, and a step that gets closer to it.',
`def total(values):
    if not values:
        return 0
    return values[0] + total(values[1:])

print(total([4, 1, 5]))`,['4','10','0'],1,'It is 4 + total([1, 5]), and so on. The empty list is the base case.'),
 s('Each call waits for the one it started. Python keeps the waiting calls on the call stack, and finishes the last one first.',
`def down(n):
    if n == 0:
        return
    down(n - 1)
    print(n, end=' ')

down(3)`,['3 2 1','1 2 3','3 3 3'],1,'The print comes after the call, so down(3) prints only when down(2) has finished.'),
 s('Waiting calls need memory. Python stops at about 1,000 calls inside each other by default, with a RecursionError.',null,['O(1)','O(log n)','O(n)'],2,'There are n calls waiting at the deepest point. A loop would use O(1).','A function calls itself once for each of n items. How much space do the calls use?'),
 s('Trust the smaller call. Assume it returns the right answer for the smaller part, and only decide how to use it. Data that contains itself, such as folders, suits this best.',
`def size(folder):
    count = 0
    for item in folder:
        count += size(item) if isinstance(item, list) else 1
    return count

print(size(['a', ['b', 'c'], [['d']]]))`,['3','6','4'],2,'Lists are folders and strings are files. It finds all four files, however deep they are.')],
 {goal:'Turn a nested list into a flat one.',todo:['Finish `flatten(items)`. `items` is a list. Each item is a number, or another list like it.','Go through the items. Add a number to the result.','For a list, call `flatten` on it, and add everything it returns.','Return one list with all the numbers, in the same order.'],
 example:`flatten([1, [2, [3]], 4])  # [1, 2, 3, 4]
flatten([[], [5]])  # [5]`,starter:`def flatten(items):
    result = []
    # Look at each item. Is it a list or a number?
    return result
`,hint:'isinstance(item, list) tells you whether it is a list. Use result.extend(…) to add several items, and result.append(…) to add one.',
 tests:[['Lists inside lists',[[1,[2,[3]],4]],[1,2,3,4]],['An empty list inside',[[[],[5]]],[5]],['Already flat',[[1,2]],[1,2]],['Nothing',[[]],[]],['Very deep',[[[[[[7]]]],8]],[7,8]]],
 solution:`def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result`},
 'When would you use recursion, and what can go wrong?','I use it when the data or problem contains smaller copies of itself, such as trees or nested folders. I write the base case first, then trust the smaller call. Without a base case that is always reached, it never stops. Deep recursion uses O(depth) memory, and Python limits it, so for a long list I would use a loop.'),

lesson('Greedy and prefix sums','Two ways to go through a list only once: take the best choice now, or keep a running total.','array','library/itertools.html#itertools.accumulate',[
 s('A prefix sum is the total of everything up to a position. Once you have them, the sum of any stretch is one subtraction.',
`values = [3, 1, 4, 2]
sums = [0]
for value in values:
    sums.append(sums[-1] + value)
print(sums, sums[3] - sums[1])`,['[0, 3, 4, 8, 10] 5','[3, 4, 8, 10] 7','[0, 3, 4, 8, 10] 8'],0,'8 - 3 is 5, which is 1 + 4. The extra 0 at the start saves you a special case.'),
 s('A greedy solution takes the choice that looks best right now, and never goes back.',
`left = 63
used = []
for coin in [25, 10, 5, 1]:
    while left >= coin:
        used.append(coin)
        left -= coin
print(len(used), used)`,['4 [25, 25, 10, 3]','6 [25, 25, 10, 1, 1, 1]','7 [25, 10, 10, 10, 5, 1, 1]'],1,'Taking the largest coin first works for these coins.'),
 s('Greedy isn’t always right. You have to be able to say why the choice is safe.',null,['It takes 4 + 1 + 1, but 3 + 3 is better','It works: 4 + 1 + 1 is best','It never finishes'],0,'After taking 4, only 1s fit. If you find an example like this, use dynamic programming instead.','The coins are 1, 3 and 4, and you need 6. What happens when you always take the largest?'),
 s('Greedy solutions often start by sorting. The proof is usually a swap: if someone else’s best answer chose differently, swapping in your choice never makes it worse.',null,['The one that starts first','The shortest one','The one that ends first'],2,'It leaves the most time for the others. The one that starts first could last all day, and a short one could block two others.','You want to attend as many talks as possible. Which one do you choose first?')],
 {goal:'Answer many questions about sums, quickly.',todo:['Finish `range_sums(values, questions)`. Each question is a pair `[first, last]`, with positions in `values`.','First, build a list of prefix sums that starts with 0.','For each question, find the sum from `first` to `last`, with both ends included. Use one subtraction, not a loop.','Return a list with all the answers.'],
 example:`range_sums([3, 1, 4, 2], [[1, 2], [0, 3]])  # [5, 10]
range_sums([5], [[0, 0]])  # [5]`,starter:`def range_sums(values, questions):
    sums = [0]
    # Build the running totals, then answer the questions.
    answers = []
    return answers
`,hint:'sums[i] is the total of the first i numbers. The last number of a question is included, so you need sums[last + 1] - sums[first].',
 tests:[['Two questions',[[3,1,4,2],[[1,2],[0,3]]],[5,10]],['One number',[[5],[[0,0]]],[5]],['Negative numbers',[[-2,0,3],[[0,1],[1,2]]],[-2,3]],['No questions',[[1,2],[]],[]],['The last number',[[1,2,3],[[2,2]]],[3]]],
 solution:`def range_sums(values, questions):
    sums = [0]
    for value in values:
        sums.append(sums[-1] + value)
    answers = []
    for first, last in questions:
        answers.append(sums[last + 1] - sums[first])
    return answers`},
 'How do you know that a greedy solution is right?','I look for a reason why the choice is always safe. Often I can show that swapping it into any best answer doesn’t make that answer worse. I also try small examples that could break it, such as coins of 1, 3 and 4. If one does, I use dynamic programming.'),

lesson('Backtracking','Try a choice, go on from there, and take it back.','recursion','library/itertools.html#itertools.permutations',[
 s('Backtracking explores every option with recursion. It uses one list for the current choices. After each call, the last choice is taken off again.',
`path = []
def explore(n):
    if len(path) == n:
        print(''.join(path), end=' ')
        return
    for letter in 'ab':
        path.append(letter)
        explore(n)
        path.pop()

explore(2)`,['ab ba','aa ab ba bb','aa bb'],1,'It tries “a” with everything after it, then “b”. That is 2 × 2 results.'),
 s('Save a copy of the path, not the path itself. There is only one list, and it keeps changing.',
`path, wrong, right = [1, 2], [], []
wrong.append(path)
right.append(path[:])
path.pop()
print(wrong, right)`,['[[1, 2]] [[1, 2]]','[[1]] [[1]]','[[1]] [[1, 2]]'],2,'`wrong` holds the same list, so it lost the 2 as well. `path[:]` made a copy.'),
 s('Stop early when a path can’t work any more. This is called pruning, and it can save most of the work.',null,['As soon as the sum is above the target','Only when all numbers are used','Never, because you must try everything'],0,'All numbers are positive, so the sum can only grow. Every path from here is too large as well.','You look for positive numbers that add up to a target. When can you give up on a path?'),
 s('The number of results tells you how slow it must be.',null,['n²','2ⁿ','2n'],1,'Each item is in or out: 2 × 2 × 2 and so on. For 20 items that is about a million, so inputs are usually small.','How many selections can you make from n items?')],
 {goal:'List every correct way to write pairs of brackets.',todo:['Finish `brackets(n)`. It returns a list of strings, each with `n` pairs of `(` and `)`.','Build the text one character at a time. Try `(` first, then `)`.','You may add `(` while fewer than `n` are used.','You may add `)` only when there are more `(` than `)` so far.','Save the text when it has `2 * n` characters.'],
 note:'Strings can’t be changed, so text + "(" makes a new one, and there is nothing to take back.',
 example:`brackets(1)  # ['()']
brackets(2)  # ['(())', '()()']`,starter:`def brackets(n):
    result = []

    def explore(text, opened, closed):
        # Is it finished? If not, which characters may come next?
        pass

    explore('', 0, 0)
    return result
`,hint:'Inside explore, use two separate ifs, not if and else, because sometimes both characters are allowed. The first is: if opened < n: explore(text + "(", opened + 1, closed).',
 tests:[['One pair',[1],['()']],['Two pairs',[2],['(())','()()']],['Three pairs',[3],['((()))','(()())','(())()','()(())','()()()']],['No pairs',[0],['']]],
 solution:`def brackets(n):
    result = []

    def explore(text, opened, closed):
        if len(text) == 2 * n:
            result.append(text)
            return
        if opened < n:
            explore(text + '(', opened + 1, closed)
        if closed < opened:
            explore(text + ')', opened, closed + 1)

    explore('', 0, 0)
    return result`},
 'What is backtracking, and when do you use it?','It builds an answer step by step with recursion, and takes back the last choice when a path is finished or can’t work. I use it when I need all combinations, orders or arrangements, or any one that follows certain rules. It is exponential, so I stop bad paths as early as I can.'),

lesson('Shortest paths and ordering','Find the quickest way through a graph, or an order in which things can be done.','graph','library/heapq.html',[
 s('When every step costs the same, a breadth-first search finds the shortest way. It reaches everything one step away first, then two, and so on.',
`from collections import deque
roads = {'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}
steps, queue = {'A': 0}, deque(['A'])
while queue:
    at = queue.popleft()
    for to in roads[at]:
        if to not in steps:
            steps[to] = steps[at] + 1
            queue.append(to)
print(steps['D'])`,['1','3','2'],2,'B and C are one step away, and D is one more. The first time you reach a place is the shortest.'),
 s('When roads have different lengths, fewer steps can take longer. Dijkstra’s algorithm always goes on from the closest place, and a heap finds it.',
`import heapq
heap = [(1, 'C'), (9, 'B')]
time, at = heapq.heappop(heap)
heapq.heappush(heap, (time + 2, 'B'))
print(at, heapq.heappop(heap))`,["C (3, 'B')","B (9, 'B')","C (9, 'B')"],0,'Going through C takes 1 + 2 = 3, which beats the direct road of 9.'),
 s('Dijkstra treats a place as finished once it leaves the heap. That is only right when nothing later can make the way shorter.',null,['Roads of length 0','Roads with a negative length','Two roads of the same length'],1,'A negative road could make a finished place closer after all. The Bellman-Ford algorithm can handle that.','What would break it?'),
 s('Some graphs show what must happen first. A topological sort takes anything that waits for nothing, crosses it off, and repeats.',null,['They can be done in any order','They have to be done twice','They can never start, because they wait for each other'],2,'That is a circle, or cycle. It is how you find out that an order is impossible.','You have tasks left, but every one still waits for another. What does that mean?')],
 {goal:'Find the fewest steps through a maze.',todo:['Finish `shortest(maze)`. `maze` is a list of strings. `.` is free and `#` is a wall.','Start at the top left, and go to the bottom right. Both are always free.','You can move up, down, left or right.','Use a queue, and remember how many steps each square took.','Return the number of steps, or `-1` if there is no way.'],
 example:`shortest(['..', '#.'])  # 2
shortest(['.#', '#.'])  # -1`,starter:`from collections import deque

def shortest(maze):
    rows, cols = len(maze), len(maze[0])
    steps = {(0, 0): 0}
    queue = deque([(0, 0)])
    # Take a square from the front, and add its free neighbors.
    return -1
`,hint:'For each of the four neighbors, check that it is inside the maze, free, and not in steps yet. After the loop, return steps.get((rows - 1, cols - 1), -1).',
 tests:[['Around a corner',[['..','#.']],2],['No way',[['.#','#.']],-1],['One square',[['.']],0],['A long way around',[['...','##.','...','.##','...']],10],['Two ways',[['...','.#.','...']],4]],
 solution:`from collections import deque

def shortest(maze):
    rows, cols = len(maze), len(maze[0])
    steps = {(0, 0): 0}
    queue = deque([(0, 0)])
    while queue:
        r, c = queue.popleft()
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and maze[y][x] == '.' and (y, x) not in steps:
                steps[(y, x)] = steps[(r, c)] + 1
                queue.append((y, x))
    return steps.get((rows - 1, cols - 1), -1)`},
 'When do you use breadth-first search, and when Dijkstra’s algorithm?','Breadth-first search finds the shortest way when every step costs the same, in O(places + connections). If the costs differ and none is negative, I use Dijkstra with a heap, which takes O(connections × log places). For an order in which tasks depend on each other, I use a topological sort.'),

lesson('Tries','Store words letter by letter, so words that begin the same share their path.','trie','tutorial/datastructures.html#dictionaries',[
 s('A trie is a tree of letters. Each node is a dictionary from a letter to the next node. “tea” and “ten” share the path t, e.',
`trie = {}
for word in ['tea', 'ten']:
    node = trie
    for letter in word:
        node = node.setdefault(letter, {})
print(trie)`,["{'t': {'e': {'a': {}, 'n': {}}}}","{'tea': {}, 'ten': {}}","{'t': {'e': {'a': {}}}, 'n': {}}"],0,'`setdefault` goes to the next node, and creates it when it is missing.'),
 s('Following a path only shows that some word begins that way. To know that a word ends here, you need a mark.',
`trie = {'t': {'e': {'a': {'end': True}}}}
node = trie['t']['e']
print('end' in node, 'end' in node['a'])`,['True True','False True','False False'],1,'“te” is only a beginning, and “tea” is a word.'),
 s('Finding a word takes one step for each of its letters, however many words are stored.',null,['O(number of words)','O(all letters of all words)','O(length of the word)'],2,'A set is just as fast for whole words. But a set can’t tell you which words begin with “te” without looking at all of them.','How long does it take to look up a word in a trie?'),
 s('So choose a trie when beginnings matter.',null,['Suggesting words while someone types','Counting how often each word appears','Checking if a list has duplicates'],0,'After each letter, you are at the node for that beginning, and everything below it is a suggestion. For the other two, a dictionary or set is simpler.','Which of these fits a trie best?')],
 {goal:'Suggest the words that begin with what someone typed.',todo:['Finish `suggest(words, start)`. `words` is a list of strings, and `start` is what was typed.','Put every word in a trie. That part is done. A node with the key `end` finishes a word.','Follow the letters of `start`. If one is missing, return an empty list.','Collect every word below that node, and return them in alphabetical order.'],
 example:`suggest(['tea', 'ten', 'cup'], 'te')  # ['tea', 'ten']
suggest(['tea'], 'x')  # []`,starter:`def suggest(words, start):
    trie = {}
    for word in words:
        node = trie
        for letter in word:
            node = node.setdefault(letter, {})
        node['end'] = True
    # Go to the node for start, then collect the words below it.
`,hint:'Write a function collect(node, text). If "end" is in the node, save the text. Then call collect for every other key, with text + key. Sort the result at the end.',
 tests:[['Two of three',[['tea','ten','cup'],'te'],['tea','ten']],['Nothing begins that way',[['tea'],'x'],[]],['The start is a word itself',[['to','top'],'to'],['to','top']],['Nothing typed yet',[['b','a'],''],['a','b']],['No words',[[],'a'],[]]],
 solution:`def suggest(words, start):
    trie = {}
    for word in words:
        node = trie
        for letter in word:
            node = node.setdefault(letter, {})
        node['end'] = True
    node = trie
    for letter in start:
        if letter not in node:
            return []
        node = node[letter]
    found = []

    def collect(node, text):
        if 'end' in node:
            found.append(text)
        for key in node:
            if key != 'end':
                collect(node[key], text + key)

    collect(node, start)
    return sorted(found)`},
 'What is a trie good for, and when is a set better?','A trie stores words letter by letter, so I can find everything with the same beginning quickly. That suits suggestions, spell checking and searching a grid for many words. If I only need to know whether a whole word exists, a set is simpler and uses less memory.')
].sort((a,b)=>techniqueOrder.indexOf(a.title)-techniqueOrder.indexOf(b.title));
