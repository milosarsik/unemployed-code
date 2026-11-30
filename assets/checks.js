window.lessonChecks = {
  arrays: {
    question: "A static array has capacity 5 and active values [2, 4, 6]. To insert 9 at index 1 and preserve order, which move comes first?",
    options: [
      "Move 4 from index 1 to index 2",
      "Write 9 at index 1",
      "Move 6 from index 2 to index 3",
    ],
    correctIndex: 2,
    explanation: "Shift from right to left. Move 6 into the open slot before moving 4 into index 2, then write 9. Length becomes 4 and capacity stays 5.",
  },
};
