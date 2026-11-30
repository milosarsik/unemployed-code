window.lessonChecks = {
  arrays: [
    {
      question: "A static array has capacity 5 and active values [2, 4, 6]. To insert 9 at index 1 and preserve order, which move comes first?",
      options: [
        "Move 4 from index 1 to index 2",
        "Write 9 at index 1",
        "Move 6 from index 2 to index 3",
      ],
      correctIndex: 2,
      explanation: "Shift from right to left. Move 6 into the open slot before moving 4 into index 2, then write 9. Length becomes 4 and capacity stays 5.",
    },
    {
      question: "The base address is 320 and each slot occupies 8 bytes. Where does index 3 start?",
      options: ["344", "328", "352"],
      correctIndex: 0,
      explanation: "Index 3 starts three slots after the base address, so the calculation is 320 + 3 × 8 = 344.",
    },
    {
      question: "Binary search finds 18 at the midpoint of an ascending array. If the target is 11, what range should it check next?",
      options: [
        "The midpoint and every index to its right",
        "Only the indices to the left of the midpoint",
        "Both sides of the midpoint",
      ],
      correctIndex: 1,
      explanation: "The midpoint and every value to its right are at least 18. The next range ends one index before the midpoint.",
    },
  ],
};
