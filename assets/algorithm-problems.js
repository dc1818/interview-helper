// LeetCode-style Python problems, described and tested in our own words. The tests are ours, not LeetCode's hidden ones.
// gives: what each input is. rules: what to watch for. why: how the first test gets its answer.
// tests: [name, inputs, expected]. idea, cost and answer appear after two tries. A test runs every answer.
const tree='A tree is `None` when it is empty. Otherwise it is a list: `[value, left, right]`, where left and right are trees.';
const list=[
['Hash maps',[
{title:'Two Sum',level:'Easy',goal:'Find two numbers in a list that add up to a target.',
 gives:[['values','a list of whole numbers'],['target','the total you want']],returns:'A list with the positions of the two numbers, such as `[0, 3]`. If no pair works, return `[]`.',
 rules:['Positions start at 0.','Don’t use the same position twice.','If more than one pair works, any of them is accepted.'],
 why:'values[0] is 4 and values[1] is 7. Together they make 11.',
 tests:[['A pair near the start',[[4,7,2,9],11],[0,1]],['Two equal numbers',[[3,3],6],[0,1]],['A single number has no pair',[[1],9],[]],['One number can’t be used twice',[[5,1,2],10],[]],['Negative numbers',[[-3,8,4,3],0],[0,3]]],
 hint:'Go through the list once. For each number, ask: have I already seen the one that completes it? A dictionary can answer that quickly.',
 idea:'Remember each number and its position in a dictionary. The partner you need is target minus the current number.',cost:'O(n) time and O(n) space. Checking every pair would take O(n²) time.',
 answer:`def solve(values, target):
    seen = {}
    for i, value in enumerate(values):
        if target - value in seen:
            return [seen[target - value], i]
        seen[value] = i
    return []`},
{title:'Contains Duplicate',level:'Easy',goal:'Say whether any number appears more than once.',
 gives:[['values','a list of whole numbers']],returns:'`True` if at least one number appears twice or more. Otherwise, `False`.',rules:['An empty list has no duplicates.'],
 why:'1 is there twice.',tests:[['One number repeats',[[1,2,1]],true],['All different',[[1,2,3]],false],['An empty list',[[]],false],['The repeats are far apart',[[7,1,2,3,4,7]],true]],
 hint:'A set keeps only one of each value. How does its size compare with the list?',idea:'Put the numbers in a set. If the set is smaller than the list, something repeated.',cost:'O(n) time and O(n) space.',
 answer:`def solve(values):
    return len(set(values)) != len(values)`},
{title:'Valid Anagram',level:'Easy',goal:'Say whether two words use exactly the same letters.',
 gives:[['first','a string'],['second','a string']],returns:'`True` if both have the same characters, each the same number of times. Otherwise, `False`.',rules:['The order doesn’t matter, but how many times each letter appears does.','Capitals and spaces count as different characters.'],
 why:'Both words have one each of s, i, l, e, n and t.',tests:[['The same letters in another order',['silent','listen'],true],['Same letters, different amounts',['aab','abb'],false],['Two empty strings',['',''],true],['Different lengths',['ab','abb'],false]],
 hint:'Count how often each character appears in both strings, then compare the counts.',idea:'Counter makes a dictionary of character counts. Two anagrams have equal counts.',cost:'O(n) time. The space depends on how many different characters there are.',
 answer:`from collections import Counter

def solve(first, second):
    return Counter(first) == Counter(second)`}]],
['Two pointers',[
{title:'Valid Palindrome',level:'Easy',goal:'Say whether a sentence reads the same forwards and backwards.',
 gives:[['text','a string']],returns:'`True` if it is a palindrome. Otherwise, `False`.',rules:['Only letters and digits count. Skip spaces and punctuation.','Capitals and small letters are the same.','If nothing is left to compare, return `True`.'],
 why:'Without spaces, punctuation and capitals it is “amanaplanacanalpanama”, which is the same backwards.',tests:[['A sentence with punctuation',['A man, a plan, a canal: Panama'],true],['An ordinary word',['hello'],false],['Only punctuation',['!!'],true],['Digits count too',['0P'],false]],
 hint:'Put one pointer at each end. Move them inwards, skipping anything that isn’t a letter or digit. isalnum() helps.',idea:'Compare the characters at both ends and move inwards. One mismatch is enough to stop.',cost:'O(n) time and O(1) space.',
 answer:`def solve(text):
    left, right = 0, len(text) - 1
    while left < right:
        if not text[left].isalnum():
            left += 1
        elif not text[right].isalnum():
            right -= 1
        elif text[left].lower() != text[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True`},
{title:'Two Sum II - Input Array Is Sorted',level:'Medium',goal:'Find two numbers that add up to a target, in a list that is already sorted.',
 gives:[['values','a list of whole numbers, smallest first'],['target','the total you want']],returns:'A list with the two positions, such as `[1, 3]`. If no pair works, return `[]`.',rules:['Here, positions start at 1, not 0.','Don’t use the same position twice.','If more than one pair works, any of them is accepted.'],
 why:'The 1st number is 1 and the 3rd is 6. Together they make 7.',tests:[['A pair with a gap',[[1,3,6,8],7],[1,3]],['A negative number',[[-2,3,5],1],[1,2]],['A single number has no pair',[[1],3],[]],['No pair is right',[[1,2,4],100],[]]],
 hint:'Start with the smallest and the largest. If the sum is too big, which one should you change?',idea:'The list is sorted, so a sum that is too small means the left pointer must move right. Too big means the right one must move left.',cost:'O(n) time and O(1) space.',
 answer:`def solve(values, target):
    left, right = 0, len(values) - 1
    while left < right:
        total = values[left] + values[right]
        if total == target:
            return [left + 1, right + 1]
        if total < target:
            left += 1
        else:
            right -= 1
    return []`},
{title:'Move Zeroes',level:'Easy',goal:'Move every zero to the end of a list.',
 gives:[['values','a list of whole numbers']],returns:'A list with the same numbers, and all the zeroes at the end.',rules:['The other numbers stay in the same order.','On LeetCode you change the list itself instead of returning one.'],
 why:'1 and 3 keep their order, and the two zeroes go last.',tests:[['Zeroes at the start and in the middle',[[0,1,0,3]],[1,3,0,0]],['An empty list',[[]],[]],['Only zeroes',[[0,0]],[0,0]],['No zeroes',[[4,2,9]],[4,2,9]],['Negative numbers',[[0,-1,2]],[-1,2,0]]],
 hint:'Keep a second position that says where the next number that isn’t zero should go.',idea:'Read through the list once. Each time you find a number that isn’t zero, swap it into the next free place.',cost:'O(n) time and O(1) extra space.',
 answer:`def solve(values):
    write = 0
    for read in range(len(values)):
        if values[read] != 0:
            values[write], values[read] = values[read], values[write]
            write += 1
    return values`}]],
['Binary search',[
{title:'Binary Search',level:'Easy',goal:'Find a number in a sorted list, without looking at every one.',
 gives:[['values','a list of different whole numbers, smallest first'],['target','the number to find']],returns:'Its position, starting at 0. If it isn’t there, return `-1`.',rules:['Halve the part you are searching each time. That is O(log n).'],
 why:'5 is at position 2.',tests:[['In the middle',[[1,3,5,8],5],2],['Not in the list',[[2,4],3],-1],['An empty list',[[],1],-1],['The first number',[[1,3,5,8],1],0],['The last number',[[1,3,5,8],8],3]],
 hint:'Keep a low and a high position. Look at the middle, then throw away the half that can’t contain the target.',idea:'Compare with the middle. If it is too small, the target can only be to the right, and the other way around.',cost:'O(log n) time and O(1) space.',
 answer:`def solve(values, target):
    low, high = 0, len(values) - 1
    while low <= high:
        middle = (low + high) // 2
        if values[middle] == target:
            return middle
        if values[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return -1`},
{title:'Search Insert Position',level:'Easy',goal:'Find where a number belongs in a sorted list.',
 gives:[['values','a list of different whole numbers, smallest first'],['target','the number to place']],returns:'The target’s position, starting at 0. If it isn’t there, return the position where you would insert it.',rules:['The list must stay sorted after the insert.','Use binary search, not a loop over everything.'],
 why:'3 is already there, at position 1.',tests:[['Already in the list',[[1,3,5],3],1],['Belongs at the end',[[1,3,5],9],3],['An empty list',[[],2],0],['Belongs at the start',[[1,3,5],0],0],['Belongs in the middle',[[1,3,5],4],2]],
 hint:'Find the first number that is not smaller than the target.',idea:'Narrow the range until low and high meet. They meet at the first number that is at least the target.',cost:'O(log n) time and O(1) space.',
 answer:`def solve(values, target):
    low, high = 0, len(values)
    while low < high:
        middle = (low + high) // 2
        if values[middle] < target:
            low = middle + 1
        else:
            high = middle
    return low`},
{title:'Search in Rotated Sorted Array',level:'Medium',goal:'Find a number in a sorted list whose start was moved to the end.',
 gives:[['values','a sorted list of different numbers that was rotated, such as [5, 7, 9, 1, 3]'],['target','the number to find']],returns:'Its position, starting at 0. If it isn’t there, return `-1`.',rules:['The list may also not be rotated at all.','Aim for O(log n), like normal binary search.'],
 why:'1 is at position 3.',tests:[['In the part that was moved',[[5,7,9,1,3],1],3],['Not in the list',[[3,1],2],-1],['One number',[[8],8],0],['In the first part',[[5,7,9,1,3],7],1],['Not rotated',[[1,2,3,4],4],3]],
 hint:'Look at the middle. At least one side of it is in normal order. Is the target in that side?',idea:'One half is always sorted, and you can tell at once whether the target is inside it. If not, search the other half.',cost:'O(log n) time and O(1) space.',
 answer:`def solve(values, target):
    low, high = 0, len(values) - 1
    while low <= high:
        middle = (low + high) // 2
        if values[middle] == target:
            return middle
        if values[low] <= values[middle]:
            if values[low] <= target < values[middle]:
                high = middle - 1
            else:
                low = middle + 1
        elif values[middle] < target <= values[high]:
            low = middle + 1
        else:
            high = middle - 1
    return -1`}]],
['Trees',[
{title:'Maximum Depth of Binary Tree',level:'Easy',goal:'Count how many levels a tree has.',
 gives:[['tree','the tree']],returns:'The number of levels. An empty tree has 0.',rules:[tree,'A value with nothing under it has a depth of 1.','LeetCode uses a TreeNode with .val, .left and .right instead of lists.'],
 why:'1 is the first level. 2 and 3 are the second.',tests:[['Two levels',[[1,[2,null,null],[3,null,null]]],2],['An empty tree',[null],0],['One value',[[9,null,null]],1],['One long side',[[1,[2,[3,null,null],null],null]],3]],
 hint:'The depth is 1 more than the deeper of the two sides. What is the depth of an empty tree?',idea:'Let the function call itself on both sides. An empty tree stops it.',cost:'O(n) time, because every value is visited. The space is the height of the tree.',
 answer:`def solve(tree):
    if tree is None:
        return 0
    value, left, right = tree
    return 1 + max(solve(left), solve(right))`},
{title:'Invert Binary Tree',level:'Easy',goal:'Turn a tree into its mirror image.',
 gives:[['tree','the tree']],returns:'The tree with left and right swapped at every level.',rules:[tree,'LeetCode uses a TreeNode with .val, .left and .right instead of lists.'],
 why:'2 and 3 change sides.',tests:[['Two levels',[[1,[2,null,null],[3,null,null]]],[1,[3,null,null],[2,null,null]]],['An empty tree',[null],null],['The lower levels swap too',[[1,[2,[4,null,null],null],null]],[1,null,[2,null,[4,null,null]]]]],
 hint:'Invert both sides first, then put them back the other way around.',idea:'Each side is a smaller tree, so the same function can invert it.',cost:'O(n) time. The space is the height of the tree.',
 answer:`def solve(tree):
    if tree is None:
        return None
    value, left, right = tree
    return [value, solve(right), solve(left)]`},
{title:'Same Tree',level:'Easy',goal:'Say whether two trees are exactly the same.',
 gives:[['first','a tree'],['second','a tree']],returns:'`True` if both have the same values in the same places. Otherwise, `False`.',rules:[tree,'Python can compare lists with ==, but practice comparing them step by step. LeetCode’s trees can’t be compared that way.'],
 why:'Both have a 1 with nothing under it.',tests:[['The same tree',[[1,null,null],[1,null,null]],true],['The same values in other places',[[1,[2,null,null],null],[1,null,[2,null,null]]],false],['Two empty trees',[null,null],true],['One value is different',[[1,[2,null,null],null],[1,[3,null,null],null]],false],['Only one is empty',[null,[1,null,null]],false]],
 hint:'First handle the cases where one or both are empty. Then compare the values, then both sides.',idea:'Two trees match when their values match, their left sides match and their right sides match.',cost:'O(n) time. The space is the height of the tree.',
 answer:`def solve(first, second):
    if first is None or second is None:
        return first is second
    return (first[0] == second[0]
            and solve(first[1], second[1])
            and solve(first[2], second[2]))`}]],
['Heaps',[
{title:'Kth Largest Element in an Array',level:'Medium',goal:'Find the 1st, 2nd or 5th largest number: whichever you are asked for.',
 gives:[['values','a list of whole numbers, in any order'],['k','which one: 1 is the largest, 2 the second largest']],returns:'That number.',rules:['Equal numbers count separately. In [4, 4, 2], the 2nd largest is 4.','k is never larger than the list.'],
 why:'The largest is 6, and the second largest is 5.',tests:[['The second largest',[[3,2,1,5,6,4],2],5],['Equal numbers count separately',[[4,4,2],2],4],['The largest',[[7,1],1],7],['The smallest',[[3,1,2],3],1]],
 hint:'Sorting works. For practice, keep only the k largest so far in a heap, with Python’s heapq.',idea:'Keep a heap of k numbers and drop the smallest when it grows too big. Its smallest number is then the answer.',cost:'O(n log k) time and O(k) space. Sorting would be O(n log n).',
 answer:`import heapq

def solve(values, k):
    heap = []
    for value in values:
        heapq.heappush(heap, value)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`},
{title:'Last Stone Weight',level:'Easy',goal:'Smash the two heaviest stones together until at most one is left.',
 gives:[['weights','a list of stone weights']],returns:'The weight of the last stone, or `0` if none is left.',rules:['Each time, take the two heaviest stones.','If they weigh the same, both are gone.','If not, a stone that weighs the difference goes back.'],
 why:'8 and 7 leave 1. Then 4 and 2 leave 2, 2 and 1 leave 1, and 1 and 1 leave nothing. One stone of 1 is left.',tests:[['Several rounds',[[2,7,4,1,8,1]],1],['Two equal stones',[[2,2]],0],['No stones',[[]],0],['One stone',[[5]],5]],
 hint:'You keep needing the largest. heapq always gives the smallest, so store the weights as negative numbers.',idea:'A heap gives you the two heaviest quickly each round. Negative weights turn Python’s smallest-first heap into a largest-first one.',cost:'O(n log n) time and O(n) space.',
 answer:`import heapq

def solve(weights):
    heap = [-weight for weight in weights]
    heapq.heapify(heap)
    while len(heap) > 1:
        first = -heapq.heappop(heap)
        second = -heapq.heappop(heap)
        if first != second:
            heapq.heappush(heap, -(first - second))
    return -heap[0] if heap else 0`},
{title:'Top K Frequent Elements',level:'Medium',goal:'Find the numbers that appear most often.',
 gives:[['values','a list of whole numbers'],['k','how many to return']],returns:'A list with the k most frequent numbers, in any order.',rules:['There is always one clear answer, without ties.'],
 why:'1 appears three times and 2 appears twice.',tests:[['The two most frequent',[[1,1,1,2,2,3],2],[1,2]],['One number',[[5],1],[5]],['The most frequent isn’t first',[[4,6,6],1],[6]],['All of them',[[1,2,2],2],[2,1]]],
 hint:'First count each number. Then pick the k largest counts.',idea:'Counter does the counting, and heapq.nlargest picks the numbers with the highest counts.',cost:'O(n log k) time and O(n) space.',
 answer:`import heapq
from collections import Counter

def solve(values, k):
    counts = Counter(values)
    return heapq.nlargest(k, counts, key=counts.get)`}]],
['Graphs and grids',[
{title:'Number of Islands',level:'Medium',goal:'Count the islands on a map.',
 gives:[['grid','a list of rows. 1 is land and 0 is water']],returns:'The number of islands.',rules:['Land belongs to the same island when it touches above, below, left or right.','Diagonals don’t count.','LeetCode uses the strings "1" and "0" instead of numbers.'],
 why:'The two 1s on top are one island. The 1 in the corner is another.',tests:[['Two islands',[[[1,1,0],[0,0,1]]],2],['An empty map',[[]],0],['One piece of land',[[[1]]],1],['Diagonals don’t connect',[[[1,0],[0,1]]],2],['Only water',[[[0,0]]],0],['An island that bends',[[[1,1,1],[1,0,1],[1,1,1]]],1]],
 hint:'When you find land you haven’t seen, count one island. Then visit all the land it is connected to, so you don’t count it again.',idea:'Go over every square. Each unseen piece of land starts a new island, and a stack visits the rest of it.',cost:'O(rows × columns) time and space.',
 answer:`def solve(grid):
    seen = set()
    islands = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == 0 or (r, c) in seen:
                continue
            islands += 1
            seen.add((r, c))
            stack = [(r, c)]
            while stack:
                y, x = stack.pop()
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if (0 <= ny < len(grid) and 0 <= nx < len(grid[0])
                            and grid[ny][nx] == 1 and (ny, nx) not in seen):
                        seen.add((ny, nx))
                        stack.append((ny, nx))
    return islands`},
{title:'Flood Fill',level:'Easy',goal:'Recolor an area, like the paint bucket in a drawing program.',
 gives:[['grid','a list of rows of colors, as numbers'],['row','the row to start in, from 0'],['col','the column to start in, from 0'],['color','the new color']],returns:'The grid after the fill.',rules:['Fill the starting square, and every connected square that has the same color as it.','Connected means above, below, left or right.','If the new color is the same as the old one, nothing changes.'],
 why:'The three connected 1s become 2. The 0 stays.',tests:[['A corner stays as it was',[[[1,1],[1,0]],0,0,2],[[2,2],[2,0]]],['The same color again',[[[1]],0,0,1],[[1]]],['Diagonals don’t connect',[[[1,0],[0,1]],0,0,5],[[5,0],[0,1]]],['Starting in the middle',[[[0,3,0],[3,3,3]],1,1,7],[[0,7,0],[7,7,7]]]],
 hint:'Remember the old color first. What would happen if the old and new colors were the same?',idea:'Start from one square and spread to its neighbors that still have the old color.',cost:'O(rows × columns) time and space.',
 answer:`def solve(grid, row, col, color):
    old = grid[row][col]
    if old == color:
        return grid
    stack = [(row, col)]
    while stack:
        r, c = stack.pop()
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == old:
            grid[r][c] = color
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
    return grid`},
{title:'Clone Graph',level:'Medium',goal:'Make a full copy of a graph that shares nothing with the original.',
 gives:[['graph','a dictionary. Each key is a node, and its value is the list of its neighbors']],returns:'A new dictionary with the same nodes and neighbors.',rules:['Copy the neighbor lists too. Changing the copy must never change the original.','LeetCode uses Node objects with .val and .neighbors, so there you also need to remember which nodes you have copied.'],
 why:'It looks the same, but the dictionary and both lists are new.',tests:[['Two connected nodes',[{a:['b'],b:['a']}],{a:['b'],b:['a']}],['An empty graph',[{}],{}],['A node without neighbors',[{a:[]}],{a:[]}]],
 hint:'graph.copy() makes a new dictionary, but it still holds the original lists.',idea:'Make a new list for every node, instead of reusing the old one.',cost:'O(nodes + connections) time and space.',
 answer:`def solve(graph):
    return {node: list(neighbors) for node, neighbors in graph.items()}`}]],
['Intervals',[
{title:'Merge Intervals',level:'Medium',goal:'Join time ranges that overlap.',
 gives:[['intervals','a list of [start, end] pairs, in any order']],returns:'A list of ranges that don’t overlap, sorted by their start.',rules:['Ranges that only touch are joined too: [1, 3] and [3, 5] become [1, 5].'],
 why:'[1, 3] and [2, 5] overlap, so they become [1, 5]. [8, 9] stays alone.',tests:[['Two of three overlap',[[[1,3],[2,5],[8,9]]],[[1,5],[8,9]]],['An empty list',[[]],[]],['They only touch',[[[1,3],[3,5]]],[[1,5]]],['Not in order',[[[5,6],[1,2]]],[[1,2],[5,6]]],['One inside another',[[[1,9],[2,3]]],[[1,9]]]],
 hint:'Sort by start. Then you only ever need to compare with the last range you kept.',idea:'After sorting, a range either overlaps the last one you kept, so you make that one longer, or it starts a new one.',cost:'O(n log n) time for the sort, and O(n) space.',
 answer:`def solve(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`},
{title:'Insert Interval',level:'Medium',goal:'Add a time range to a calendar, joining any it overlaps.',
 gives:[['intervals','a sorted list of [start, end] pairs that don’t overlap'],['new_interval','the [start, end] pair to add']],returns:'The list with the new range in it, sorted and without overlaps.',rules:['Ranges that only touch are joined too.'],
 why:'[2, 6] overlaps both, so all three become [1, 7].',tests:[['It joins both',[[[1,3],[5,7]],[2,6]],[[1,7]]],['An empty calendar',[[],[2,4]],[[2,4]]],['It fits in a gap',[[[1,2],[8,9]],[4,5]],[[1,2],[4,5],[8,9]]],['It goes at the end',[[[1,2]],[5,6]],[[1,2],[5,6]]],['It only touches',[[[1,2]],[2,3]],[[1,3]]]],
 hint:'There are three groups: ranges that end before the new one, ranges that overlap it, and ranges that start after it.',idea:'Keep what comes before, stretch the new range over everything it overlaps, then keep what comes after.',cost:'O(n) time and O(n) space.',
 answer:`def solve(intervals, new_interval):
    start, end = new_interval
    before, after = [], []
    for interval in intervals:
        if interval[1] < start:
            before.append(interval)
        elif interval[0] > end:
            after.append(interval)
        else:
            start = min(start, interval[0])
            end = max(end, interval[1])
    return before + [[start, end]] + after`},
{title:'Non-overlapping Intervals',level:'Medium',goal:'Remove as few time ranges as possible, so that none overlap.',
 gives:[['intervals','a list of [start, end] pairs, in any order']],returns:'How many you have to remove.',rules:['Return the number, not the ranges.','Here, ranges that only touch are fine: [1, 2] and [2, 3] can both stay.'],
 why:'Remove [2, 4]. Then [1, 3] and [3, 5] only touch.',tests:[['Remove the middle one',[[[1,3],[2,4],[3,5]]],1],['An empty list',[[]],0],['They only touch',[[[1,2],[2,3]]],0],['One long range covers the rest',[[[1,10],[2,3],[4,5]]],1],['Three the same',[[[1,2],[1,2],[1,2]]],2]],
 hint:'Think about which ones to keep. The range that ends first leaves the most room for the others.',idea:'Sort by end and keep every range that starts after the last kept one has ended. All the others must go.',cost:'O(n log n) time for the sort.',
 answer:`def solve(intervals):
    removed = 0
    last_end = float('-inf')
    for start, end in sorted(intervals, key=lambda pair: pair[1]):
        if start >= last_end:
            last_end = end
        else:
            removed += 1
    return removed`}]],
['Stacks',[
{title:'Valid Parentheses',level:'Easy',goal:'Say whether every bracket is closed in the right order.',
 gives:[['text','a string with only the characters ( ) [ ] { }']],returns:'`True` if it is correct. Otherwise, `False`.',rules:['Each bracket is closed by the same kind.','The last one opened is the first one closed.','An empty string is correct.'],
 why:'[] closes inside (), and {} stands on its own.',tests:[['Brackets inside brackets',['([]){}'],true],['Closed in the wrong order',['([)]'],false],['An empty string',[''],true],['One is never closed',['(('],false],['It starts with a closing bracket',[')('],false]],
 hint:'Keep the open brackets in a list. When one closes, it has to match the last one in the list.',idea:'A stack holds the brackets that are still open. Each closing one must match the top, and nothing may be left at the end.',cost:'O(n) time and O(n) space.',
 answer:`def solve(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for character in text:
        if character not in pairs:
            stack.append(character)
        elif not stack or stack.pop() != pairs[character]:
            return False
    return not stack`},
{title:'Min Stack',level:'Medium',goal:'Build a stack that always knows its smallest number.',
 gives:[['operations','a list of commands to carry out in order']],returns:'A list with the result of every `top` and `min`, in order.',rules:['["push", 5] puts 5 on top. ["pop"] removes the top number.','["top"] asks for the top number. ["min"] asks for the smallest number in the stack.','The stack is never empty when you are asked for something.','Don’t search the whole stack for the smallest. Aim for O(1).','On LeetCode you write this as a class with four methods.'],
 why:'After −2 and 0, the smallest is −2 and the top is 0. After the pop, the top is −2.',tests:[['All four commands',[[['push',-2],['push',0],['min'],['top'],['pop'],['top']]],[-2,0,-2]],['One number',[[['push',3],['min']]],[3]],['The smallest is removed',[[['push',5],['push',1],['pop'],['min']]],[5]],['The smallest was there twice',[[['push',1],['push',1],['pop'],['min']]],[1]]],
 hint:'When you push a number, also save what the smallest is at that moment.',idea:'Store pairs: the number, and the smallest so far. When you pop, the older smallest is still there.',cost:'O(1) time for each command, and O(n) space.',
 answer:`def solve(operations):
    stack = []
    results = []
    for operation in operations:
        if operation[0] == 'push':
            value = operation[1]
            smallest = min(value, stack[-1][1]) if stack else value
            stack.append((value, smallest))
        elif operation[0] == 'pop':
            stack.pop()
        elif operation[0] == 'top':
            results.append(stack[-1][0])
        else:
            results.append(stack[-1][1])
    return results`},
{title:'Daily Temperatures',level:'Medium',goal:'For each day, find how long you wait for a warmer one.',
 gives:[['temperatures','a list with one temperature per day']],returns:'A list of the same length. Each number is how many days until a warmer day, or `0` if none comes.',rules:['Warmer means strictly higher. The same temperature doesn’t count.'],
 why:'After 70 it is warmer the next day. After 72 it takes two days, and after 75 it never gets warmer.',tests:[['Ups and downs',[[70,72,71,75]],[1,2,1,0]],['The same temperature',[[80,80]],[0,0]],['Always colder',[[90,80,70]],[0,0,0]],['A long wait',[[60,50,40,65]],[3,2,1,0]]],
 hint:'Keep a list of days that are still waiting for a warmer one. A warm day can answer several of them at once.',idea:'The waiting days form a stack, with the coldest on top. Each new day answers every colder day on top of it.',cost:'O(n) time, because each day goes on and off the stack once. O(n) space.',
 answer:`def solve(temperatures):
    waits = [0] * len(temperatures)
    waiting = []
    for day, temperature in enumerate(temperatures):
        while waiting and temperatures[waiting[-1]] < temperature:
            earlier = waiting.pop()
            waits[earlier] = day - earlier
        waiting.append(day)
    return waits`}]],
['Dynamic programming',[
{title:'Climbing Stairs',level:'Easy',goal:'Count the ways to climb a staircase.',
 gives:[['n','the number of steps']],returns:'How many different ways there are to reach the top.',rules:['Each move is 1 step or 2 steps.','The order matters: 1 then 2 is different from 2 then 1.','There is one way to climb 0 steps: do nothing.'],
 why:'The ways are 1+1+1, 1+2 and 2+1.',tests:[['Three steps',[3],3],['No steps',[0],1],['One step',[1],1],['Five steps',[5],8],['Many steps, so it must be fast',[35],14930352]],
 hint:'Your last move was either 1 step or 2 steps. So where could you have been just before it?',idea:'The ways to reach a step are the ways to reach the two steps below it, added together.',cost:'O(n) time and O(1) space. Plain recursion would repeat the same work about 2ⁿ times.',
 answer:`def solve(n):
    previous, current = 1, 1
    for _ in range(n - 1):
        previous, current = current, previous + current
    return current`},
{title:'House Robber',level:'Medium',goal:'Pick numbers with the largest total, but never two next to each other.',
 gives:[['values','a list with the money in each house, 0 or more']],returns:'The largest total you can get.',rules:['You can’t take from two houses that are next to each other.','Return the total, not the houses.'],
 why:'Take 2, 9 and 1.',tests:[['Every other house',[[2,7,9,3,1]],12],['No houses',[[]],0],['Both ends',[[2,1,2]],4],['Skip two in a row',[[5,1,1,5]],10],['One house',[[4]],4]],
 hint:'At each house there are two choices: skip it, or take it and skip the one before. Which gives more?',idea:'Keep the best total up to the last house and up to the one before. The new best is the larger of skipping and taking.',cost:'O(n) time and O(1) space.',
 answer:`def solve(values):
    before, best = 0, 0
    for value in values:
        before, best = best, max(best, before + value)
    return best`},
{title:'Coin Change',level:'Medium',goal:'Pay an exact amount with as few coins as possible.',
 gives:[['coins','a list of coin values'],['amount','the amount to pay']],returns:'The smallest number of coins. If it can’t be paid exactly, return `-1`.',rules:['You can use each coin as often as you like.','An amount of 0 needs 0 coins.','Always taking the largest coin doesn’t always work.'],
 why:'5 + 5 + 1 is 11.',tests:[['Three coins',[[1,2,5],11],3],['Impossible',[[2],3],-1],['Nothing to pay',[[2],0],0],['The largest coin is a trap',[[1,3,4],6],2]],
 hint:'If you knew the answer for every smaller amount, how would you find this one?',idea:'Work out the best answer for 1, 2, 3 and so on. For each amount, try every coin as the last one.',cost:'O(amount × coins) time and O(amount) space.',
 answer:`def solve(coins, amount):
    best = [0] + [float('inf')] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return best[amount] if best[amount] != float('inf') else -1`}]]];
