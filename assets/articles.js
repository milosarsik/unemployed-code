window.articles = [
  {
    slug: "arrays",
    category: "DSA",
    title: "Static Arrays",
    description: "Calculate a slot’s memory address, trace how insertions and deletions move values, and implement a fixed-capacity array in Python.",
    minutes: 12,
    videoId: "",
    resources: [
      { label: "Download the slides" },
      { label: "Download the lesson script" },
      { label: "View the Python implementation on GitHub" },
    ],
    sections: [
      {
        id: "memory-layout",
        heading: "Memory layout",
        paragraphs: [
          "A static array reserves a fixed number of equal-sized slots at consecutive addresses. That arrangement is called contiguous storage. Your program sees one continuous range of addresses. The underlying physical memory can still be divided across pages.",
          "Capacity counts the slots you reserved. Logical length counts the values you’re using. A newly allocated five-slot array has capacity 5 and logical length 0. Filling it with [10, 20, 30, 40, 50] brings its length to 5 without changing the allocation or any of the slot addresses.",
          "The active values occupy the first length slots, starting at index 0. In an array with capacity 5 and length 4, index 3 is the last active index and index 4 is the next open slot. A stored 0 can be a real value. Track length to tell which slots are active.",
          "To find a slot, add its byte offset to the base address. The formula is address = base address + index × bytes per element. A 32-bit integer uses 4 bytes. With base address 1000, index 3 begins at 1000 + 3 × 4 = 1012. The five slots use 20 bytes of element storage, excluding metadata and allocation overhead.",
        ],
        table: {
          caption: "Five 4-byte slots starting at address 1000",
          headings: ["Index", "Offset", "Address", "Value when full"],
          rows: [
            ["0", "0 bytes", "1000", "10"],
            ["1", "4 bytes", "1004", "20"],
            ["2", "8 bytes", "1008", "30"],
            ["3", "12 bytes", "1012", "40"],
            ["4", "16 bytes", "1016", "50"],
          ],
        },
      },
      {
        id: "indexing",
        heading: "Read and update",
        arrayLab: true,
        paragraphs: [
          "Read index 3 in the full example and you get 40. The address calculation reaches that slot directly, so an indexed read takes O(1) time regardless of the index.",
          "An update uses the same calculation. Write 35 at index 2 and the active values become [10, 20, 35, 40, 50]. One value changes, and length and capacity both stay at 5. An indexed write also takes O(1) time.",
          "In the lab, all five slots hold active values. Read index 2 to see 12, write 42 at that index, then try index 5 to see the bounds check. The successful write keeps length at 5.",
        ],
        list: [
          "Read, update, or delete at index i when 0 ≤ i < length.",
          "Insert at index i when 0 ≤ i ≤ length and length < capacity. Inserting at length adds the value at the end.",
          "After any operation, 0 ≤ length ≤ capacity.",
        ],
      },
      {
        id: "end-operations",
        heading: "Append and remove the last value",
        paragraphs: [
          "Start with [10, 20, 35, 40, 50]. To remove the last value, find its index at length − 1, save the value 50, clear that slot, and decrease length to 4. Index 4 remains allocated and ready to reuse. Removing from an empty array fails because there is no active value to return.",
          "To append 50 again, check that length is less than capacity and write to index length, which is now 4. Increase length to 5 after the write. Both end operations take O(1) time because they work with a single slot.",
          "Try to append 60 when length equals capacity and the operation fails before writing. The five existing values remain intact. Holding more values requires allocating a larger array and moving the values into it.",
        ],
      },
      {
        id: "shifting",
        heading: "Insert and delete in the middle",
        arrayTrace: true,
        paragraphs: [
          "For a fresh example, reserve five slots and start with four active values [10, 20, 30, 40]. To insert 25 at index 2, first copy 40 from index 3 into the empty slot at index 4. Then copy 30 from index 2 into index 3. Write 25 into the gap at index 2 and increase length to 5.",
          "Shift right from the last active index toward the insertion point. Copying 30 first would overwrite 40 before you moved it. In the interactive trace, duplicate values are normal while a shift is in progress. Length increases after the new value is written.",
          "The resulting array is [10, 20, 25, 30, 40]. To delete index 1, save 20 and copy 25, 30, and 40 one slot left, in that order. Clear the old last slot and decrease length to 4. The active values are now [10, 25, 30, 40], with capacity still 5.",
          "With n active values before the operation, inserting at index i shifts n − i values. Deleting at i shifts n − i − 1. The worst case is near the beginning, where the number of moves grows with n. At the end, both loops do zero shifts.",
        ],
      },
      {
        id: "searching",
        heading: "Traverse and search",
        paragraphs: [
          "Traversal visits each active value in index order. Walk indices from 0 through length − 1 to avoid unused slots. Under a constant-cost element model, that takes O(n) time for n active values.",
          "Linear search adds a check on each visit. Search [30, 10, 50, 20, 40] for 20 and the fourth comparison returns index 3. A search for 99 checks all five active values and returns −1. Unsorted values can be searched this way, even if several entries repeat.",
          "Binary search works on values already sorted in ascending order. It keeps an inclusive range of candidate indices and checks the midpoint. If the middle value is smaller than the target, keep the range to its right. If it is larger, keep the range to its left. An empty range means the target is absent. Halving the range gives O(log n) worst-case time. Sorting has a separate cost.",
          "Find 50 in the sorted array [10, 20, 30, 40, 50] by narrowing the candidate range.",
        ],
        orderedList: [
          "Start at indices 0 through 4. The midpoint is index 2, which holds 30. Keep indices 3 through 4.",
          "The midpoint is now index 3, which holds 40. Keep index 4.",
          "Index 4 holds 50, so return 4. The search leaves every value in place.",
        ],
      },
      {
        id: "complexity",
        heading: "Time, space, and amortized cost",
        paragraphs: [
          "Use n for the number of active values and C for capacity. The backing array reserves C slots, so its space is O(C), even when its length is small. Initializing all C slots also takes O(C) time. The operations here work in place with O(1) auxiliary space. Making a separate copy of the active values takes O(n) extra space.",
          "A fixed-capacity array can append in O(1) time when there is room. A dynamic array can create room by allocating a larger block and copying the old values. An individual append that triggers a resize can cost O(n).",
          "Start a dynamic array empty with capacity 1 and append eight values, doubling the capacity when it fills. You write the eight new values and copy 1 + 2 + 4 = 7 old values along the way. That’s 15 writes across eight appends. One append takes five writes, but the total work for n appends with doubling is O(n), or O(1) amortized per append. Amortized analysis spreads the total cost across an entire sequence of operations.",
        ],
        table: {
          caption: "Worst-case time by operation",
          headings: ["Operation", "Time", "Work"],
          rows: [
            ["Read or update", "O(1)", "Calculate one slot address."],
            ["Append with room or remove last", "O(1)", "Change one slot and adjust length."],
            ["Insert or delete near the front", "O(n)", "Shift the values that follow."],
            ["Traverse or linear search", "O(n)", "Visit up to n active values."],
            ["Binary search on sorted values", "O(log n)", "Halve the remaining range."],
          ],
        },
      },
      {
        id: "tradeoffs",
        heading: "When fixed capacity fits",
        paragraphs: [
          "Choose a static array when you know an appropriate maximum size ahead of time and want indexed access. Counting lowercase English letters is a good example. Allocate 26 counters, map a to index 0 through z at index 25, and update the counter for each character. All 26 counters are active, including the ones whose value is 0.",
          "A fixed allocation can leave slots unused or run out of room. Choose a dynamic array if the number of values needs to grow. A hash map works well if you need key-based lookup, with expected O(1) lookup under suitable hashing assumptions.",
          "A doubly linked list lets you insert or delete in O(1) time once you have the relevant node reference. Finding the node by position can still take O(n). If you already have an array index and order does not matter, overwriting that position with the last active value and then removing the tail also takes O(1).",
        ],
      },
      {
        id: "python",
        heading: "Implement it in Python",
        paragraphs: [
          "The class below preallocates a Python list and changes values by assignment, keeping the backing list at a fixed size. Python list slots hold references to objects, so this code models the operations while the earlier address calculation shows a packed 32-bit integer layout.",
          "The same bounds helper serves reads, writes, and removals. Insertion allows index length and checks for room before shifting. Append and pop reuse insertion and deletion at the end, where the shift loops are empty.",
          "Run the example to check the same sequence as the walkthrough. After inserting 25 and removing 20, find 30 with linear search, then find it again using binary search on the sorted active values. Keep the binary search precondition in mind after updates or inserts.",
        ],
        language: "Python",
        code: `class StaticArray:
    def __init__(self, capacity):
        if type(capacity) is not int:
            raise TypeError("capacity must be an integer")
        if capacity < 0:
            raise ValueError("capacity must be nonnegative")
        self._slots = [None] * capacity
        self.length = 0

    @property
    def capacity(self):
        return len(self._slots)

    def _check_index(self, index, *, allow_end=False):
        if type(index) is not int:
            raise TypeError("index must be an integer")
        limit = self.length + 1 if allow_end else self.length
        if not 0 <= index < limit:
            raise IndexError("index outside the active range")

    def read(self, index):
        self._check_index(index)
        return self._slots[index]

    def update(self, index, value):
        self._check_index(index)
        self._slots[index] = value

    def append(self, value):
        self.insert(self.length, value)

    def insert(self, index, value):
        self._check_index(index, allow_end=True)
        if self.length == self.capacity:
            raise OverflowError("array is full")
        for position in range(self.length, index, -1):
            self._slots[position] = self._slots[position - 1]
        self._slots[index] = value
        self.length += 1

    def pop(self):
        return self.delete(self.length - 1)

    def delete(self, index):
        self._check_index(index)
        removed = self._slots[index]
        for position in range(index, self.length - 1):
            self._slots[position] = self._slots[position + 1]
        self.length -= 1
        self._slots[self.length] = None
        return removed

    def find(self, target):
        for index in range(self.length):
            if self._slots[index] == target:
                return index
        return -1

    def binary_search(self, target):
        """Search active values sorted in ascending order."""
        left, right = 0, self.length - 1
        while left <= right:
            middle = left + (right - left) // 2
            value = self._slots[middle]
            if value == target:
                return middle
            if value < target:
                left = middle + 1
            else:
                right = middle - 1
        return -1

    def print_active(self):
        for index in range(self.length):
            print(self._slots[index])


array = StaticArray(5)
for value in (10, 20, 30, 40):
    array.append(value)
array.insert(2, 25)
assert array.delete(1) == 20
assert array.length == 4
assert array.capacity == 5
assert array.find(30) == 2
assert array.binary_search(30) == 2
assert array.find(99) == -1
array.print_active()  # Prints 10, 25, 30, 40 on separate lines.`,
      },
      {
        id: "practice",
        heading: "Practice and boundary cases",
        paragraphs: [
          "Start with [2, 4, 6] in a five-slot array. Work out each step before opening the answer. Then rerun the Python class with empty, full, and partially filled arrays.",
        ],
        practice: [
          {
            prompt: "With base address 2000 and four bytes per slot, where does index 2 start?",
            answer: "At 2008. The offset is 2 × 4 = 8 bytes.",
          },
          {
            prompt: "Insert 9 at index 1. Which values move, and in what order?",
            answer: "Copy 6 from index 2 to index 3, then copy 4 from index 1 to index 2. Write 9 at index 1. The active values become [2, 9, 4, 6] and length becomes 4.",
          },
          {
            prompt: "Delete index 0 from that result. What are the remaining values, length, and capacity?",
            answer: "Save and return 2, then copy 9, 4, and 6 one slot left. Clear the old last slot. The active values are [9, 4, 6], length is 3, and capacity is 5.",
          },
          {
            prompt: "Which operations can use index length, and what happens when the array is full?",
            answer: "Reads, updates, and deletions require an active index, so index length is invalid for them. Inserting there is valid when a free slot exists, even at index 0 in an empty array with positive capacity. A full array rejects the insertion before changing any values.",
          },
        ],
      },
    ],
  },
];
