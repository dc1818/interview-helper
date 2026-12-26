// More LeetCode-style problems, in our own words and with our own tests. They appear as the learner makes progress: see practice-path.js.
// Stage 1: first problems of a technique. 2: interview level. 3: mixed practice, where the technique isn't named. 4: hard.
// To add one later, append it here with its stage. It turns up by itself once the learner is ready.
export const tree='A tree is `None` when it is empty. Otherwise it is a list: `[value, left, right]`, where left and right are trees.';
export const node='A linked list is `None` when it is empty. Otherwise it is `[value, next]`, where next is the rest of the list.',listNode='LeetCode uses a ListNode with .val and .next instead of lists.';
const treeNode='LeetCode uses a TreeNode with .val, .left and .right instead of lists.',bst='In a binary search tree, everything on the left is smaller than the value, and everything on the right is larger.',grid='“Next to” means up, down, left or right, not diagonally.';
const T=(v,l=null,r=null)=>[v,l,r],L=(...v)=>v.reduceRight((next,x)=>[x,next],null);
const p=(stage,group,title,level,goal,gives,returns,rules,why,tests,hint,idea,cost,answer)=>({stage,group,title,level,goal,gives,returns,rules,why,tests,hint,idea,cost,answer});
const B='Backtracking',G='Greedy and prefix sums',S='Shortest paths and ordering',R='Tries',DP='Dynamic programming',GR='Graphs and grids';
export const moreProblems=[
// ---- First problems for four new techniques
p(1,G,'Find Pivot Index','Easy','Find the position where both sides of a list have the same sum.',[['values','a list of whole numbers']],'The first such position, or `-1` if there is none.',['The number at the position itself belongs to neither side.','A side with no numbers has a sum of 0.'],'Left of position 3 is 1 + 7 + 3 = 11, and right of it is 5 + 6 = 11.',
 [['In the middle',[[1,7,3,6,5,6]],3],['None',[[1,2,3]],-1],['At the start',[[2,1,-1]],0],['One number',[[9]],0]],
 'If you know the total and the sum on the left, how do you get the sum on the right without adding it up?','Keep the sum of everything so far. The right side is the total minus that, minus the current number.','O(n) time and O(1) space.',
`def solve(values):
    total, left = sum(values), 0
    for i, value in enumerate(values):
        if left == total - left - value:
            return i
        left += value
    return -1`),
p(1,G,'Jump Game','Medium','Say whether you can reach the end of a list by jumping.',[['values','a list of numbers, 0 or larger. Each one is the farthest you can jump from there']],'`True` if you can reach the last position. Otherwise, `False`.',['You start at position 0.','You may jump a shorter way than the number says.'],'Jump 1 step to position 1, then 3 steps to the end.',
 [['It works',[[2,3,1,1,4]],true],['Stuck on a zero',[[3,2,1,0,4]],false],['Already there',[[0]],true],['A zero you can jump over',[[2,0,1]],true]],
 'You don’t have to choose a jump. What is the farthest position you could reach so far?','Go along the list and keep the farthest position you can reach. If you get to a position beyond it, you are stuck.','O(n) time and O(1) space.',
`def solve(values):
    far = 0
    for i, jump in enumerate(values):
        if i > far:
            return False
        far = max(far, i + jump)
    return True`),
p(1,G,'Subarray Sum Equals K','Medium','Count the stretches of neighbors that add up to k.',[['values','a list of whole numbers'],['k','the sum you want']],'How many stretches there are, as a number.',['A stretch is one or more numbers next to each other.','Numbers can be negative, so a sliding window doesn’t work.'],'The first two 1s, and the last two.',
 [['Overlapping',[[1,1,1],2],2],['Two ways to make 3',[[1,2,3],3],2],['Negative numbers',[[1,-1,0],0],3],['None',[[5],3],0]],
 'The sum of a stretch is the sum up to its end minus the sum before its start. Which earlier sums would you like to have seen?','Keep the running sum, and count in a dictionary how often each sum came up. At each number, look up the running sum minus k. Start with one sum of 0.','O(n) time and O(n) space.',
`def solve(values, k):
    seen = {0: 1}
    total = count = 0
    for value in values:
        total += value
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`),
p(1,B,'Subsets','Medium','List every selection you can make from a list.',[['values','a list of different whole numbers']],'A list of lists, one for each selection.',['Include the empty selection and the whole list.','Keep the numbers in their original order.','List a selection before the longer ones that start with it: `[]`, `[1]`, `[1, 2]`, `[2]`. LeetCode accepts any order.'],'With two numbers there are four selections.',
 [['Two numbers',[[1,2]],[[],[1],[1,2],[2]]],['Three numbers',[[1,2,3]],[[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]],['Nothing',[[]],[[]]],['One number',[[7]],[[],[7]]]],
 'Record the current selection. Then try adding each later number, go on from there, and take it out again.','Backtracking: add a number, explore everything that starts that way, remove it, and try the next.','O(n × 2ⁿ) time, because there are 2ⁿ selections.',
`def solve(values):
    result, path = [], []

    def explore(start):
        result.append(path[:])
        for i in range(start, len(values)):
            path.append(values[i])
            explore(i + 1)
            path.pop()

    explore(0)
    return result`),
p(1,B,'Permutations','Medium','List every order a list can be in.',[['values','a list of different whole numbers']],'A list of lists, one for each order.',['Use every number exactly once in each.','Try the numbers in the order they are given, so the first result is the list itself. LeetCode accepts any order.'],'Three numbers have 3 × 2 × 1 = 6 orders.',
 [['Three numbers',[[1,2,3]],[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]],['Two numbers',[[5,4]],[[5,4],[4,5]]],['One number',[[9]],[[9]]]],
 'At each place, try every number that isn’t used yet. When is an order complete?','Add an unused number, explore, and remove it again. When all are used, save a copy.','O(n × n!) time.',
`def solve(values):
    result, path = [], []

    def explore():
        if len(path) == len(values):
            result.append(path[:])
            return
        for value in values:
            if value not in path:
                path.append(value)
                explore()
                path.pop()

    explore()
    return result`),
p(1,B,'Combination Sum','Medium','Find every way to make a total from a list of numbers.',[['values','a list of different numbers, all 1 or larger, smallest first'],['target','the total']],'A list of lists, one for each way.',['You can use a number as often as you like.','The order inside a way doesn’t matter: `[2, 3]` and `[3, 2]` are the same one. List it smallest first.','Try smaller numbers first. LeetCode accepts any order.'],'2 + 2 + 3 is 7, and 7 is 7.',
 [['Two ways',[[2,3,6,7],7],[[2,2,3],[7]]],['Impossible',[[2],3],[]],['Three ways',[[2,3,5],8],[[2,2,2,2],[2,3,3],[3,5]]]],
 'After you choose a number, only allow that one and later ones. That way no combination comes twice.','Add a number, explore with what is left of the target, and remove it. Stop as soon as a number is too large.','Exponential in the worst case. Stopping early saves a lot.',
`def solve(values, target):
    result, path = [], []

    def explore(start, left):
        if left == 0:
            result.append(path[:])
            return
        for i in range(start, len(values)):
            if values[i] > left:
                break
            path.append(values[i])
            explore(i, left - values[i])
            path.pop()

    explore(0, target)
    return result`),
p(1,S,'Rotting Oranges','Medium','Find out how long it takes until every orange in a box is rotten.',[['grid','a list of rows. 0 is empty, 1 is a fresh orange, and 2 is a rotten one']],'The number of minutes, or `-1` if some orange never rots.',['Every minute, each fresh orange next to a rotten one becomes rotten.',grid,'If there are no fresh oranges, the answer is 0.'],'The rot spreads one step a minute, and the far corner is four steps away.',
 [['It reaches all',[[[2,1,1],[1,1,0],[0,1,1]]],4],['One is out of reach',[[[2,1,1],[0,1,1],[1,0,1]]],-1],['Nothing fresh',[[[0,2]]],0],['Two rotten ones',[[[2,1,1,2]]],1]],
 'Start with all the rotten ones at once. Everything they reach in minute 1 is the start for minute 2.','A breadth-first search with several starting points. Each round of the queue is one minute.','O(rows × columns) time and space.',
`def solve(grid):
    rows, cols = len(grid), len(grid[0])
    now = [(r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2]
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while now and fresh:
        minutes += 1
        after = []
        for r, c in now:
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and grid[y][x] == 1:
                    grid[y][x] = 2
                    fresh -= 1
                    after.append((y, x))
        now = after
    return -1 if fresh else minutes`),
p(1,S,'Course Schedule','Medium','Say whether you can finish every course.',[['count','how many courses there are, numbered from 0'],['needs','a list of pairs. `[a, b]` means you must finish b before a']],'`True` if you can finish them all. Otherwise, `False`.',['It is impossible when courses wait for each other in a circle.'],'Take 0 first, then 1.',
 [['One after the other',[2,[[1,0]]],true],['They wait for each other',[2,[[1,0],[0,1]]],false],['No conditions',[3,[]],true],['A circle of three',[4,[[1,0],[2,1],[3,2],[1,3]]],false]],
 'Which courses can you take right away? What changes after you finish one of them?','Topological sort: count how many courses each one waits for. Take those with 0, lower the count of those that waited, and repeat. If you can take all, there is no circle.','O(courses + pairs) time and space.',
`from collections import deque

def solve(count, needs):
    opens = [[] for _ in range(count)]
    waits = [0] * count
    for course, before in needs:
        opens[before].append(course)
        waits[course] += 1
    ready = deque(c for c in range(count) if waits[c] == 0)
    taken = 0
    while ready:
        done = ready.popleft()
        taken += 1
        for course in opens[done]:
            waits[course] -= 1
            if waits[course] == 0:
                ready.append(course)
    return taken == count`),
p(1,S,'Network Delay Time','Medium','Find out when the last computer gets a message.',[['times','a list of `[from, to, time]`: how long a message takes in that direction'],['n','how many computers there are, numbered from 1'],['start','the computer that sends the message']],'The time when all have it, or `-1` if one never gets it.',['Messages travel along all connections at the same time.','Times are never negative.'],'2 reaches 1 and 3 after 1, and 4 after 2.',
 [['Four computers',[[[2,1,1],[2,3,1],[3,4,1]],4,2],2],['Wrong direction',[[[1,2,1]],2,2],-1],['A detour is faster',[[[1,2,9],[1,3,1],[3,2,2]],3,1],3],['Only one',[[],1,1],0]],
 'Breadth-first search counts steps, but here steps have different lengths. Which computer should you look at next?','Dijkstra’s algorithm: a heap always gives you the closest computer you haven’t finished. Its time is final. Then offer new times to its neighbors.','O(connections × log connections) time.',
`import heapq

def solve(times, n, start):
    links = {}
    for a, b, time in times:
        links.setdefault(a, []).append((b, time))
    done = {}
    heap = [(0, start)]
    while heap:
        time, at = heapq.heappop(heap)
        if at in done:
            continue
        done[at] = time
        for to, more in links.get(at, []):
            if to not in done:
                heapq.heappush(heap, (time + more, to))
    return max(done.values()) if len(done) == n else -1`),
p(1,R,'Longest Common Prefix','Easy','Find the beginning that all words share.',[['words','a list with at least one word, in small letters']],'The shared beginning as a string. If there is none, return an empty string.',['It has to be at the start of every word.'],'All three words start with “fl”.',
 [['Three words',[['flower','flow','flight']],'fl'],['Nothing in common',[['dog','car']],''],['One word',[['tea']],'tea'],['One is the start of another',[['ab','abc']],'ab'],['An empty word',[['','a']],'']],
 'Compare the first letters of all words, then the second letters. When do you stop?','Go letter by letter through the first word, and stop when another word ends or differs. In a trie, you would follow the path until it splits.','O(all letters) time.',
`def solve(words):
    for i, letter in enumerate(words[0]):
        for word in words[1:]:
            if i == len(word) or word[i] != letter:
                return words[0][:i]
    return words[0]`),
p(1,R,'Implement Trie (Prefix Tree)','Medium','Build a trie, and use it to look up words and beginnings.',[['steps','a list of steps, done in order: `["insert", word]`, `["search", word]` or `["startsWith", prefix]`']],'A list with one `True` or `False` for each `search` and `startsWith`.',['`search` finds only whole words that were inserted.','`startsWith` is `True` if any inserted word begins that way.','Build it from dictionaries, one for each letter. On LeetCode you write a class with these three methods.'],'“app” was not inserted as a word at first, but “apple” begins with it.',
 [['Words and beginnings',[[['insert','apple'],['search','app'],['startsWith','app'],['insert','app'],['search','app']]],[false,true,true]],['An empty trie',[[['search','a'],['startsWith','a']]],[false,false]],['Longer than any word',[[['insert','to'],['search','too']]],[false]]],
 'Each node is a dictionary from a letter to the next node. How do you mark that a word ends at a node?','Follow the letters, and create missing nodes when you insert. A special key marks the end of a word, and only `search` checks it.','O(length of the word) time for each step.',
`def solve(steps):
    root, result = {}, []
    for kind, word in steps:
        node = root
        if kind == 'insert':
            for letter in word:
                node = node.setdefault(letter, {})
            node['end'] = True
            continue
        for letter in word:
            node = node.get(letter)
            if node is None:
                break
        found = node is not None
        result.append(found and (kind == 'startsWith' or 'end' in node))
    return result`),
p(1,R,'Replace Words','Medium','Shorten the words in a sentence to their roots.',[['roots','a list of short words'],['sentence','words with one space between them']],'The new sentence.',['Replace a word when it begins with a root.','If several roots fit, use the shortest.','Leave other words as they are.'],'“cattle” begins with “cat”, “rattled” with “rat” and “battery” with “bat”.',
 [['Three roots',[['cat','bat','rat'],'the cattle was rattled by the battery'],'the cat was rat by the bat'],['The shortest root wins',[['a','ab'],'abc b'],'a b'],['No root fits',[['x'],'tea time'],'tea time']],
 'Put the roots in a trie. When you follow the letters of a word, what does reaching the end of a root mean?','Walk down the trie letter by letter. The first end mark you meet is the shortest root.','O(all letters) time.',
`def solve(roots, sentence):
    trie = {}
    for root in roots:
        node = trie
        for letter in root:
            node = node.setdefault(letter, {})
        node['end'] = True

    def shorten(word):
        node = trie
        for i, letter in enumerate(word):
            if 'end' in node:
                return word[:i]
            if letter not in node:
                return word
            node = node[letter]
        return word

    return ' '.join(shorten(word) for word in sentence.split(' '))`),
// ---- Interview level
p(2,'Hash maps','Longest Consecutive Sequence','Medium','Find the longest run of numbers that follow each other.',[['values','a list of whole numbers in any order']],'The length of the run.',['The numbers can be anywhere in the list.','Try to do it in O(n) time, so without sorting.'],'1, 2, 3 and 4 are all there.',
 [['A run of four',[[100,4,200,1,3,2]],4],['An empty list',[[]],0],['Repeated numbers',[[1,2,2,3]],3],['Negative numbers',[[0,-1,5]],2]],
 'Put the numbers in a set. Where does a run start? Its first number has no number just below it.','Only count from numbers whose lower neighbor is missing. Each run is then counted once.','O(n) time and O(n) space.',
`def solve(values):
    numbers, best = set(values), 0
    for n in numbers:
        if n - 1 not in numbers:
            end = n
            while end + 1 in numbers:
                end += 1
            best = max(best, end - n + 1)
    return best`),
p(2,'Hash maps','Valid Sudoku','Medium','Say whether a sudoku breaks a rule so far.',[['board','nine rows. Each is a string of nine characters: a digit, or `.` for empty']],'`True` if no digit repeats in a row, a column or a 3 × 3 box. Otherwise, `False`.',['It doesn’t have to be solvable.','LeetCode gives each row as a list of characters. The same code works there.'],'No digit repeats anywhere.',
 [['A good board',[['53..7....','6..195...','.98....6.','8...6...3','4..8.3..1','7...2...6','.6....28.','...419..5','....8..79']],true],['Twice in a box',[['53..7....','6..195...','.58....6.','8...6...3','4..8.3..1','7...2...6','.6....28.','...419..5','....8..79']],false],['Twice in a column',[['1........','.........','.........','.........','1........','.........','.........','.........','.........']],false],['Empty',[['.........','.........','.........','.........','.........','.........','.........','.........','.........']],true]],
 'Go through the board once. For each digit, remember three things: its row, its column and its box. How do you number the boxes?','Keep one set. Add the digit together with its row, its column, and its box (row // 3, column // 3). If one is already there, it repeats.','O(1), because the board always has 81 squares.',
`def solve(board):
    seen = set()
    for r, row in enumerate(board):
        for c, digit in enumerate(row):
            if digit == '.':
                continue
            for place in (('row', r, digit), ('column', c, digit), ('box', r // 3, c // 3, digit)):
                if place in seen:
                    return False
                seen.add(place)
    return True`),
p(2,'Big O','Rotate Array','Medium','Move every item k places to the right.',[['values','a list'],['k','how many places, 0 or more']],'The rotated list.',['Items that fall off the end come back at the start.','`k` can be larger than the list.','LeetCode wants you to change the list itself. Try to use only O(1) extra space.'],'5, 6 and 7 move to the front.',
 [['Three places',[[1,2,3,4,5,6,7],3],[5,6,7,1,2,3,4]],['More than the length',[[1,2],3],[2,1]],['Not at all',[[1,2,3],0],[1,2,3]],['One item',[[9],5],[9]]],
 'Reverse the whole list and look at it. Which two parts still need turning around?','Reverse everything, then the first k items, then the rest. Use k modulo the length first.','O(n) time and O(1) space. Moving the list one place at a time would take O(n × k).',
`def solve(values, k):
    def turn(left, right):
        while left < right:
            values[left], values[right] = values[right], values[left]
            left += 1
            right -= 1

    n = len(values)
    k %= n
    turn(0, n - 1)
    turn(0, k - 1)
    turn(k, n - 1)
    return values`),
p(2,'Two pointers','Container With Most Water','Medium','Choose two walls that hold the most water between them.',[['heights','a list of wall heights, one step apart']],'The largest amount: the distance between the walls times the lower one.',['The walls in between don’t matter.','There are at least two walls.'],'The 8 and the 7 are 7 steps apart, and 7 × 7 is 49.',
 [['Nine walls',[[1,8,6,2,5,4,8,3,7]],49],['Two walls',[[1,1]],1],['Far apart wins',[[4,3,2,1,4]],16],['No height',[[0,5]],0]],
 'Start with the outermost walls. If you move the higher one inwards, can it ever get better?','Move the lower wall inwards each time. With that wall, every narrower pair holds less, so you can drop it.','O(n) time and O(1) space.',
`def solve(heights):
    left, right = 0, len(heights) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(heights[left], heights[right]))
        if heights[left] < heights[right]:
            left += 1
        else:
            right -= 1
    return best`),
p(2,'Sliding window','Permutation in String','Medium','Say whether a text contains a word with its letters in any order.',[['word','a string in small letters'],['text','a string in small letters']],'`True` if some stretch of `text` uses exactly the letters of `word`. Otherwise, `False`.',['The letters must be next to each other in `text`.'],'“ba” is in there, and it has the same letters as “ab”.',
 [['It is there',['ab','eidbaooo'],true],['Not next to each other',['ab','eidboaoo'],false],['The word is longer',['abc','ab'],false],['Repeated letters',['aab','cabaab'],true],['At the very end',['xy','aayx'],true]],
 'How long must the stretch be? Compare letter counts while a window of that length moves along.','Slide a window as long as the word, and keep its letter counts up to date. Compare them with the counts of the word.','O(n) time, because there are at most 26 different letters to compare.',
`from collections import Counter

def solve(word, text):
    size = len(word)
    want, have = Counter(word), Counter(text[:size])
    if want == have:
        return True
    for i in range(size, len(text)):
        have[text[i]] += 1
        have[text[i - size]] -= 1
        if want == have:
            return True
    return False`),
p(2,'Sliding window','Minimum Size Subarray Sum','Medium','Find the shortest stretch with a sum of at least the target.',[['target','the sum you need, 1 or larger'],['values','a list of numbers, all 1 or larger']],'The length of the stretch, or `0` if there is none.',['The numbers must be next to each other.'],'4 + 3 is 7.',
 [['Two are enough',[7,[2,3,1,2,4,3]],2],['One is enough',[4,[1,4,4]],1],['Not possible',[11,[1,1,1]],0],['It takes all',[6,[1,2,3]],3]],
 'Make the window longer until the sum is large enough. Then how short can you make it?','Add on the right. While the sum is large enough, save the length and drop a number on the left. This works because all numbers are positive.','O(n) time and O(1) space.',
`def solve(target, values):
    left = total = 0
    best = float('inf')
    for right, value in enumerate(values):
        total += value
        while total >= target:
            best = min(best, right - left + 1)
            total -= values[left]
            left += 1
    return 0 if best == float('inf') else best`),
p(2,'Binary search','Find Minimum in Rotated Sorted Array','Medium','Find the smallest number in a sorted list that was rotated.',[['values','different numbers. The list was sorted, then some from the front were moved to the end']],'The smallest number.',['Do it in O(log n) time.','The list may not have been rotated at all.'],'The list was 1 to 5, and 3, 4, 5 are now in front.',
 [['Rotated',[[3,4,5,1,2]],1],['Not rotated',[[11,13,15]],11],['One number',[[5]],5],['Two numbers',[[2,1]],1]],
 'Compare the middle number with the last one. Which half must hold the smallest?','If the middle is larger than the last number, the smallest is to the right of it. Otherwise it is the middle or to the left.','O(log n) time and O(1) space.',
`def solve(values):
    left, right = 0, len(values) - 1
    while left < right:
        middle = (left + right) // 2
        if values[middle] > values[right]:
            left = middle + 1
        else:
            right = middle
    return values[left]`),
p(2,'Binary search','Koko Eating Bananas','Medium','Find the slowest speed that still finishes in time.',[['piles','a list with the size of each pile of bananas'],['hours','how many hours there are, at least one for each pile']],'The smallest number of bananas an hour that is enough.',['Each hour, Koko eats from one pile only. If the pile runs out, she waits for the next hour.'],'At speed 4 the piles take 1, 2, 2 and 3 hours, which is 8.',
 [['Eight hours',[[3,6,7,11],8],4],['One hour for each pile',[[30,11,23,4,20],5],30],['Lots of time',[[5],10],1],['One extra hour',[[30,11,23,4,20],6],23]],
 'If a speed is fast enough, so is every faster one. What can you search for, then?','Binary search the answer itself, between 1 and the largest pile. For each speed, add up the hours.','O(n × log(largest pile)) time and O(1) space.',
`def solve(piles, hours):
    low, high = 1, max(piles)
    while low < high:
        speed = (low + high) // 2
        needed = sum((pile + speed - 1) // speed for pile in piles)
        if needed <= hours:
            high = speed
        else:
            low = speed + 1
    return low`),
p(2,'Sorting','Largest Number','Medium','Put numbers next to each other so they form the largest number.',[['values','a list of whole numbers, 0 or larger, with at least one item']],'The result as a string.',['Return a string, because it can get very long.','If all are zero, return `"0"`.'],'9, 5, 34, 3, 30 is the best order. 3 comes before 30, because 330 is larger than 303.',
 [['Different lengths',[[3,30,34,5,9]],'9534330'],['Two numbers',[[10,2]],'210'],['Only zeros',[[0,0]],'0'],['One number',[[7]],'7']],
 'For two numbers a and b, compare the texts “ab” and “ba”. Which should come first?','Sort with your own comparison: a comes before b when a + b, as text, is larger than b + a. `functools.cmp_to_key` turns that into a key.','O(n log n) comparisons.',
`from functools import cmp_to_key

def solve(values):
    def compare(a, b):
        if a + b == b + a:
            return 0
        return -1 if a + b > b + a else 1

    text = ''.join(sorted(map(str, values), key=cmp_to_key(compare)))
    return '0' if text[0] == '0' else text`),
p(2,'Linked lists','Add Two Numbers','Medium','Add two numbers that are stored as linked lists.',[['first','a linked list of digits, the last digit first'],['second','the same for the other number']],'The sum as a linked list, also with its last digit first.',[node,'The lists can have different lengths.',listNode],'342 + 465 is 807.',
 [['Three digits',[L(2,4,3),L(5,6,4)],L(7,0,8)],['Zero',[L(0),L(0)],L(0)],['Different lengths',[L(9,9),L(1)],L(0,0,1)],['No carry',[L(1),L(2,3)],L(3,3)]],
 'Add as you do on paper. What do you do when a sum is 10 or more?','Go through both lists together. Keep the last digit of each sum, and carry the 1. Go on while there are digits or a carry.','O(n + m) time.',
`def solve(first, second):
    dummy = [0, None]
    last, carry = dummy, 0
    while first or second or carry:
        total = carry
        if first:
            total += first[0]
            first = first[1]
        if second:
            total += second[0]
            second = second[1]
        carry, digit = divmod(total, 10)
        last[1] = [digit, None]
        last = last[1]
    return dummy[1]`),
p(2,'Linked lists','Reorder List','Medium','Take nodes from the front and the back in turn.',[['head','the first node of a list with at least one']],'The first node of the reordered list: first, last, second, second to last, and so on.',[node,'LeetCode wants you to change the list and return nothing. Here, return it.',listNode],'1, then 4 from the back, then 2, then 3.',
 [['Four nodes',[L(1,2,3,4)],L(1,4,2,3)],['Five nodes',[L(1,2,3,4,5)],L(1,5,2,4,3)],['One node',[L(1)],L(1)],['Two nodes',[L(1,2)],L(1,2)]],
 'You can’t walk backwards in a list. But you can reverse half of it.','Three steps you know: find the middle with a slow and a fast pointer, reverse the second half, and merge the two halves.','O(n) time and O(1) space.',
`def solve(head):
    slow = fast = head
    while fast[1] and fast[1][1]:
        slow = slow[1]
        fast = fast[1][1]
    node, slow[1], back = slow[1], None, None
    while node:
        node[1], back, node = back, node, node[1]
    front = head
    while back:
        after_front, after_back = front[1], back[1]
        front[1] = back
        back[1] = after_front
        front, back = after_front, after_back
    return head`),
p(2,'Stacks','Evaluate Reverse Polish Notation','Medium','Work out a calculation in which the sign comes after its two numbers.',[['tokens','a list of strings: whole numbers, or `+`, `-`, `*` and `/`']],'The result as a whole number.',['A sign uses the two results just before it.','Division drops the part after the point, also for negative numbers: -7 / 2 is -3.','The calculation is always written correctly.'],'2 + 1 is 3, and 3 × 3 is 9.',
 [['Two signs',[['2','1','+','3','*']],9],['The order matters',[['4','13','5','/','+']],6],['Only a number',[['42']],42],['A negative division',[['-7','2','/']],-3],['Minus',[['3','5','-']],-2]],
 'Where do you keep the numbers until a sign needs them? Which one was second?','Put numbers on a stack. At a sign, take off two, work it out, and put the result back. The first one you take off is the right-hand number.','O(n) time and space.',
`def solve(tokens):
    stack = []
    for token in tokens:
        if token not in ('+', '-', '*', '/'):
            stack.append(int(token))
            continue
        b, a = stack.pop(), stack.pop()
        if token == '+':
            stack.append(a + b)
        elif token == '-':
            stack.append(a - b)
        elif token == '*':
            stack.append(a * b)
        else:
            stack.append(int(a / b))
    return stack[0]`),
p(2,'Recursion','Pow(x, n)','Medium','Raise a number to a power, quickly.',[['x','a number'],['n','a whole number, which can be negative']],'x to the power of n.',['Don’t use `**` or `pow`.','A negative power means 1 divided by the positive one.','Multiplying n times is too slow when n is in the billions.'],'2 multiplied ten times is 1024.',
 [['A positive power',[2,10],1024],['Power zero',[5,0],1],['A negative power',[2,-2],0.25],['An odd power',[3,5],243],['A huge power',[1,2000000000],1]],
 'If you know x to the power of 5, how many multiplications do you need for 10?','Work out half the power once, and multiply it by itself. For an odd power, multiply by x once more.','O(log n) time and space.',
`def solve(x, n):
    if n < 0:
        return 1 / solve(x, -n)
    if n == 0:
        return 1
    half = solve(x, n // 2)
    return half * half * (x if n % 2 else 1)`),
p(2,'Trees','Binary Tree Level Order Traversal','Medium','List the values of a tree level by level.',[['root','the tree, or `None`']],'A list of levels. Each level is a list of values from left to right.',[tree,treeNode],'3 is at the top, then 9 and 20, then 15 and 7.',
 [['Three levels',[T(3,T(9),T(20,T(15),T(7)))],[[3],[9,20],[15,7]]],['An empty tree',[null],[]],['One value',[T(1)],[[1]]],['Only right',[T(1,null,T(2,null,T(3)))],[[1],[2],[3]]]],
 'Keep a list of all trees on the current level. How do you get the next level from it?','A breadth-first search. Go through one whole level at a time, and collect the children for the next.','O(n) time and space.',
`def solve(root):
    levels, now = [], [root] if root else []
    while now:
        levels.append([tree[0] for tree in now])
        now = [child for tree in now for child in tree[1:] if child]
    return levels`),
p(2,'Trees','Validate Binary Search Tree','Medium','Say whether a tree is a correct binary search tree.',[['root','the tree, or `None`']],'`True` if it is. Otherwise, `False`.',[tree,bst,'That goes for everything below, not only the next value. Equal values are not allowed.',treeNode],'1 is smaller than 2, and 3 is larger.',
 [['Correct',[T(2,T(1),T(3))],true],['Wrong further down',[T(5,T(4),T(6,T(3),T(7)))],false],['Equal values',[T(2,T(2))],false],['An empty tree',[null],true],['Wrong child',[T(5,T(1),T(4))],false]],
 'Comparing each value with its children isn’t enough. Which limits does a value get from everything above it?','Pass a lower and an upper limit down. Going left, the value becomes the upper limit. Going right, it becomes the lower one.','O(n) time, and O(height) space.',
`def solve(root, low=float('-inf'), high=float('inf')):
    if root is None:
        return True
    value, left, right = root
    return low < value < high and solve(left, low, value) and solve(right, value, high)`),
p(2,'Trees','Kth Smallest Element in a BST','Medium','Find the kth smallest value in a binary search tree.',[['root','a tree with at least k values'],['k','which one, starting at 1']],'The value.',[tree,bst,treeNode],'In order, the values are 1, 2, 3 and 4.',
 [['The smallest',[T(3,T(1,null,T(2)),T(4)),1],1],['In the middle',[T(5,T(3,T(2,T(1)),T(4)),T(6)),3],3],['The largest',[T(2,T(1),T(3)),3],3],['One value',[T(8),1],8]],
 'In which order must you visit left, value and right, so that the values come out sorted?','Go through the tree in order: left, then the value, then right. Stop at the kth one. A stack lets you stop early.','O(height + k) time and O(height) space.',
`def solve(root, k):
    stack = []
    while True:
        while root:
            stack.append(root)
            root = root[1]
        root = stack.pop()
        k -= 1
        if k == 0:
            return root[0]
        root = root[2]`),
p(2,'Trees','Lowest Common Ancestor of a Binary Search Tree','Medium','Find the lowest value in a tree that has both given values under it.',[['root','a binary search tree'],['a','a value in the tree'],['b','another value in the tree']],'The value where the paths to `a` and `b` split.',[tree,bst,'A value counts as being under itself.','LeetCode gives you nodes instead of values, and wants a node back.'],'2 is left of 6, and 8 is right of it.',
 [['They split at the top',[T(6,T(2,T(0),T(4)),T(8)),2,8],6],['One is above the other',[T(6,T(2,T(0),T(4)),T(8)),2,4],2],['Deeper down',[T(6,T(2,T(0),T(4)),T(8)),0,4],2],['Larger one first',[T(2,T(1),T(3)),3,1],2]],
 'Start at the top. If both values are smaller, where must you go?','If both are smaller, go left. If both are larger, go right. Otherwise, this is where they split.','O(height) time and O(1) space.',
`def solve(root, a, b):
    while True:
        if a < root[0] and b < root[0]:
            root = root[1]
        elif a > root[0] and b > root[0]:
            root = root[2]
        else:
            return root[0]`),
p(2,GR,'Max Area of Island','Medium','Find the size of the largest island.',[['grid','a list of rows. 1 is land and 0 is water']],'How many squares the largest island has, or `0` if there is no land.',['Land belongs to the same island when it is next to other land. '+grid],'The island on the left has three squares.',
 [['Two islands',[[[1,1,0],[1,0,0],[0,0,1]]],3],['No land',[[[0,0]]],0],['Only diagonal',[[[1,0],[0,1]]],1],['All land',[[[1,1],[1,1]]],4]],
 'You can already walk over an island. What should the walk return?','Start a search at each piece of land, and mark what you have visited. The search returns 1 plus what its neighbors return.','O(rows × columns) time and space.',
`def solve(grid):
    rows, cols = len(grid), len(grid[0])

    def size(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == 0:
            return 0
        grid[r][c] = 0
        return 1 + size(r + 1, c) + size(r - 1, c) + size(r, c + 1) + size(r, c - 1)

    return max(size(r, c) for r in range(rows) for c in range(cols))`),
p(2,GR,'Pacific Atlantic Water Flow','Medium','Find the squares from which water reaches both oceans.',[['heights','a list of rows with the height of each square']],'A list of `[row, column]` pairs, by row and then by column.',['The Pacific touches the top and left edges. The Atlantic touches the bottom and right edges.','Water flows to a square next to it that is the same height or lower.','LeetCode accepts any order.'],'From the top right and bottom left corners, water touches both oceans. The 3 can also flow both ways.',
 [['Two by two',[[[1,2],[2,3]]],[[0,1],[1,0],[1,1]]],['One square',[[[5]]],[[0,0]]],['All the same',[[[1,1],[1,1]]],[[0,0],[0,1],[1,0],[1,1]]],['A hole in the middle',[[[3,3,3],[3,1,3],[3,3,3]]],[[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2]]]],
 'Checking every square takes long. What if you start at the ocean and walk uphill?','Search uphill from each ocean’s edges. The answer is every square that both searches reached.','O(rows × columns) time and space.',
`def solve(heights):
    rows, cols = len(heights), len(heights[0])

    def uphill(start):
        seen, stack = set(start), list(start)
        while stack:
            r, c = stack.pop()
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and (y, x) not in seen and heights[y][x] >= heights[r][c]:
                    seen.add((y, x))
                    stack.append((y, x))
        return seen

    pacific = uphill([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    atlantic = uphill([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return [list(square) for square in sorted(pacific & atlantic)]`),
p(2,'Heaps','K Closest Points to Origin','Medium','Find the k points closest to the middle of a map.',[['points','a list of `[x, y]` pairs'],['k','how many you want']],'The k closest points, the closest first.',['The middle is `[0, 0]`. Distances go in a straight line.','No two points here have the same distance. LeetCode accepts any order.'],'[-2, 2] is closer than [1, 3].',
 [['The closest one',[[[1,3],[-2,2]],1],[[-2,2]]],['Two of three',[[[3,3],[5,-1],[-2,4]],2],[[3,3],[-2,4]]],['All of them',[[[2,0],[1,0]],2],[[1,0],[2,0]]]],
 'You don’t need the square root to compare distances. How do you keep only k points?','Compare x² + y². A heap that holds at most k points can drop the farthest. `heapq.nsmallest` does this for you.','O(n log k) time and O(k) space.',
`import heapq

def solve(points, k):
    return heapq.nsmallest(k, points, key=lambda point: point[0] ** 2 + point[1] ** 2)`),
p(2,'Intervals','Minimum Number of Arrows to Burst Balloons','Medium','Burst all balloons with as few arrows as possible.',[['balloons','a list of `[start, end]`: how wide each balloon is']],'The number of arrows.',['An arrow goes straight up at one position, and bursts every balloon there.','The ends of a balloon count too.'],'One arrow at 6 bursts two balloons, and one at 11 bursts the other two.',
 [['Two arrows',[[[10,16],[2,8],[1,6],[7,12]]],2],['None overlap',[[[1,2],[3,4],[5,6]]],3],['They touch at the ends',[[[1,2],[2,3]]],1],['No balloons',[[]],0]],
 'Sort the balloons by where they end. Where should the first arrow go, so that it bursts as many as possible?','Sort by the end. Shoot at the end of the first balloon that is left, and skip every balloon that starts before or at that point.','O(n log n) time.',
`def solve(balloons):
    arrows, last = 0, float('-inf')
    for start, end in sorted(balloons, key=lambda b: b[1]):
        if start > last:
            arrows += 1
            last = end
    return arrows`),
p(2,G,'Gas Station','Medium','Find where to start a round trip so that you never run out of gas.',[['gas','a list: how much you get at each station'],['cost','a list: how much it takes to reach the next station']],'The position to start at, or `-1` if it is impossible.',['You start with an empty tank and drive in a circle, always forward.','There is never more than one answer.'],'From station 3, the tank never goes below 0.',
 [['One place works',[[1,2,3,4,5],[3,4,5,1,2]],3],['Not enough gas',[[2,3,4],[3,4,3]],-1],['One station',[[5],[4]],0],['The first one',[[3,1],[1,2]],0]],
 'If you run out on the way from A to B, could any station between them have been a better start?','If the total gas is enough, an answer exists. Whenever the tank goes below 0, the start must be after that point, so begin again there.','O(n) time and O(1) space.',
`def solve(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start`),
p(2,G,'Task Scheduler','Medium','Find the shortest time to do all tasks, with a break between equal ones.',[['tasks','a list of letters. Each letter is a kind of task'],['n','how many steps must lie between two tasks of the same kind']],'The number of steps, including the ones where you wait.',['Each task takes one step, and you choose the order.'],'A, B, wait, A, B, wait, A, B.',
 [['With waiting',[['A','A','A','B','B','B'],2],8],['No break needed',[['A','A','B'],0],3],['Enough other tasks',[['A','A','B','C','D'],1],5],['One kind only',[['A','A','A'],2],7]],
 'Place the most common task first. How many gaps does that leave, and how long are they?','The most common kind sets the frame: (count - 1) blocks of n + 1 steps, plus one step for each kind that is just as common. The answer is that or the number of tasks, whichever is larger.','O(tasks) time.',
`from collections import Counter

def solve(tasks, n):
    counts = Counter(tasks).values()
    most = max(counts)
    ties = sum(count == most for count in counts)
    return max(len(tasks), (most - 1) * (n + 1) + ties)`),
p(2,B,'Word Search','Medium','Say whether a word can be found in a grid of letters.',[['board','a list of rows. Each row is a list of letters'],['word','the word to find']],'`True` if it is there. Otherwise, `False`.',['Each letter must be next to the one before it. '+grid,'You can’t use the same square twice.'],'Go right from A to B and C, then down to C, down to E, and left to D.',
 [['It turns corners',[[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'ABCCED'],true],['It would use a square twice',[[['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'ABCB'],false],['One letter',[[['A']],'A'],true],['Not there',[[['A','B']],'BC'],false]],
 'Follow the word letter by letter. How do you mark a square as used, and when do you free it again?','Try every start. Mark the square, search its neighbors for the next letter, and take the mark away when you come back.','O(squares × 3ᴸ) time, where L is the length of the word.',
`def solve(board, word):
    rows, cols = len(board), len(board[0])

    def follow(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False
        board[r][c] = '#'
        found = any(follow(y, x, i + 1) for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))
        board[r][c] = word[i]
        return found

    return any(follow(r, c, 0) for r in range(rows) for c in range(cols))`),
p(2,DP,'Unique Paths','Medium','Count the ways from the top left to the bottom right of a grid.',[['rows','how many rows'],['cols','how many columns']],'The number of different ways.',['You can only move right or down.'],'You go down once, at one of three places.',
 [['Two rows',[2,3],3],['Three by seven',[3,7],28],['One row',[1,5],1],['One square',[1,1],1]],
 'From which squares can you come to a square? What does that say about the number of ways?','The ways to a square are the ways to the one above plus the ways to the one on the left. One row is enough to remember.','O(rows × columns) time and O(columns) space.',
`def solve(rows, cols):
    ways = [1] * cols
    for _ in range(rows - 1):
        for c in range(1, cols):
            ways[c] += ways[c - 1]
    return ways[-1]`),
p(2,DP,'Longest Increasing Subsequence','Medium','Find how many numbers you can keep so that they only go up.',[['values','a list of whole numbers with at least one item']],'The largest possible count.',['Keep the original order. You may leave out any numbers.','Each number must be larger than the one before it, not equal.'],'2, 3, 7, 101 is one way.',
 [['Eight numbers',[[10,9,2,5,3,7,101,18]],4],['All equal',[[7,7,7]],1],['Only down',[[3,2,1]],1],['Already going up',[[1,2,3]],3],['Drop one in the middle',[[1,5,2,3]],3]],
 'What is the longest run that ends exactly at position i? Which earlier runs can it continue?','For each position, take the best of all earlier ones with a smaller number, plus 1. A binary search can make it faster.','O(n²) time and O(n) space. With binary search, O(n log n).',
`def solve(values):
    best = []
    for i, value in enumerate(values):
        best.append(1 + max((best[j] for j in range(i) if values[j] < value), default=0))
    return max(best)`),
p(2,DP,'Word Break','Medium','Say whether a text can be split into known words.',[['text','a string without spaces'],['words','a list of known words']],'`True` if it can. Otherwise, `False`.',['You can use a word more than once.','Every letter must belong to a word.'],'“tea” and “cup” are both known.',
 [['Two words',['teacup',['tea','cup']],true],['A word twice',['applepenapple',['apple','pen']],true],['Letters are left over',['catsandog',['cats','dog','sand','and','cat']],false],['The longest word is a trap',['aaab',['aa','a','ab']],true]],
 'Suppose you know that the first 3 letters can be split. What do you check next?','For each position, note whether the text up to there can be split. It can if some known word ends there, and the part before that word can be split too.','O(n × words × word length) time.',
`def solve(text, words):
    good = [True] + [False] * len(text)
    for end in range(1, len(text) + 1):
        good[end] = any(good[end - len(word)] and text[end - len(word):end] == word
                        for word in words if len(word) <= end)
    return good[-1]`),
p(2,S,'Course Schedule II','Medium','Find an order in which you can take every course.',[['count','how many courses there are, numbered from 0'],['needs','a list of pairs. `[a, b]` means you must finish b before a']],'A list with the order, or `[]` if it is impossible.',['When several courses are possible, take the one with the smallest number first. LeetCode accepts any correct order.'],'0 comes first, because 1 and 2 need it. 3 needs both.',
 [['Four courses',[4,[[1,0],[2,0],[3,1],[3,2]]],[0,1,2,3]],['A circle',[2,[[0,1],[1,0]]],[]],['The smallest number first',[3,[[0,2]]],[1,2,0]],['One course',[1,[]],[0]]],
 'It is the same idea as Course Schedule. What do you need to save on the way? And which structure always gives you the smallest?','Topological sort, saving each course as you take it. A heap holds the courses that are ready.','O((courses + pairs) × log courses) time.',
`import heapq

def solve(count, needs):
    opens = [[] for _ in range(count)]
    waits = [0] * count
    for course, before in needs:
        opens[before].append(course)
        waits[course] += 1
    ready = [c for c in range(count) if waits[c] == 0]
    order = []
    while ready:
        done = heapq.heappop(ready)
        order.append(done)
        for course in opens[done]:
            waits[course] -= 1
            if waits[course] == 0:
                heapq.heappush(ready, course)
    return order if len(order) == count else []`),
p(2,R,'Design Add and Search Words Data Structure','Medium','Store words, and find them even when some letters are unknown.',[['steps','a list of steps, done in order: `["add", word]` or `["search", pattern]`']],'A list with one `True` or `False` for each `search`.',['In a pattern, `.` stands for any one letter.','The pattern must fit a whole word.','On LeetCode you write a class with the methods addWord and search.'],'“.ad” fits “bad”, and “b..” does too, but “pad” was never added.',
 [['Dots',[[['add','bad'],['add','dad'],['search','pad'],['search','.ad'],['search','b..']]],[false,true,true]],['The length must fit',[[['add','tea'],['search','te'],['search','....']]],[false,false]],['Nothing added',[[['search','.']]],[false]]],
 'A normal letter gives you one way to go on in the trie. How many does a dot give you?','Search the trie with recursion. At a dot, try every next node.','O(length) for a normal word. With dots, up to the size of the trie.',
`def solve(steps):
    root, result = {}, []

    def find(node, word):
        if not word:
            return 'end' in node
        if word[0] == '.':
            return any(find(node[key], word[1:]) for key in node if key != 'end')
        return word[0] in node and find(node[word[0]], word[1:])

    for kind, word in steps:
        if kind == 'add':
            node = root
            for letter in word:
                node = node.setdefault(letter, {})
            node['end'] = True
        else:
            result.append(find(root, word))
    return result`),
// ---- Mixed practice: the technique isn't named
p(3,DP,'Decode Ways','Medium','Count the ways to read a row of digits as letters.',[['digits','a string of digits, with at least one']],'The number of ways.',['1 stands for A, 2 for B, and so on up to 26 for Z.','A number can’t start with 0, so `06` is not F.'],'It could be B B F, V F or B Z.',
 [['Three ways',['226'],3],['It starts with zero',['06'],0],['A zero that fits',['10'],1],['Too large for one letter',['27'],1],['Two zeros',['100'],0]],
 'Look at the last letter. It uses one digit or two.','Dynamic programming: the ways up to here are the ways without the last digit, if it isn’t 0, plus the ways without the last two, if they make 10 to 26.','O(n) time and O(1) space.',
`def solve(digits):
    before, now = 0, 1
    for i, digit in enumerate(digits):
        ways = now if digit != '0' else 0
        if i and 10 <= int(digits[i - 1:i + 1]) <= 26:
            ways += before
        before, now = now, ways
    return now`),
p(3,DP,'House Robber II','Medium','Take as much as you can from houses in a circle, but never from two next to each other.',[['values','a list with the amount in each house, with at least one house']],'The largest total.',['The first and the last house are next to each other.'],'You can’t take both 2s, so the 3 is best.',
 [['Three houses',[[2,3,2]],3],['Four houses',[[1,2,3,1]],4],['One house',[[5]],5],['The last one matters',[[1,1,1,9]],10]],
 'You can’t have both the first and the last house. Which two simpler problems does that give you?','Dynamic programming, twice: solve the row without the first house, and the row without the last. Take the better one.','O(n) time.',
`def solve(values):
    def row(houses):
        before = best = 0
        for value in houses:
            before, best = best, max(best, before + value)
        return best

    return max(values[0], row(values[1:]), row(values[:-1]))`),
p(3,'Two pointers','Palindromic Substrings','Medium','Count the pieces of a text that read the same both ways.',[['text','a string in small letters']],'How many there are.',['A piece is one or more characters next to each other.','Equal pieces at different places count separately.'],'Three single letters, “aa” twice, and “aaa”.',
 [['All the same',['aaa'],6],['Only single letters',['abc'],3],['Around a middle letter',['aba'],4],['An even length',['abba'],6]],
 'Every palindrome has a middle. How many middles are there in a text of n letters?','Two pointers: start at each letter, and at each gap between two letters, and move outwards while both sides match.','O(n²) time and O(1) space.',
`def solve(text):
    count = 0
    for middle in range(2 * len(text) - 1):
        left = middle // 2
        right = left + middle % 2
        while left >= 0 and right < len(text) and text[left] == text[right]:
            count += 1
            left -= 1
            right += 1
    return count`),
p(3,G,'Partition Labels','Medium','Cut a text into as many parts as possible, so that each letter is in only one part.',[['text','a string in small letters']],'A list with the length of each part.',['The parts, put back together in order, must give the text.'],'All a, b and c are in the first five letters, and d and e are in the rest.',
 [['Two parts',['abacbded'],[5,3]],['One part',['aba'],[3]],['Every letter alone',['abc'],[1,1,1]],['A letter far away',['abcab'],[5]]],
 'When you take a letter into a part, how far must that part go at least?','A greedy approach: note the last place of each letter. Extend the part to the farthest last place you meet, and cut when you get there.','O(n) time and O(1) space, because there are only 26 letters.',
`def solve(text):
    last = {letter: i for i, letter in enumerate(text)}
    parts, start, end = [], 0, 0
    for i, letter in enumerate(text):
        end = max(end, last[letter])
        if i == end:
            parts.append(end - start + 1)
            start = i + 1
    return parts`),
p(3,B,'Letter Combinations of a Phone Number','Medium','List every text that a row of phone keys could mean.',[['digits','a string with digits from 2 to 9']],'A list of strings in alphabetical order.',['2 is abc, 3 is def, 4 is ghi, 5 is jkl, 6 is mno, 7 is pqrs, 8 is tuv, and 9 is wxyz.','No digits give an empty list.'],'Each letter of 2 goes with each letter of 3.',
 [['Two keys',['23'],['ad','ae','af','bd','be','bf','cd','ce','cf']],['No keys',[''],[]],['A key with four letters',['7'],['p','q','r','s']]],
 'Choose a letter for the first key. What is left to do is the same problem, one key shorter.','Backtracking: add each letter of the current key, and go on with the next one. At the end, save the text.','O(n × 4ⁿ) time.',
`def solve(digits):
    keys = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
    result = []

    def explore(i, text):
        if i == len(digits):
            result.append(text)
            return
        for letter in keys[digits[i]]:
            explore(i + 1, text + letter)

    if digits:
        explore(0, '')
    return result`),
p(3,'Trees','Binary Tree Right Side View','Medium','List what you see when you look at a tree from the right.',[['root','the tree, or `None`']],'A list with one value for each level, from top to bottom.',[tree,'On each level you see only the value farthest to the right. It can be in the left half.',treeNode],'You see 1, then 3 and then 4. The 2 and the 5 are hidden behind them.',
 [['Three levels',[T(1,T(2,null,T(5)),T(3,null,T(4)))],[1,3,4]],['The left side is deeper',[T(1,T(2,T(4)),T(3))],[1,3,4]],['An empty tree',[null],[]],['Only left',[T(1,T(2))],[1,2]]],
 'Always going right isn’t enough. What do you need to know about each level?','Go level by level, and take the last value of each one.','O(n) time and space.',
`def solve(root):
    seen, now = [], [root] if root else []
    while now:
        seen.append(now[-1][0])
        now = [child for tree in now for child in tree[1:] if child]
    return seen`),
p(3,'Sliding window','Find All Anagrams in a String','Medium','Find every place where a word’s letters appear together, in any order.',[['text','a string in small letters'],['word','a string in small letters']],'A list of the positions where such a stretch starts, smallest first.',['The stretch must use exactly the letters of `word`.'],'“cba” starts at 0, and “bac” starts at 6.',
 [['Two places',['cbaebabacd','abc'],[0,6]],['They overlap',['abab','ab'],[0,1,2]],['None',['xyz','ab'],[]],['The word is longer',['a','aa'],[]]],
 'All these stretches have the same length. What changes when you move one step on?','A sliding window with letter counts. Add the new letter, remove the old one, and compare.','O(n) time.',
`from collections import Counter

def solve(text, word):
    size, want = len(word), Counter(word)
    have, result = Counter(text[:size - 1]), []
    for i in range(size - 1, len(text)):
        have[text[i]] += 1
        if have == want:
            result.append(i - size + 1)
        have[text[i - size + 1]] -= 1
    return result`),
p(3,'Stacks','Asteroid Collision','Medium','Find out which asteroids are left after they crash.',[['values','a list. The size is the number, plus moves right, and minus moves left']],'A list of the asteroids that are left, in order.',['All move at the same speed.','When two meet, the smaller one breaks. If they are equal, both do.','Two that move the same way never meet.'],'10 and -5 meet, and the 10 is larger.',
 [['One breaks',[[5,10,-5]],[5,10]],['Both break',[[8,-8]],[]],['One breaks several',[[10,2,-5]],[10]],['They move apart',[[-2,1]],[-2,1]],['The last one wins',[[1,2,-9]],[-9]]],
 'A new one that moves left meets the closest one that moves right first. Which structure gives you that one?','Keep the survivors on a stack. While the new one moves left and the top moves right, compare them.','O(n) time and space.',
`def solve(values):
    stack = []
    for new in values:
        alive = True
        while alive and new < 0 and stack and stack[-1] > 0:
            top = stack[-1]
            alive = top < -new
            if top <= -new:
                stack.pop()
        if alive:
            stack.append(new)
    return stack`),
p(3,'Heaps','Top K Frequent Words','Medium','Find the k most common words.',[['words','a list of words in small letters'],['k','how many you want']],'A list of k words, the most common first.',['When words are equally common, the one that comes first in the alphabet goes first.'],'“tea” and “cup” are there twice. “cup” comes first in the alphabet.',
 [['A tie',[['tea','cup','tea','mug','cup'],2],['cup','tea']],['Different counts',[['b','a','b'],2],['b','a']],['Only one',[['x'],1],['x']]],
 'Count first. How can one comparison sort by count downwards, and by the alphabet upwards?','Compare pairs of the negative count and the word. A heap gives you the k smallest without sorting everything.','O(n + d log k) time, for d different words.',
`import heapq
from collections import Counter

def solve(words, k):
    counts = Counter(words)
    return heapq.nsmallest(k, counts, key=lambda word: (-counts[word], word))`),
p(3,GR,'Number of Provinces','Medium','Count the groups of connected cities.',[['links','a square table. `links[a][b]` is 1 when cities a and b have a direct road']],'The number of groups.',['Cities are in the same group if you can get from one to the other, also through other cities.','A city always has a 1 for itself.'],'0 and 1 are connected, and 2 is alone.',
 [['Two groups',[[[1,1,0],[1,1,0],[0,0,1]]],2],['All alone',[[[1,0],[0,1]]],2],['Connected through another',[[[1,1,0],[1,1,1],[0,1,1]]],1],['One city',[[[1]]],1]],
 'This table isn’t a map: rows and columns are both cities. From one city, which others can you reach?','A graph search from each city you haven’t visited yet. Each new search is a new group.','O(n²) time for n cities.',
`def solve(links):
    seen, groups = set(), 0
    for city in range(len(links)):
        if city in seen:
            continue
        groups += 1
        stack = [city]
        while stack:
            at = stack.pop()
            if at not in seen:
                seen.add(at)
                stack.extend(b for b, road in enumerate(links[at]) if road)
    return groups`),
// ---- Hard
p(4,'Two pointers','Trapping Rain Water','Hard','Find how much rain stays between walls.',[['heights','a list of wall heights, each one step wide']],'The total amount of water.',['Water above a wall rises to the lower of the highest walls on its two sides.'],'One unit stays above the 0 at position 2, four in the wide dip, and one near the end.',
 [['Several dips',[[0,1,0,2,1,0,1,3,2,1,2,1]],6],['One deep dip',[[4,2,0,3,2,5]],9],['A slope holds nothing',[[1,2,3]],0],['No walls',[[]],0]],
 'What decides the water above one wall? You need the highest wall on each side. Do you need to know both exactly?','Two pointers from both ends, with the highest wall seen on each side. The side with the lower one is certain, so work out its water and move it.','O(n) time and O(1) space.',
`def solve(heights):
    left, right = 0, len(heights) - 1
    high_left = high_right = water = 0
    while left <= right:
        if high_left <= high_right:
            high_left = max(high_left, heights[left])
            water += high_left - heights[left]
            left += 1
        else:
            high_right = max(high_right, heights[right])
            water += high_right - heights[right]
            right -= 1
    return water`),
p(4,'Sliding window','Minimum Window Substring','Hard','Find the shortest piece of a text that contains all letters you need.',[['text','a string'],['need','a string with the letters you need']],'The piece as a string. If there is none, return an empty string.',['If a letter is in `need` twice, the piece needs it twice.','Other letters may be in between.','There is never more than one shortest piece.'],'“BANC” has an A, a B and a C.',
 [['At the end',['ADOBECODEBANC','ABC'],'BANC'],['The whole text',['a','a'],'a'],['Not enough letters',['a','aa'],''],['A letter twice',['abcaa','aa'],'aa']],
 'Grow the window until it has everything. Then shrink it from the left while it still does.','Count how many letters are still missing. When it reaches 0, move the left end up as far as possible and compare the length.','O(text + need) time.',
`from collections import Counter

def solve(text, need):
    want, missing = Counter(need), len(need)
    left, best = 0, ''
    for right, letter in enumerate(text):
        if want[letter] > 0:
            missing -= 1
        want[letter] -= 1
        while missing == 0:
            if not best or right - left + 1 < len(best):
                best = text[left:right + 1]
            want[text[left]] += 1
            if want[text[left]] > 0:
                missing += 1
            left += 1
    return best`),
p(4,'Heaps','Merge k Sorted Lists','Hard','Join many sorted linked lists into one.',[['lists','a list of sorted linked lists. Some can be `None`']],'The first node of the joined list.',[node,listNode],'All eight values, smallest first.',
 [['Three lists',[[L(1,4,5),L(1,3,4),L(2,6)]],L(1,1,2,3,4,4,5,6)],['No lists',[[]],null],['An empty one',[[null,L(1)]],L(1)],['One list',[[L(2,3)]],L(2,3)]],
 'You always need the smallest of the k first nodes. Looking at all of them each time is slow.','Keep the first node of each list in a heap. Take the smallest, attach it, and put its next node in. Add the list’s number, so that ties never compare nodes.','O(n log k) time for n nodes in k lists.',
`import heapq

def solve(lists):
    heap = [(head[0], i, head) for i, head in enumerate(lists) if head]
    heapq.heapify(heap)
    dummy = [0, None]
    last = dummy
    while heap:
        _, i, node = heapq.heappop(heap)
        last[1] = node
        last = node
        if node[1]:
            heapq.heappush(heap, (node[1][0], i, node[1]))
    return dummy[1]`),
p(4,'Stacks','Largest Rectangle in Histogram','Hard','Find the largest rectangle that fits inside a bar chart.',[['heights','a list of bar heights, each one wide']],'The area of the rectangle.',['It must stand on the bottom, and fit completely inside the bars.'],'It covers the 5 and the 6, five high and two wide.',
 [['Six bars',[[2,1,5,6,2,3]],10],['Two bars',[[2,4]],4],['All the same',[[3,3,3]],9],['Low but wide',[[1,1,1,1,2]],5],['No bars',[[]],0]],
 'For each bar, how far can a rectangle of its height reach? It ends at the first lower bar on each side.','Keep bars on a stack while they get higher. When a lower bar comes, take off the higher ones: their right end is here, and their left end is the bar below them on the stack.','O(n) time and space. Each bar goes on and off once.',
`def solve(heights):
    stack, best = [], 0
    for i, height in enumerate(heights + [0]):
        while stack and heights[stack[-1]] >= height:
            top = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, top * (i - left - 1))
        stack.append(i)
    return best`),
p(4,'Trees','Binary Tree Maximum Path Sum','Hard','Find the path through a tree with the largest sum.',[['root','a tree with at least one value']],'The largest sum.',[tree,'A path goes from value to value along the connections, and uses each one at most once.','It can start and end anywhere, and doesn’t have to go through the top. Values can be negative.',treeNode],'15 + 20 + 7 is 42. Going up to -10 would cost more than it brings.',
 [['Not through the top',[T(-10,T(9),T(20,T(15),T(7)))],42],['Through the top',[T(1,T(2),T(3))],6],['Only a negative value',[T(-3)],-3],['Leave out a bad branch',[T(2,T(-1),T(4))],6]],
 'Two questions are mixed here: the best path that turns at a value, and the best one that goes on up from it.','For each value, a recursive function returns the best path that goes straight down. On the way, it also checks the path that uses both sides. Branches below 0 count as 0.','O(n) time and O(height) space.',
`def solve(root):
    best = float('-inf')

    def down(tree):
        nonlocal best
        if tree is None:
            return 0
        left, right = max(0, down(tree[1])), max(0, down(tree[2]))
        best = max(best, tree[0] + left + right)
        return tree[0] + max(left, right)

    down(root)
    return best`),
p(4,S,'Word Ladder','Hard','Turn one word into another by changing one letter at a time.',[['start','the first word'],['end','the last word, just as long'],['words','a list of allowed words']],'How many words the shortest chain has, with the first and the last. If there is none, return `0`.',['Every word after the first must be in `words`, also the last one.'],'hit, hot, dot, dog, cog.',
 [['Five words',['hit','cog',['hot','dot','dog','lot','log','cog']],5],['The end isn’t allowed',['hit','cog',['hot','dot','dog']],0],['One change',['a','c',['a','b','c']],2],['No way there',['aa','bb',['bb']],0]],
 'Think of the words as places, with a road between two that differ in one letter. What finds the fewest steps?','A breadth-first search. For each word, try all 26 letters at each place, and keep those that are allowed and not used yet.','O(words × length² × 26) time.',
`def solve(start, end, words):
    left, now, count = set(words) - {start}, [start], 1
    while now:
        if end in now:
            return count
        after = []
        for word in now:
            for i in range(len(word)):
                for letter in 'abcdefghijklmnopqrstuvwxyz':
                    new = word[:i] + letter + word[i + 1:]
                    if new in left:
                        left.remove(new)
                        after.append(new)
        now = after
        count += 1
    return 0`),
p(4,R,'Word Search II','Hard','Find all words from a list in a grid of letters.',[['board','a list of rows. Each row is a list of letters'],['words','a list of different words']],'The words you found, in alphabetical order.',['Each letter must be next to the one before it. '+grid,'You can’t use a square twice in the same word.','LeetCode accepts any order.'],'“eat” and “oath” are in the grid.',
 [['Two of four',[[['o','a','a','n'],['e','t','a','e'],['i','h','k','r'],['i','f','l','v']],['oath','pea','eat','rain']],['eat','oath']],['A square can’t be used twice',[[['a','b']],['aba']],[]],['One word inside another',[[['a','b','c']],['ab','abc','cb']],['ab','abc','cb']]],
 'Searching for each word alone repeats a lot of work. What do words with the same beginning share?','Put all words in a trie. Walk through the grid and the trie together, and stop as soon as no word goes on that way.','O(squares × 3ᴸ) time in the worst case, for all words together.',
`def solve(board, words):
    trie = {}
    for word in words:
        node = trie
        for letter in word:
            node = node.setdefault(letter, {})
        node['end'] = word
    rows, cols, found = len(board), len(board[0]), set()

    def walk(r, c, node):
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] not in node:
            return
        letter = board[r][c]
        node = node[letter]
        if 'end' in node:
            found.add(node['end'])
        board[r][c] = '#'
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            walk(y, x, node)
        board[r][c] = letter

    for r in range(rows):
        for c in range(cols):
            walk(r, c, trie)
    return sorted(found)`)
];
