import { Puzzle } from '../types';

export const ALARM_PUZZLES: Puzzle[] = [
  {
    id: 'math_1',
    type: 'math',
    question: 'If 3x + 6 = 21, what is the value of 6x - 4?',
    options: ['22', '24', '26', '28'],
    answer: '26',
    hint: 'Solve for x first. Subtract 6 from 21 to get 15. Then divide by 3 to get x=5. Substitute x=5 into 6x-4.'
  },
  {
    id: 'math_2',
    type: 'math',
    question: 'A line in the xy-plane passes through the origin and has a slope of 1/7. Which of the following points lies on the line?',
    options: ['(0, 7)', '(1, 7)', '(7, 1)', '(14, 7)'],
    answer: '(7, 1)',
    hint: 'The equation of the line is y = (1/7)x. Plug in the points to see which satisfies it.'
  },
  {
    id: 'math_3',
    type: 'math',
    question: 'If f(x) = x² - 5x + 4, value of f(3) is:',
    options: ['-2', '-4', '2', '4'],
    answer: '-2',
    hint: 'Substitute 3 for x: 3² - 5(3) + 4 = 9 - 15 + 4 = -2.'
  },
  {
    id: 'math_4',
    type: 'math',
    question: 'The volume of a right circular cylinder is 225π. If the height of the cylinder is 9, what is the radius of the base cylinder?',
    options: ['5', '9', '15', '25'],
    answer: '5',
    hint: 'Volume formula V = πr²h. So, 225π = π * r² * 9. Solve for r.'
  },
  {
    id: 'math_5',
    type: 'math',
    question: 'If |x - 3| = 5, and x < 0, what is the value of x?',
    options: ['-2', '-8', '-5', '-1'],
    answer: '-2',
    hint: 'Either x - 3 = 5 (x=8) or x - 3 = -5 (x=-2). Since x < 0, x must be -2.'
  },
  {
    id: 'py_1',
    type: 'python',
    question: 'What is the output of the following Python snippet?\n\nnums = [1, 2, 3]\nprint(nums * 2)',
    options: ['[1, 2, 3, 1, 2, 3]', '[2, 4, 6]', '[1, 2, 3, 2]', 'Error'],
    answer: '[1, 2, 3, 1, 2, 3]',
    hint: 'Multiplying a list by an integer in Python duplicates the elements.'
  },
  {
    id: 'py_2',
    type: 'python',
    question: 'What is the output of this Python dictionary access?\n\nd = {"a": 1, "b": 2}\nprint(d.get("c", 99))',
    options: ['None', '99', 'Error', 'KeyError'],
    answer: '99',
    hint: 'The .get() method returns the specified value (99) if the key is not found.'
  },
  {
    id: 'py_3',
    type: 'python',
    question: 'What is the output of the following code snippet?\n\nx = [i for i in range(5) if i % 2 == 0]\nprint(x)',
    options: ['[0, 2, 4]', '[2, 4]', '[0, 1, 2, 3, 4]', '[1, 3]'],
    answer: '[0, 2, 4]',
    hint: 'List comprehension filtering even numbers between 0 and 4 inclusive.'
  },
  {
    id: 'py_4',
    type: 'python',
    question: 'What is the output of the following slice operator?\n\ns = "FocusTracker"\nprint(s[-5:])',
    options: ['Focus', 'acker', 'Track', 'racker'],
    answer: 'acker',
    hint: 'Slicing s[-5:] gets the last 5 characters of the string: "a", "c", "k", "e", "r".'
  },
  {
    id: 'py_5',
    type: 'python',
    question: 'What is the evaluated boolean condition?\n\nprint("Track" in "FocusTracker")',
    options: ['True', 'False', 'None', 'SyntaxError'],
    answer: 'True',
    hint: 'The "in" operator checks if a substring is contained in the string.'
  }
];
