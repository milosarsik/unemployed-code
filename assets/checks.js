window.lessonChecks = {
  "big-o": {
    question: "An outer loop visits n items. For each item, an inner loop does exactly three constant-time checks. What is the total time complexity?",
    options: ["O(1)", "O(n)", "O(n²)"],
    correctIndex: 1,
    explanation: "The checks run 3n times in total. The number of checks grows linearly with the input size.",
  },
  arrays: {
    question: "The current two-item window in [6, −2, 4, 1] is [−2, 4], with sum 2. What is the sum after moving the window one position to the right?",
    options: ["1", "3", "5"],
    correctIndex: 2,
    explanation: "Subtract the outgoing −2 and add the incoming 1. The new sum is 2 − (−2) + 1 = 5.",
  },
  "hash-maps": {
    question: "You need a map from each value in [7, 4, 7] to its earliest index. When should you write an index into the map?",
    options: [
      "Only when the key is missing",
      "Every time you encounter the key",
      "Only when you encounter the key a second time",
    ],
    correctIndex: 0,
    explanation: "The left-to-right scan reaches the earliest index first. Keeping the initial entry preserves 0 as the first index for 7.",
  },
  "two-pointers": {
    question: "The target is 10 and the remaining sorted range is [1, 4, 6, 8]. The two ends sum to 9. Which move should you make?",
    options: ["Move the right pointer back", "Move the left pointer forward", "Move both pointers inward"],
    correctIndex: 1,
    explanation: "Even 8, the largest available partner, is too small to pair with 1. Discard 1 and keep 8 available for a larger left value.",
  },
  stacks: {
    question: "A parser pushes an opening marker for a section, then pushes an opening marker for a subsection. Which marker should the next closing token resolve?",
    options: ["The subsection’s marker", "The section’s marker", "Both markers at once"],
    correctIndex: 0,
    explanation: "The subsection’s marker is the most recent addition, so it is on top of the stack.",
  },
  queues: {
    question: "Enqueue A and B, dequeue once, then enqueue C. What does the next dequeue return?",
    options: ["A", "C", "B"],
    correctIndex: 2,
    explanation: "The first dequeue removed A. B arrived before C, so B is now at the front.",
  },
  "two-sum": {
    question: "For [4, 1, 3] and target 8, what bug could occur if you store the current index before looking up its complement?",
    options: [
      "The lookup could miss a duplicate 4 later in the array",
      "The lookup could replace 1 with 3",
      "The lookup could return index 0 as both parts of the pair",
    ],
    correctIndex: 2,
    explanation: "The first 4 needs another 4 to reach 8. If you store it first, its own index is available and can be used twice.",
  },
  "best-time-to-buy-and-sell-stock": {
    question: "What is the highest profit from one trade in [9, 3, 8, 1, 5] when you must buy before you sell?",
    options: ["4", "5", "8"],
    correctIndex: 1,
    explanation: "Buy at 3 and sell later at 8 for a profit of 5. The later buy at 1 leads to a profit of 4.",
  },
  "valid-parentheses": {
    question: "A bracket checker pushes the expected closing character for each opener. After reading the prefix ([{, which closing character must come next if the next character is a closer?",
    options: ["}", "]", ")"],
    correctIndex: 0,
    explanation: "The last opener was {, so } is at the top of the stack. The other openers can close after it.",
  },
  "binary-search": {
    question: "In an inclusive binary search, low and high are both 4. What should the search do next?",
    options: ["Return −1 immediately", "Inspect index 3", "Inspect index 4"],
    correctIndex: 2,
    explanation: "Equal inclusive bounds leave one candidate. Check index 4 and end the search if it misses.",
  },
  "min-stack": {
    question: "Push 5, 2, 2, and 3 onto a Min Stack. Pop twice. What should getMin return?",
    options: ["3", "2", "5"],
    correctIndex: 1,
    explanation: "The pops remove 3 and the most recently pushed 2. The earlier 2 remains and still records the minimum.",
  },
  "3sum": {
    question: "How many distinct zero-sum triplets should 3Sum return for [0, 0, 0, 0]?",
    options: ["One", "Zero", "Four"],
    correctIndex: 0,
    explanation: "Several choices of three indices give the same values [0, 0, 0]. Return that value triplet once.",
  },
  "clarify-the-problem": {
    question: "The interviewer says, “Return the first repeated value.” What question about [8, 9, 9, 8] would clarify the prompt?",
    options: [
      "May I state the time complexity after tracing this input?",
      "Should the answer be 8 because it appears first, or 9 because it repeats first?",
      "Would a map be an acceptable implementation for this input?",
    ],
    correctIndex: 1,
    explanation: "The example exposes two plausible meanings of “first.” Agree on the expected output before choosing an algorithm.",
  },
  "think-out-loud": {
    question: "You are about to code a one-pass Two Sum solution. Which statement best explains why you look up the complement before keeping the current value?",
    options: [
      "The map contains earlier indices, so a complement match uses two different positions.",
      "The map allows me to return the pair with the smallest values.",
      "The map lets me check the indices after I finish the loop.",
    ],
    correctIndex: 0,
    explanation: "The first statement describes what stays true during the loop and ties it to the requirement for distinct indices.",
  },
  "communicating-tradeoffs": {
    question: "The input is already sorted, and you need the indices of any pair that sums to a target with as little extra memory as possible. Which approach should you propose?",
    options: [
      "Try every pair for O(n²) time and O(1) extra space",
      "Store seen indices in a map for O(n) expected time and O(n) extra space",
      "Scan with two pointers for O(n) time and O(1) extra space",
    ],
    correctIndex: 2,
    explanation: "Sorted order tells you which pointer to move. Two indices are enough, and each move reduces the remaining range.",
  },
  "debugging-and-testing": {
    question: "Binary search for 9 in [2, 9] stops immediately after low and high both become 1. The endpoints are inclusive. What should you inspect first?",
    options: [
      "Whether the midpoint rounds up",
      "Whether the input should be sorted in descending order",
      "Whether the loop condition allows low to equal high",
    ],
    correctIndex: 2,
    explanation: "At [1, 1], the target is the remaining candidate. A strict low < high test skips that final comparison.",
  },
  "practice-with-intent": {
    question: "You keep making off-by-one errors near the end of loops. Which goal makes your next practice session most focused?",
    options: [
      "Trace the smallest legal input and the final loop iteration before finishing each solution.",
      "Solve more problems across as many different topics as possible.",
      "Pick a hard new problem and finish it faster on the second attempt.",
    ],
    correctIndex: 0,
    explanation: "Tracing the boundaries directly rehearses the skill that caused the errors and gives you a concrete behavior to review.",
  },
  "mock-interview": {
    question: "Your mock interview solution should return the first value encountered a second time. Which test distinguishes that rule from returning the repeated value whose first occurrence comes earliest?",
    options: ["[8, 8, 9, 9]", "[8, 9, 9, 8]", "[8, 9, 10]"],
    correctIndex: 1,
    explanation: "The second 9 appears before the second 8 even though the first 8 appears earlier. The intended answer is 9.",
  },
};
