# Number System Trainer

A standalone practice app for first-year computer science students. Built with HTML, CSS and JavaScript. No libraries, installation or build step are required to use it.

## Run

Open `index.html` in a modern browser. Keep the accompanying CSS and JavaScript files in the same folder.

## Features

- **Base converter** converts unsigned binary, decimal and hexadecimal integers, with place-value expansion and division steps. Inputs support up to 32 digits. Hexadecimal letters are case-insensitive. Enter digits without prefixes such as `0x`.
- **Two's complement** encodes decimal values from -128 through 127 into 8 bits and decodes exactly 8 binary digits. The working explains inversion, addition and signed interpretation.
- **Quiz** generates random base conversions and signed-number questions. It checks answers, explains mistakes and tracks correct answers out of attempts. Invalid entries do not count as attempts. Each round has 10 questions. Choose Easy for binary and decimal values up to 15, Medium for all bases up to 255 and 8-bit signed numbers, or Hard for values up to 65535 and 8-bit signed numbers. Changing difficulty or restarting clears the round. After the last answer, select View results to review incorrect answers and their explanations.
- **Responsive layout** adapts to phones and laptops. Forms support keyboard navigation and announce results and errors to assistive technology. Press Enter in an answer field to submit, then Enter on the focused Next question or View results button to continue.

## Examples

| Input | Conversion | Result |
| --- | --- | --- |
| 0 | Decimal to binary | 0 |
| 255 | Decimal to hexadecimal | FF |
| -1 | Signed decimal to 8 bits | 11111111 |
| -128 | Signed decimal to 8 bits | 10000000 |
| 127 | Signed decimal to 8 bits | 01111111 |
| 11111111 | 8 bits to signed decimal | -1 |

The base converter accepts unsigned numbers only. Use Two's complement for negative values.

## Tests

The app runs directly in a browser. Optional automated tests require Node.js with its built-in assertion module.

```sh
node tests.js
node quiz-tests.js
node quiz-ui-tests.js
```

The quiz tests cover difficulty generation, answer validation and the round interface flow using a simulated page. Conversion tests cover all values from 0 to 255 across each base pair, every signed 8-bit value in both directions, boundary values, large integers and invalid input.

## Files

- `index.html` contains the page structure.
- `styles.css` contains responsive styles.
- `engine.js` contains conversion and validation logic.
- `quiz.js` generates and checks quiz questions.
- `app.js` connects the interface and quiz to the engine.
- `tests.js`, `quiz-tests.js` and `quiz-ui-tests.js` contain automated checks.

