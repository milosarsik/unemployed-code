window.articles = [
  {
    slug: "arrays",
    category: "DSA",
    title: "Arrays: the building blocks",
    description: "Learn how indices shape your solution, then put them to work with a fixed-size sliding window.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "What an index gives you",
        paragraphs: [
          "An array keeps values in order and lets you look up a value by its position. In a zero-indexed array of length n, the valid positions run from 0 through n − 1. Track the position when the problem asks where something happened, and track the value when it asks what happened.",
          "For a typical dense dynamic array, reading or replacing an entry by index takes O(1) time. Appending is usually amortized O(1), since occasional resizing copies the backing storage. An insertion near the front can take O(n) time because it shifts later entries.",
        ],
      },
      {
        heading: "Recognize what overlaps",
        paragraphs: [
          "Suppose you want the largest sum of k consecutive values. You could sum each window from scratch, but adjacent windows share k − 1 values. Keep the sum and update it by subtracting the departing value and adding the arriving one.",
          "For [4, −2, 7, 3] with k = 2, the first window sums to 2. The next drops 4 and adds 7, giving 5. The final window drops −2 and adds 3, giving 10.",
        ],
        code: `function maxWindowSum(values, k) {
  if (!Number.isInteger(k) || k < 1 || k > values.length) {
    throw new RangeError("k must be between 1 and the array length");
  }

  let sum = 0;
  for (let i = 0; i < k; i++) {
    sum += values[i];
  }

  let best = sum;
  for (let right = k; right < values.length; right++) {
    sum += values[right] - values[right - k];
    best = Math.max(best, sum);
  }

  return best;
}`,
      },
      {
        heading: "Verify the boundaries",
        paragraphs: [
          "Initializing best from the first window handles inputs whose sums are all negative. With k = 1 the answer is the largest entry, and with k equal to the array length the first window is the only candidate. Both cases work without any special handling after validation.",
          "The first loop touches k values and the second runs n − k times. The total is O(n) time and O(1) extra space.",
        ],
      },
    ],
  },
  {
    slug: "two-sum",
    problemUrl: "https://leetcode.com/problems/two-sum/",
    category: "LeetCode",
    title: "Two Sum",
    description: "Turn a nested search into one pass by remembering the values you’ve already seen.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Start with the pair",
        paragraphs: [
          "Given an array and a target, return the indices of two distinct entries whose values add up to the target. Checking every pair works in O(n²) time. To speed it up, ask what value would complete the pair for the entry you’re currently visiting.",
          "For a current value x, the complement is target − x. A map from each previously seen value to its index tells you whether you’ve already passed that complement.",
        ],
      },
      {
        heading: "Look up before you insert",
        paragraphs: [
          "Check for the complement before storing the current entry. This guarantees that any returned index belongs to an earlier position. For [3, 3] with target 6, the first 3 goes into the map and the second 3 finds it.",
        ],
        code: `function twoSum(values, target) {
  const seen = new Map();

  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    const complement = target - value;
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(value, i);
  }

  return [];
}`,
      },
      {
        heading: "Why one pass is enough",
        paragraphs: [
          "When you reach the later index of a valid pair, the earlier value has already been stored. Even if an equal value replaced an earlier entry in the map, its index is still distinct from the current index and forms a valid pair.",
          "With expected constant-time hash-map operations, the scan takes O(n) expected time and O(n) extra space. The empty result is a fallback for callers that allow inputs without a pair.",
        ],
      },
    ],
  },
  {
    slug: "think-out-loud",
    category: "Interviews",
    title: "How to think out loud",
    description: "Walk an interviewer through the decisions that shape your solution, from constraints to a dry run.",
    minutes: 3,
    videoId: "",
    sections: [
      {
        heading: "Define a successful answer",
        paragraphs: [
          "After reading the prompt, restate what the function receives and returns. Ask about an assumption when its answer would affect the implementation. For Two Sum, it matters whether the output is indices or values, whether equal values can appear, and whether a pair is guaranteed.",
          "Use a small example to make your understanding concrete. With [3, 3] and target 6, the answer is [0, 1]. That example gives you an edge case you can revisit when checking your code.",
        ],
      },
      {
        heading: "Explain the decision you’re making",
        paragraphs: [
          "State a working approach and name its bottleneck. If all pairs take too long to check, say what information would let you decide faster. In this case, recording prior values lets you answer one direct question per entry. Have I seen the value that would complete this pair?",
          "Before typing, state what stays true during the loop. For this approach, when I process an index, every value in my map comes from an earlier index. That sentence gives the interviewer a clear reason for the order of the two operations.",
        ],
      },
      {
        heading: "Finish with a dry run",
        paragraphs: [
          "Trace one example that tests your main decision. Walk through both 3s and show the map right before each lookup. Then give the time and space costs, including any assumption about the data structure you chose.",
        ],
        list: [
          "Clarify a constraint that changes your approach.",
          "Describe the tradeoff that led to your solution.",
          "Trace a case that exercises a boundary or invariant.",
        ],
      },
    ],
  },
  {
    slug: "stacks",
    category: "DSA",
    title: "Stacks and unfinished work",
    description: "Use last-in, first-out order to track work that needs to be resolved in reverse.",
    minutes: 3,
    videoId: "",
    sections: [
      {
        heading: "Start with what needs to happen next",
        paragraphs: [
          "A stack gives you access to the most recently added item. Push adds an item, pop removes the newest item, and peek reads it. An array makes a good stack when you use its end for all three operations.",
          "Stacks fit nested or reversible work. When checking brackets, the most recent opening bracket must close first. In an undo history, the most recent action is the first one you reverse.",
        ],
      },
      {
        heading: "Decide what an entry means",
        paragraphs: [
          "An entry should contain the information you’ll need when you pop it. For bracket matching, the expected closing character is enough. If you also want to report the location of an unmatched opening bracket, store its index alongside that character.",
          "When reviewing a stack algorithm, test the empty case, a single item, and several items that pop in succession. If each of n items is pushed and popped at most once and each operation takes amortized O(1) time, those stack operations cost O(n) total.",
        ],
      },
    ],
  },
  {
    slug: "valid-parentheses",
    problemUrl: "https://leetcode.com/problems/valid-parentheses/",
    category: "LeetCode",
    title: "Valid Parentheses",
    description: "Check bracket order with a stack that records exactly which closing character comes next.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Keep the next expected closer on top",
        paragraphs: [
          "Given a string containing only parentheses, square brackets, and braces, determine whether every bracket pair closes in the correct order. Counts alone miss cases such as ([)], where the pairs cross.",
          "When you read an opener, push its matching closer. When you read a closer, compare it with the value you pop. An empty stack yields undefined, so a closing bracket with no opener fails the same comparison as a mismatched closer.",
        ],
        code: `function isValid(text) {
  const closerFor = new Map([
    ["(", ")"],
    ["[", "]"],
    ["{", "}"],
  ]);
  const expected = [];

  for (const char of text) {
    if (closerFor.has(char)) {
      expected.push(closerFor.get(char));
    } else if (expected.pop() !== char) {
      return false;
    }
  }

  return expected.length === 0;
}`,
      },
      {
        heading: "Check the items still waiting",
        paragraphs: [
          "The final check catches inputs like ([], where each closer you saw matched but an opening parenthesis remains. For an empty string, there is nothing to resolve and the function returns true.",
          "Each character is examined once, so the algorithm takes O(n) time. A string made entirely of opening brackets can put n entries on the stack, giving O(n) worst-case extra space.",
        ],
      },
    ],
  },
  {
    slug: "practice-with-intent",
    category: "Interviews",
    title: "Practice one interview skill at a time",
    description: "Use a short review after each problem to choose what to practice in the next session.",
    minutes: 3,
    videoId: "",
    sections: [
      {
        heading: "Give each session one objective",
        paragraphs: [
          "Pick a specific part of the interview to rehearse. If you tend to dive into code, practice giving a baseline solution and its cost before touching the editor. If off-by-one errors are the issue, practice tracing the smallest valid input and the final loop iteration.",
          "A problem you’ve seen before works well for practicing an explanation. A fresh problem is a better test of whether you can recognize the underlying structure on your own.",
        ],
      },
      {
        heading: "Review the decision that cost you time",
        paragraphs: [
          "After solving, write down one moment when you changed course. Describe what you knew at the time, what clue you missed, and what you’d check sooner on a similar problem. Then close the solution and explain your approach from memory in a minute.",
        ],
        list: [
          "What did I spend the most time figuring out?",
          "Which example exposed the flaw in my first approach?",
          "What will I do differently when that clue shows up again?",
        ],
      },
    ],
  },
  {
    slug: "hash-maps",
    category: "DSA",
    title: "Hash maps and frequency counts",
    description: "Choose a key and a value, then use a map to count repeated items in one pass.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Choose the question you need to answer",
        paragraphs: [
          "A map stores a value for each key. Choose the key by asking what you’ll know when you need to look something up. If you know an item and want its count, use the item as the key and store a number. If you want an item’s first position, store its index and only insert it the first time you encounter it.",
          "A hash map uses a hash of the key to organize its entries. Different keys can share a hash, so the data structure also needs a way to resolve collisions. A typical hash map provides expected constant-time lookups and updates under ordinary conditions.",
        ],
      },
      {
        heading: "Build a frequency table",
        paragraphs: [
          "Read each item and increase its count by one. A lookup for a missing key in JavaScript’s Map returns undefined. Use zero as the starting count and keep the map as the result so callers can look up any item directly.",
        ],
        code: `function frequencies(items) {
  const counts = new Map();

  for (const item of items) {
    const count = counts.get(item) ?? 0;
    counts.set(item, count + 1);
  }

  return counts;
}`,
      },
      {
        heading: "Account for distinct keys",
        paragraphs: [
          "For [4, 1, 4, 7, 1, 4], the final counts are 3 for 4, 2 for 1, and 1 for 7. The map stores one entry for each distinct item. With n inputs and d distinct items, the algorithm takes O(n) expected time and O(d) space under conventional hash-map assumptions.",
        ],
      },
    ],
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    problemUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    category: "LeetCode",
    title: "Best Time to Buy and Sell Stock",
    description: "Track the lowest earlier price to find the best single trade in one scan.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Fix the sale day",
        paragraphs: [
          "You can make one trade with the buy day strictly before the sell day. For any particular sell day, the largest profit comes from the cheapest price on an earlier day. If no trade makes money, return zero.",
          "Consider [8, 4, 6, 2, 7]. Selling at 6 gives a profit of 2 using the earlier price of 4. After the price drops to 2, selling at 7 gives a profit of 5. The earlier drop from 8 to 2 cannot produce a profit because the sale must follow the purchase.",
        ],
      },
      {
        heading: "Maintain the cheapest earlier price",
        paragraphs: [
          "Start evaluating sales on the second day. Before each iteration, cheapest holds the smallest price before that day. Compute the profit for today’s sale first, then update cheapest so today’s price is available on later days.",
        ],
        code: `function maxProfit(prices) {
  let cheapest = prices[0];
  let best = 0;

  for (let day = 1; day < prices.length; day++) {
    const price = prices[day];
    best = Math.max(best, price - cheapest);
    cheapest = Math.min(cheapest, price);
  }

  return best;
}`,
      },
      {
        heading: "Check the no-trade cases",
        paragraphs: [
          "A single day gives the loop no possible sale, so it returns zero. With falling or flat prices, every candidate profit is zero or less, and best stays zero. The loop checks the best trade for each possible sell day in O(n) time and O(1) extra space.",
        ],
      },
    ],
  },
  {
    slug: "mock-interview",
    category: "Interviews",
    title: "Run a mock coding interview",
    description: "Rehearse a full interview with one problem, timed checkpoints, and feedback you can act on.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Use one problem for the whole session",
        paragraphs: [
          "Try this prompt with a partner or record yourself. Given an array of integers, return the first value you encounter for the second time while scanning left to right. Clarify the result for an array without duplicates. For [5, 2, 5, 2], the answer is 5.",
          "Spend the first five minutes clarifying the prompt and tracing a small input. Use the next five to describe a baseline and choose an approach. Reserve about fifteen minutes to code and the remaining five to test and explain complexity.",
        ],
      },
      {
        heading: "Review the evidence from your run",
        paragraphs: [
          "Ask your partner to point to a specific moment when your explanation made the solution easier or harder to follow. If you recorded yourself, listen for when you stated the scanning order and what your data structure remembers.",
          "One solution uses a set of values already encountered. Ask whether the set contains the current value before adding it. Trace [8, 9, 9, 8] to check that the program returns 9, and trace a single-item input to see what happens when nothing repeats.",
        ],
        list: [
          "Did I settle what to return for an input with no repeat?",
          "Did I explain why scanning left to right matters?",
          "Did I test a case where the repeated value isn’t the first item?",
        ],
      },
    ],
  },
  {
    slug: "big-o",
    category: "DSA",
    title: "Big-O from the work you do",
    description: "Compare a scan, a pair search, and a shrinking range by counting how their work grows.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Name the input size and count a repeated step",
        paragraphs: [
          "For an array, let n be the number of entries. A loop that visits every entry does n visits, so a constant amount of work at each entry gives O(n) time. Two separate full scans do 2n visits and still grow linearly.",
          "A pair search that tries each index i with every later index j does (n − 1) + (n − 2) + … + 1 comparisons. That sum is n(n − 1) / 2, giving O(n²) worst-case time. With twice as many entries, the search does about four times the work.",
        ],
        code: `function containsRepeatedValue(values) {
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      if (values[i] === values[j]) return true;
    }
  }
  return false;
}`,
      },
      {
        heading: "Separate worst-case time and extra space",
        paragraphs: [
          "The pair search can finish after one comparison when the first two entries match. An array of distinct values makes it check every pair. It keeps only a few variables, so it uses O(1) extra space.",
          "If you keep a set of values already seen, a duplicate becomes one membership check. That version takes O(n) expected time with conventional hash-set operations. An input with all distinct values fills the set, so the worst-case extra space is O(n).",
        ],
      },
      {
        heading: "Practice with loops that change their range",
        paragraphs: [
          "To analyze nested loops, count how many times the body can run across the entire input. A range that halves at each step needs only about log₂(n) steps. For a range of eight entries, the sizes can go from 8 to 4 to 2 to 1 after three reductions.",
        ],
        list: [
          "An outer loop visits n entries and an inner loop always runs three times. Count the body executions and give the time complexity.",
          "Compare the pair search and set approach on an empty input, an input that starts with a repeat, and one with no repeats.",
          "Start with 16 candidates, halve the range until one remains, and compare the step count with a scan of all 16.",
        ],
      },
    ],
  },
  {
    slug: "two-pointers",
    category: "DSA",
    title: "Two pointers on sorted arrays",
    description: "Use sorted order to eliminate impossible pairs and solve a target-sum problem in one pass.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Explain what each move rules out",
        paragraphs: [
          "Find two distinct indices in an ascending array whose values add to the target. Start one pointer at each end. If the sum is too small, even the largest remaining partner cannot make the left value work. Move left forward. If the sum is too large, even the smallest remaining partner cannot make the right value work. Move right back.",
          "In [1, 3, 6, 8, 11] with a target of 14, the first sum is 12. The left value 1 can be discarded. The next sum is 3 + 11, so the answer is indices [1, 4].",
        ],
      },
      {
        heading: "Keep the indices distinct",
        paragraphs: [
          "The loop runs while left is strictly below right. Each failed comparison shrinks the range and keeps any still-possible pair inside it. Once the pointers meet, the remaining range contains fewer than two entries.",
        ],
        code: `function findSortedPair(values, target) {
  let left = 0;
  let right = values.length - 1;

  while (left < right) {
    const sum = values[left] + values[right];
    if (sum === target) return [left, right];

    if (sum < target) left += 1;
    else right -= 1;
  }

  return [];
}`,
      },
      {
        heading: "Practice the assumptions",
        paragraphs: [
          "Each step moves just one pointer, so the scan takes O(n) time and uses O(1) extra space. It relies on the input already being sorted. If the prompt gives unsorted values and asks for their original indices, a hash-map approach preserves those indices directly.",
        ],
        list: [
          "Trace [−4, −1, 1, 4, 5] with target 0 and explain which pair is found first.",
          "Run [3, 3] with target 6, then [3] with the same target. Verify that the first input returns two distinct indices and the second returns an empty result.",
          "Trace [1, 2, 4] with target 8. Explain why each discarded index cannot belong to a solution.",
        ],
      },
    ],
  },
  {
    slug: "queues",
    category: "DSA",
    title: "Queues and first-in, first-out order",
    description: "Serve items in arrival order using a queue that tracks both ends.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Choose the oldest pending item",
        paragraphs: [
          "A queue processes entries in the order they arrived. Enqueue adds at the back, dequeue removes from the front, and peek reads the front. This fits tasks like processing jobs in arrival order or visiting a graph one distance layer at a time.",
          "Enqueue A and B, dequeue once to get A, then enqueue C. The next item out is B, followed by C. A stack would choose the newest pending item in the same sequence.",
        ],
      },
      {
        heading: "Keep a reference to each end",
        paragraphs: [
          "Each node points to the next node. Store the front for removal and the back for insertion. When you remove the last node, clear the back as well so the next enqueue starts a fresh chain.",
        ],
        code: `class Queue {
  front = null;
  back = null;

  enqueue(value) {
    const node = { value, next: null };
    if (this.back) this.back.next = node;
    else this.front = node;
    this.back = node;
  }

  dequeue() {
    if (!this.front) return undefined;

    const node = this.front;
    this.front = node.next;
    if (!this.front) this.back = null;
    return node.value;
  }

  peek() {
    return this.front?.value;
  }
}`,
      },
      {
        heading: "Test the empty and single-item states",
        paragraphs: [
          "The three operations use a fixed number of references, so each takes O(1) time in the usual model. The queue stores one node per pending item, giving O(n) space for n items. On an empty queue, peek and dequeue return undefined. If callers can enqueue undefined, add a separate way for them to check whether the queue is empty.",
        ],
        list: [
          "Enqueue 0 and 1, peek, then dequeue twice. Check that peek leaves 0 in place.",
          "After the second dequeue, inspect both ends. Enqueue 2 and check that both references point to the new node.",
          "Sketch a queue for a tree visit. Begin with the root, then enqueue each visited node’s children in order.",
        ],
      },
    ],
  },
  {
    slug: "binary-search",
    problemUrl: "https://leetcode.com/problems/binary-search/",
    category: "LeetCode",
    title: "Binary Search",
    description: "Use the midpoint to halve the candidate range until you find the target or run out of indices.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Keep an inclusive candidate range",
        paragraphs: [
          "Search an ascending array for a target and return its index, or −1 if it is absent. Start with the full range. If the midpoint’s value is below the target, discard the midpoint and every index before it. If it is above the target, discard the midpoint and every index after it.",
          "In [−3, 1, 4, 8, 13] searching for 8, the first midpoint is index 2 with value 4. The next range is [3, 4]. Its midpoint is index 3, which holds the target.",
        ],
      },
      {
        heading: "Let the endpoints cross",
        paragraphs: [
          "An inclusive range can contain one candidate when low equals high, so use low ≤ high as the loop condition. Once you compare the midpoint, exclude it from the next range. This makes progress even if the range had only one candidate.",
        ],
        code: `function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] === target) return mid;

    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }

  return -1;
}`,
      },
      {
        heading: "Test the last possible index",
        paragraphs: [
          "If the target exists, its index stays between low and high until the search finds it. Every comparison discards at least half of the remaining candidates, rounding up when necessary, so the search uses O(log n) time and O(1) extra space.",
        ],
        list: [
          "Try [2, 9] with targets 2, 9, and 5. Record the candidate range after each comparison.",
          "Try a single-entry array with a hit and a miss. Check what changes if low ≤ high becomes low < high.",
          "LeetCode uses unique values here. For practice with duplicates, sketch how to continue searching for the first matching index after finding a match.",
        ],
      },
    ],
  },
  {
    slug: "min-stack",
    problemUrl: "https://leetcode.com/problems/min-stack/",
    category: "LeetCode",
    title: "Min Stack",
    description: "Store the minimum alongside each stack entry so it stays available after any push or pop.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Preserve the minimum beneath the top",
        paragraphs: [
          "Build a stack with the usual push, pop, and top operations plus a constant-time minimum lookup. Keeping a single minimum works until you pop the entry that holds it. At that point the stack needs the minimum among the entries that remain.",
          "Store the current minimum with every push. For pushes of 5, 2, 2, and 3, the recorded minima are 5, 2, 2, and 2. Pop 3 and one of the 2s. The surviving 2 still has its own minimum of 2. Pop it and the minimum returns to 5.",
        ],
      },
      {
        heading: "Attach the running minimum to each node",
        paragraphs: [
          "Each pushed node records its value, the smallest value at or below it, and a reference to the prior node. Pop restores that prior node together with its recorded minimum. The lower nodes are unchanged by a push.",
        ],
        code: `class MinStack {
  head = null;

  push(value) {
    const previous = this.head;
    this.head = {
      value,
      minimum: Math.min(value, previous?.minimum ?? value),
      previous,
    };
  }

  pop() {
    this.head = this.head.previous;
  }

  top() {
    return this.head.value;
  }

  getMin() {
    return this.head.minimum;
  }
}`,
      },
      {
        heading: "Trace repeated minima and a reset",
        paragraphs: [
          "LeetCode guarantees the stack is non-empty when it calls pop, top, or getMin. The linked-node design uses O(1) time per operation and O(n) total space with n entries. Updating the head on pop allows the runtime to reclaim the removed node when it is no longer referenced.",
        ],
        list: [
          "Push 0, −4, and −4. Pop once and check that getMin still gives −4.",
          "Pop the other −4. Compare top and getMin, then push 3 and compare them again.",
          "Empty the stack and push a fresh value. Trace the first node’s minimum and previous reference.",
        ],
      },
    ],
  },
  {
    slug: "3sum",
    problemUrl: "https://leetcode.com/problems/3sum/",
    category: "LeetCode",
    title: "3Sum",
    description: "Fix one value at a time, then use two pointers to collect distinct zero-sum triplets.",
    minutes: 6,
    videoId: "",
    sections: [
      {
        heading: "Reduce each search to a pair",
        paragraphs: [
          "Return the distinct value triplets that sum to zero, using three different indices in each triplet. Sort the values, fix one index, then look for a pair in the suffix that adds up to the fixed value’s negation.",
          "For [−2, −2, 0, 1, 1, 2], fix the first −2 and look for a pair that sums to 2. The ends give 0 + 2 first. Advancing inward gives 1 + 1. Both are valid, and trying the second −2 as the fixed value would repeat triplets you can already find.",
        ],
      },
      {
        heading: "Skip duplicate values after a match",
        paragraphs: [
          "Only use the first occurrence of each fixed value. After finding a match, move both pointers and skip equal neighbors inside the remaining range. If the sum misses zero, move the left pointer for a negative sum or the right pointer for a positive one, using sorted order to rule out pairs.",
        ],
        code: `function threeSum(nums) {
  const values = [...nums].sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < values.length - 2; i++) {
    if (values[i] > 0) break;
    if (i > 0 && values[i] === values[i - 1]) continue;

    let left = i + 1;
    let right = values.length - 1;

    while (left < right) {
      const sum = values[i] + values[left] + values[right];
      if (sum < 0) {
        left += 1;
      } else if (sum > 0) {
        right -= 1;
      } else {
        result.push([values[i], values[left], values[right]]);
        left += 1;
        right -= 1;
        while (left < right && values[left] === values[left - 1]) left += 1;
        while (left < right && values[right] === values[right + 1]) right -= 1;
      }
    }
  }

  return result;
}`,
      },
      {
        heading: "Check uniqueness without losing valid repeats",
        paragraphs: [
          "A triplet may contain equal values if their indices differ. Skipping duplicate candidates after a match keeps [0, 0, 0] valid while returning it once. A positive fixed value lets the scan stop, because every later value is positive too.",
          "There are O(n) fixed indices with at most O(n) pointer moves each. With O(n log n) sorting, the total time is O(n²). This implementation spends O(n) space on the input copy, plus the result and any workspace used by sort.",
        ],
        list: [
          "Try four zeroes and check that you get a single triplet.",
          "Try [−3, −1, 0, 1, 2, 2]. Confirm that every returned triplet uses values that occur in the input and sums to zero.",
          "Trace an input with all positive values and one with all negative values. Explain why both return an empty result.",
        ],
      },
    ],
  },
  {
    slug: "clarify-the-problem",
    category: "Interviews",
    title: "Clarify the problem before coding",
    description: "Turn ambiguous wording into an input contract and examples you can test.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Clarify words that change the output",
        paragraphs: [
          "Suppose the prompt asks for the first repeated number. In [8, 9, 9, 8], that could mean 8 because its first appearance is earlier, or 9 because its second appearance comes first. Give the interviewer this example and ask which result matches the intended contract.",
          "Ask what to return if no number repeats. For an integer array, a sentinel like −1 is ambiguous when −1 itself can repeat. If the interview leaves the choice open, state how your function will represent a missing result and confirm that choice.",
        ],
      },
      {
        heading: "Restate the contract with a sample case",
        paragraphs: [
          "A useful restatement for this version would be, “I’ll scan from left to right and return the first value I see for the second time. I’ll return null if every value is unique.” Now [8, 9, 9, 8] should return 9, and [8, 9] should return null.",
          "Then check one constraint that affects the algorithm. If only a few items are expected, a pair search may be acceptable. For a large input, ask whether keeping extra state is allowed so you can consider a one-pass set.",
        ],
      },
      {
        heading: "Practice with a second prompt",
        paragraphs: [
          "Take the prompt “Return the largest sum in the array.” Before giving an algorithm, turn it into a statement that clearly specifies which elements are allowed and the behavior for an empty array.",
        ],
        list: [
          "Ask whether the sum comes from a contiguous range, an arbitrary subset, or a fixed number of elements.",
          "Use [4, −10, 5] to show why a contiguous range and an arbitrary subset can give different answers.",
          "Pick a test where all entries are negative. Clarify whether selecting zero elements is valid.",
        ],
      },
    ],
  },
  {
    slug: "communicating-tradeoffs",
    category: "Interviews",
    title: "Explain an algorithm’s tradeoffs",
    description: "Compare approaches using time, extra space, and the assumptions each one needs.",
    minutes: 4,
    videoId: "",
    sections: [
      {
        heading: "Compare approaches on the actual contract",
        paragraphs: [
          "Consider returning two original indices from an unsorted array. Trying every pair is easy to verify and uses O(1) extra space, with O(n²) worst-case time. A map of previously seen values and indices gives O(n) expected time and O(n) extra space with conventional hash-map operations.",
          "Sorting and using two pointers is also possible, but sorting only the values loses their original positions. To satisfy the contract that way, sort value–index pairs and account for the storage and sorting time.",
        ],
      },
      {
        heading: "Make a choice and say what would change it",
        paragraphs: [
          "You could say, “I’d use the map because the input is unsorted, the output requires original indices, and extra memory is available. If the input were already sorted, I’d use two pointers because they can solve that version in linear time with constant extra space.”",
          "Check the estimate against a specific cost in the code. For the map version, an input without a solution can put every distinct value in the map. That is the case that drives the O(n) space bound.",
        ],
      },
      {
        heading: "Practice changing the constraint",
        paragraphs: [
          "Explain your choice aloud twice. First assume an unsorted array and plenty of memory. Then assume the numbers are already sorted and auxiliary memory is limited.",
        ],
        list: [
          "Give a correct baseline before proposing a faster approach.",
          "Name the input property each approach uses and the cost it adds.",
          "State which approach you would implement under each set of constraints.",
        ],
      },
    ],
  },
  {
    slug: "debugging-and-testing",
    category: "Interviews",
    title: "Test and debug your solution aloud",
    description: "Use small cases to check your invariant, then isolate and fix the first incorrect step.",
    minutes: 5,
    videoId: "",
    sections: [
      {
        heading: "Pick cases that exercise different decisions",
        paragraphs: [
          "Choose a representative input, the smallest legal input, and a case that stresses your invariant. For binary search, test a target at the first or last index, a single-entry hit, and a missing target between two values.",
          "State the expected result before tracing the code. For [2, 9] with target 9, the expected index is 1. On each step, write or say the low, mid, and high indices, the compared value, and what changes.",
        ],
      },
      {
        heading: "Find the first state that contradicts your reasoning",
        paragraphs: [
          "Imagine the loop runs only when low is less than high. For [2, 9] with a target of 9, the first comparison moves low to 1 while high is already 1. The remaining range still holds index 1, but the loop stops before checking it.",
          "Explain the precise mismatch. Your endpoints are inclusive, so equal bounds still represent one candidate. Change the condition to low ≤ high. Retest [2, 9] with target 9, then with target 5 to make sure the loop terminates on a miss.",
        ],
      },
      {
        heading: "Practice with a boundary failure",
        paragraphs: [
          "Suppose a Two Sum implementation stores the current index before checking its complement. Trace [3, 4, 2] with target 6. You have both a misleading early value and a valid later pair.",
        ],
        list: [
          "Find the first returned pair and explain which rule it breaks.",
          "Change the sequence so the lookup only sees earlier indices.",
          "Run the original case again and verify that [3, 3] with target 6 still returns two distinct indices.",
        ],
      },
    ],
  },
];
