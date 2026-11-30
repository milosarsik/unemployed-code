window.articles = [
  {
    slug: "arrays",
    category: "DSA",
    title: "Static Arrays",
    description: "See how fixed-capacity storage makes indexed access constant time, then trace insertion, deletion, and search.",
    minutes: 8,
    videoId: "",
    sections: [
      {
        heading: "Fixed slots and logical length",
        paragraphs: [
          "A static array reserves a fixed number of equal-size slots at consecutive addresses. Capacity counts the slots reserved. In this lesson, length counts how many slots currently hold active values. The sequence occupies the first length slots, so 0 ≤ length ≤ capacity.",
          "A capacity of 5 gives allocated indices 0 through 4. With active values [10, 20, 30, 40], length is 4, the last active index is 3, and index 4 is available for the next append. Zero can be a real value. Use length to determine which slots are active.",
        ],
      },
      {
        heading: "Find a slot by its address",
        paragraphs: [
          "Calculate a slot’s address as base address + index × bytes per slot. With a base of 1000 and 4-byte slots, index 3 starts at 1012. Five of those slots reserve 20 bytes for element storage.",
          "The calculation takes a fixed number of steps regardless of the index. An indexed read and an indexed update each take O(1) time. Both require an index between 0 and length − 1 in the sequence model.",
        ],
      },
      {
        heading: "Shift values to preserve their order",
        arrayTrace: true,
        paragraphs: [
          "To insert 25 at index 2 into [10, 20, 30, 40] with capacity 5, move 40 to index 4 first, then move 30 to index 3. Write 25 at index 2 and increase length. Copying from the right preserves each value until it has moved.",
          "From [10, 20, 25, 30, 40], delete index 1 by saving 20 and shifting each following value one slot left, starting with 25. Decrease length and clear the stale last slot. The active sequence becomes [10, 25, 30, 40].",
          "For n active values, insertion at i shifts n − i values, and deletion at i shifts n − i − 1. Both take O(n) time in the worst case. Appending with room and removing the last value each take O(1) time since neither shifts a value. Insertion into a full array fails before changing any slots.",
        ],
      },
      {
        heading: "Search only the active values",
        paragraphs: [
          "An unsorted sequence needs a linear scan to find a value. A hit at index 0 takes one comparison, and the worst case checks all n active values. A sorted sequence also supports binary search, which halves the candidate range per comparison and takes O(log n) time.",
          "Capacity C determines the O(C) backing storage and initialization time. The in-place operations here use O(1) auxiliary space. Fixed capacity fits a known bound, such as 26 counters for lowercase English letters, where all 26 counters are meaningful even when they contain zero.",
        ],
      },
      {
        heading: "Implement the fixed-capacity rules in Python",
        paragraphs: [
          "This Python class preallocates a list and keeps its size fixed by assigning to existing slots. The list stores Python object references, so the 4-byte slot example above illustrates the memory model separately. The length field tracks active values, including any None or zero that a caller stores.",
        ],
        language: "Python",
        code: `class StaticArray:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 0:
            raise ValueError("capacity must be a nonnegative integer")
        self._slots = [None] * capacity
        self.length = 0

    @property
    def capacity(self):
        return len(self._slots)

    def _check_index(self, index, *, allow_end=False):
        last_allowed = self.length if allow_end else self.length - 1
        if type(index) is not int or not 0 <= index <= last_allowed:
            raise IndexError("index outside the allowed range")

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
        return -1`,
      },
      {
        heading: "Trace the boundaries yourself",
        paragraphs: [
          "Begin with active values [2, 4, 6] and capacity 5. Insert 9 at index 1, then delete index 0. Write down the move order and the new length after each step. The final active values are [9, 4, 6] with length 3 and capacity 5.",
        ],
        list: [
          "In the memory model, find the address of index 2 for a base address of 2000 and 4-byte slots.",
          "Try reading index length, then inserting at that same index while room remains. Predict which operation succeeds.",
          "Fill the array, then try one more append. Verify the failed append preserves the active values and length.",
        ],
      },
    ],
  },
];
