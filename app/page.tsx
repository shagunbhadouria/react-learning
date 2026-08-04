"use client";

import React, { useState } from "react";
import styles from "./page.module.css";

const MAX_DIGITS = 10;
const MAX_DECIMAL_DIGITS = 10;

export default function Calculator() {
  const [display, setDisplay] = useState<string>("0");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState<boolean>(false);

  // counts only digit characters, ignoring '-' and '.'
  const digitCount = (str: string): number => str.replace(/[^0-9]/g, "").length;

  const inputDigit = (digit: number) => {
    if (waitingForNewValue) {
      setDisplay(String(digit));
      setWaitingForNewValue(false);
      return;
    }

    if (display === "Error") return;

    const nextValue = display === "0" ? String(digit) : display + digit;

    if (digitCount(nextValue) > MAX_DIGITS) return; // block extra digits

    setDisplay(nextValue);
  };

  const inputDecimal = () => {
    if (waitingForNewValue) {
      setDisplay("0.");
      setWaitingForNewValue(false);
      return;
    }
    if (display === "Error") return;
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const handleBackspace = () => {
    if (display === "Error") {
      setDisplay("0");
      return;
    }

    if (waitingForNewValue && operator) {
      setOperator(null);
      setWaitingForNewValue(false);
      return;
    }

    if (waitingForNewValue) return;

    if (
      display.length <= 1 ||
      (display.length === 2 && display.startsWith("-"))
    ) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const clearAll = () => {
    setDisplay("0");
    setPrevValue(null);
    setOperator(null);
    setWaitingForNewValue(false);
  };

  const toggleSign = () => {
    if (display === "Error") return;
    setDisplay(String(parseFloat(display) * -1));
  };

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? 0 : a / b;
      default:
        return b;
    }
  };

  // rounds decimals so the result always fits within MAX_DIGITS total digits,
  // and returns 'Error' if the whole-number part alone exceeds MAX_DIGITS
  const formatResult = (num: number): string => {
    if (!isFinite(num)) return "Error";

    const isNegative = num < 0;
    const absNum = Math.abs(num);

    const integerPart = Math.floor(absNum).toString();

    if (integerPart.length > MAX_DIGITS) {
      return "Error";
    }

    const decimalDigitsAllowed = Math.min(
      MAX_DIGITS - integerPart.length,
      MAX_DECIMAL_DIGITS,
    );

    let rounded = Number(absNum.toFixed(decimalDigitsAllowed));

    // re-check in case rounding bumped the integer part up (e.g. 9.999 -> 10)
    let resultStr = rounded.toString();
    if (digitCount(resultStr) > MAX_DIGITS) {
      rounded = Number(rounded.toFixed(Math.max(decimalDigitsAllowed - 1, 0)));
      resultStr = rounded.toString();
    }

    if (digitCount(resultStr) > MAX_DIGITS) return "Error";

    return isNegative ? "-" + resultStr : resultStr;
  };

  const performOperation = (nextOperator: string) => {
    if (display === "Error") return;

    // if an operator is already armed and no digit typed yet,
    // just swap to the newly clicked operator
    if (operator && waitingForNewValue) {
      setOperator(nextOperator);
      return;
    }

    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operator) {
      const currentValue = prevValue || 0;
      const result = calculate(currentValue, inputValue, operator);
      const formatted = formatResult(result);
      if (formatted === "Error") {
        setDisplay("Error");
        setPrevValue(null);
        setOperator(null);
        setWaitingForNewValue(true);
        return;
      }
      setDisplay(formatted);
      setPrevValue(parseFloat(formatted));
    }

    setWaitingForNewValue(true);
    setOperator(nextOperator);
  };

  const handleEquals = () => {
    if (display === "Error") return;
    if (operator === null || prevValue === null) return;

    const inputValue = parseFloat(display);
    const result = calculate(prevValue, inputValue, operator);
    setDisplay(formatResult(result));
    setPrevValue(null);
    setOperator(null);
    setWaitingForNewValue(true);
  };

  return (
    <div className={styles.calculator}>
      <div className={styles.display}>
        <span className={styles.displayText}>{display}</span>
      </div>
      <div className={styles.buttons}>
        <button
          className={`${styles.btn} ${styles.function}`}
          onClick={clearAll}
        >
          AC
        </button>
        <button
          className={`${styles.btn} ${styles.function}`}
          onClick={handleBackspace}
          aria-label="Backspace"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
            <line x1="18" y1="9" x2="12" y2="15" />
            <line x1="12" y1="9" x2="18" y2="15" />
          </svg>
        </button>
        <button
          className={`${styles.btn} ${styles.function}`}
          onClick={toggleSign}
        >
          +/-
        </button>
        <button
          className={`${styles.btn} ${styles.operator}`}
          onClick={() => performOperation("÷")}
        >
          ÷
        </button>

        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(7)}
        >
          7
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(8)}
        >
          8
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(9)}
        >
          9
        </button>
        <button
          className={`${styles.btn} ${styles.operator}`}
          onClick={() => performOperation("×")}
        >
          ×
        </button>

        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(4)}
        >
          4
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(5)}
        >
          5
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(6)}
        >
          6
        </button>
        <button
          className={`${styles.btn} ${styles.operator}`}
          onClick={() => performOperation("-")}
        >
          -
        </button>

        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(1)}
        >
          1
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(2)}
        >
          2
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={() => inputDigit(3)}
        >
          3
        </button>
        <button
          className={`${styles.btn} ${styles.operator}`}
          onClick={() => performOperation("+")}
        >
          +
        </button>

        <button
          className={`${styles.btn} ${styles.number} ${styles.zero}`}
          onClick={() => inputDigit(0)}
        >
          0
        </button>
        <button
          className={`${styles.btn} ${styles.number}`}
          onClick={inputDecimal}
        >
          .
        </button>
        <button
          className={`${styles.btn} ${styles.equals}`}
          onClick={handleEquals}
        >
          =
        </button>
      </div>
    </div>
  );
}
