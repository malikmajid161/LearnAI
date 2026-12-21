import { expect, test } from "vitest";
import {
  addColumns,
  numberList,
  processedRows,
  sumRows,
} from "../src/features/chapter-01/visual-learning/calculations";
test("column algorithm computes carries and results for changed operands", () => {
  const sum = addColumns(4728, 6895);
  expect(sum.total).toBe(11623);
  expect(sum.steps[0]).toEqual({
    column: 0,
    left: 8,
    right: 5,
    carryIn: 0,
    digit: 3,
    carryOut: 1,
  });
  expect(addColumns(99, 1).total).toBe(100);
  expect(addColumns(2, 3).total).toBe(5);
  expect(addColumns(0, 0).total).toBe(0);
});
test("list counters and totals follow actual processed rows", () => {
  expect(numberList).toHaveLength(100);
  expect(processedRows(0, 1000, 100)).toBe(0);
  expect(processedRows(500, 1000, 100)).toBe(50);
  expect(processedRows(2000, 1000, 100)).toBe(100);
  expect(sumRows(numberList, 3)).toBe(
    numberList[0] + numberList[1] + numberList[2],
  );
  expect(sumRows(numberList, 100)).toBe(numberList.reduce((a, b) => a + b));
});
