"""Python reference of the frontend's explicit binary update rule."""

import math
from dataclasses import dataclass


@dataclass
class Perceptron:
    w1: float
    w2: float
    b: float
    learning_rate: float = 0.18

    def predict(self, color: float, size: float) -> int:
        return int(self.w1 * color + self.w2 * size + self.b >= 0)

    def train_step(self, color: float, size: float, label: int) -> int:
        error = label - self.predict(color, size)
        self.w1 += self.learning_rate * error * color
        self.w2 += self.learning_rate * error * size
        self.b += self.learning_rate * error
        return error

    def margin(self, color: float, size: float) -> float:
        return abs(self.w1 * color + self.w2 * size + self.b) / max(1e-12, math.hypot(self.w1, self.w2))