export const problems=list.flatMap(([group,items])=>items.map(p=>({...p,group,url:'https://leetcode.com/problems/'+p.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'/',
  starter:`def solve(${p.gives.map(g=>g[0]).join(', ')}):\n    # Write your solution here\n    pass\n`,tests:p.tests.map(([name,args,expected])=>({name,args,expected}))})));
/** A value written the way Python writes it. */
export function python(v){
  if(v===null)return'None';if(v===true)return'True';if(v===false)return'False';if(typeof v==='string')return v.includes("'")?JSON.stringify(v):"'"+v+"'";
  if(Array.isArray(v))return'['+v.map(python).join(', ')+']';if(typeof v==='object')return'{'+Object.entries(v).map(([k,x])=>python(k)+': '+python(x)).join(', ')+'}';return String(v);
}
/** Plain advice for a failed Python test. */
export function pythonTip(t,name='solve'){
  const e=t.error||'';let m;if(e===`KeyError: '${name}'`)return`There is no function called ${name}. Keep the line that starts with def ${name}.`;
  if(m=e.match(/^NameError: name '(\w+)' is not defined/))return`There is nothing called ${m[1]}. Is it spelled the same way everywhere, and created before you use it?`;
  if(/^IndexError/.test(e))return'The code asked for a position that isn’t in the list. Check the first and last step of your loop, and the empty list.';
  if(/^RecursionError/.test(e))return'The function kept calling itself. It needs a case where it stops.';if(/^TypeError.*NoneType/.test(e))return'Something here is None. Check for the empty case first.';
  if(!e&&t.actual==='None'&&t.expected!=='None')return'None means nothing came back. Is a return missing?';return'';
}
