import type { Copy, Measurement, PracticeActivity } from "./types";
import {
  cameraPixels,
  predictCamera,
  trainCamera,
} from "../../../../chapters/ch01_what_is_ai/ui/lesson-01-02/visual-learning/traffic";
import {
  recommend,
  topics,
} from "../../../../chapters/ch01_what_is_ai/ui/lesson-01-03/recommendation";
import {
  attendanceTotal,
  pixels,
  recycling,
  containers,
  predict,
  inspect,
  qualityRows,
  garden,
  gardenTest,
  evaluate,
} from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/data/models";
import {
  ballSamples,
  bookPoints,
  fitPerceptron,
  seededSplit,
  clusterPoints,
  classificationMetrics,
  fruitReference,
  damageProbability,
  wateringTrain,
  wateringValidation,
  nearestRegression,
  meanSquaredError,
} from "../guided-learning/computation";

const copy = (en: string, ur: string): Copy => ({ en, ur });
const bar = (en: string, ur: string, value: number) => ({
  label: copy(en, ur),
  value,
});
export function calculatePractice(
  activity: PracticeActivity,
  value: number,
): Measurement {
  if (
    !Number.isFinite(value) ||
    value < activity.min ||
    value > activity.max ||
    Math.abs(
      (value - activity.min) / activity.step -
        Math.round((value - activity.min) / activity.step),
    ) > 1e-6
  )
    throw new RangeError("invalid_practice_input");
  switch (activity.model) {
    case "examples": {
      const cats = [3, 4, 4.5, 5, 3.5].slice(0, value);
      const dogs = [20, 25, 10, 8, 6].slice(0, value);
      const query = 7;
      const near = (xs: number[]) =>
        xs.length ? Math.min(...xs.map((x) => Math.abs(x - query))) : 0;
      if (value === 0)
        return {
          value: 0,
          bars: [
            bar("Distance to nearest cat", "قریب ترین بلی سے فاصلہ", 0),
            bar("Distance to nearest dog", "قریب ترین کتے سے فاصلہ", 0),
          ],
          note: copy(
            "No examples yet, so the AI cannot answer.",
            "ابھی کوئی مثال نہیں، اس لیے اے آئی جواب نہیں دے سکتا۔",
          ),
        };
      const dc = near(cats),
        dd = near(dogs);
      const dog = dd < dc;
      return {
        value: dog ? 1 : 0,
        bars: [
          bar("Distance to nearest cat", "قریب ترین بلی سے فاصلہ", dc),
          bar("Distance to nearest dog", "قریب ترین کتے سے فاصلہ", dd),
        ],
        note: dog
          ? copy(
              "The closest example is a dog, so the AI says dog. Now check: is a 7 kg pet really a dog?",
              "سب سے قریب مثال کتے کی ہے، اس لیے اے آئی کہتا ہے کتا۔ اب جانچیں: کیا ۷ کلو کا جانور واقعی کتا ہے؟",
            )
          : copy(
              "The closest example is a cat, so the AI says cat. It may be wrong: show more examples.",
              "سب سے قریب مثال بلی کی ہے، اس لیے اے آئی کہتا ہے بلی۔ یہ غلط ہو سکتا ہے: مزید مثالیں دکھائیں۔",
            ),
      };
    }
    case "traffic":
    case "traffic-labels": {
      const positions =
        activity.model === "traffic"
          ? Array.from({ length: value }, (_, i) => 40 - i * 7)
          : [40, 33, 26, 19, 12];
      const guess = predictCamera(
        cameraPixels(positions),
        trainCamera(activity.model === "traffic-labels" && Boolean(value)),
      );
      const seconds = guess.label === "busy" ? 20 : 12;
      return {
        value: seconds,
        bars: [
          bar("Fixed timer", "مقررہ ٹائمر", 12),
          bar("Camera-based timer", "کیمرے کے اندازے سے وقت", seconds),
        ],
        note:
          guess.label === "busy"
            ? copy(
                "The picture model reports busy. Software chooses 20 seconds.",
                "تصویری ماڈل زیادہ ٹریفک کہتا ہے۔ سافٹ ویئر ۲۰ سیکنڈ چنتا ہے۔",
              )
            : copy(
                "The picture model reports quiet. Software chooses 12 seconds.",
                "تصویری ماڈل کم ٹریفک کہتا ہے۔ سافٹ ویئر ۱۲ سیکنڈ چنتا ہے۔",
              ),
      };
    }
    case "sport-share":
    case "art-share":
    case "cold-start": {
      const history =
        activity.model === "cold-start"
          ? Array(value).fill("moon")
          : activity.model === "sport-share"
            ? ["cricket", "paint", ...Array(value).fill("cricket")]
            : ["cricket", "cricket", "moon", ...Array(value).fill("paint")];
      const result = recommend(history);
      if (!result)
        return {
          value: 0,
          bars: topics.map((topic) => ({ label: topic.name, value: 0 })),
          note: copy(
            "No viewing history: this model cannot suggest a topic yet.",
            "پچھلی پسند موجود نہیں، اس ماڈل کے پاس ابھی تجویز کے لیے معلومات نہیں۔",
          ),
        };
      const topic = activity.model === "sport-share" ? "sport" : "art";
      return {
        value:
          activity.model === "cold-start"
            ? result.total
            : (result.counts[topic] / result.total) * 100,
        bars: topics.map((t) => ({
          label: t.name,
          value: result.counts[t.id],
        })),
        note: copy(
          "Top topic(s): " +
            result.best
              .map((best) => topics.find((t) => t.id === best.topic)!.name.en)
              .join(" / "),
          "سب سے اوپر: " +
            result.best
              .map((best) => topics.find((t) => t.id === best.topic)!.name.ur)
              .join(" / "),
        ),
      };
    }
    case "average": {
      const counts = [4, 8, value];
      return {
        value: attendanceTotal(counts) / counts.length,
        bars: counts.map((count, i) =>
          bar("Round " + (i + 1), "راؤنڈ " + (i + 1), count),
        ),
      };
    }
    case "pixels":
      return {
        value: pixels(value),
        bars: [
          bar("Side length", "ایک طرف کی لمبائی", value),
          bar("Total pixels", "کل پکسل", pixels(value)),
        ],
      };
    case "recycling": {
      const rows = recycling.map((row, i) => ({
        ...row,
        label: i === 0 && value === 1 ? "can" : row.label,
      }));
      const result = containers.map((row) => ({
        ...row,
        guess: predict(rows, row.x!, row.y!).label,
      }));
      const correct = result.filter((row) => row.guess === row.label).length;
      const label = (name: string, lang: "en" | "ur") =>
        name === "bottle"
          ? lang === "en"
            ? "bottle"
            : "بوتل"
          : name === "can"
            ? lang === "en"
              ? "can"
              : "کین"
            : lang === "en"
              ? "unknown"
              : "نامعلوم";
      return {
        value: correct,
        bars: [
          bar("Correct checks", "درست جواب", correct),
          bar("Wrong checks", "غلط جواب", result.length - correct),
        ],
        note: copy(
          "Tall item: " +
            label(result[0].guess, "en") +
            ". Wide item: " +
            label(result[1].guess, "en") +
            ".",
          "لمبی چیز: " +
            label(result[0].guess, "ur") +
            "۔ چوڑی چیز: " +
            label(result[1].guess, "ur") +
            "۔",
        ),
      };
    }
    case "missing": {
      const result = inspect(
        value === 0 ? qualityRows("missing") : qualityRows("clean"),
      );
      return {
        value: result.usable.length,
        bars: [
          bar("Usable records", "مکمل ریکارڈ", result.usable.length),
          bar("Missing records", "نامکمل ریکارڈ", result.missing),
        ],
      };
    }
    case "coverage": {
      const rows = [
        ...garden.filter((row) => row.group === "sun"),
        ...garden.filter((row) => row.group === "shade").slice(0, value),
      ];
      const result = evaluate(rows, gardenTest);
      return {
        value: result.groups.shade.correct,
        bars: [
          bar(
            "Sun: correct out of 2",
            "دھوپ: ۲ میں درست",
            result.groups.sun.correct,
          ),
          bar(
            "Shade: correct out of 2",
            "سایہ: ۲ میں درست",
            result.groups.shade.correct,
          ),
        ],
      };
    }
    case "training":
    case "wrong-labels": {
      const rows = ballSamples.map((row, i) => ({
        ...row,
        label:
          activity.model === "wrong-labels" && i < value
            ? 1 - row.label
            : row.label,
      }));
      const model = fitPerceptron(
        rows,
        activity.model === "training" ? value : 80,
      );
      const metric = classificationMetrics(
        ballSamples.map((row) => row.label),
        ballSamples.map(model.predict),
      );
      return {
        value: metric.correct,
        bars: [
          bar(
            "Matches checked labels",
            "جانچے لیبل سے ملتے جواب",
            metric.correct,
          ),
          bar(
            "Does not match",
            "نہ ملنے والے جواب",
            metric.total - metric.correct,
          ),
        ],
      };
    }
    case "split": {
      const result = seededSplit(ballSamples, value / 100);
      return {
        value: result.test.length,
        bars: [
          bar("Training records", "تربیتی ریکارڈ", result.train.length),
          bar("Test records", "ٹیسٹ ریکارڈ", result.test.length),
        ],
      };
    }
    case "groups":
    case "iterations": {
      const count = activity.model === "groups" ? value : 3,
        iterations = activity.model === "iterations" ? value : 5;
      const result = clusterPoints(bookPoints, count, iterations);
      const distance = bookPoints.reduce((sum, point, i) => {
        const centre = result.centres[result.assignments[i]];
        return sum + (point.x - centre.x) ** 2 + (point.y - centre.y) ** 2;
      }, 0);
      return {
        value: activity.model === "groups" ? result.centres.length : distance,
        bars: result.centres.map((_, i) =>
          bar(
            "Group " + (i + 1),
            "گروہ " + (i + 1),
            result.assignments.filter((group) => group === i).length,
          ),
        ),
      };
    }
    case "test-size":
    case "balanced":
    case "false-alarms":
    case "misses": {
      const rows =
        activity.model === "test-size"
          ? fruitReference.slice(0, value)
          : activity.model === "balanced"
            ? fruitReference.filter(
                (row, i) => Boolean(value) || row.label === 0 || i % 3 === 0,
              )
            : fruitReference;
      const threshold = ["false-alarms", "misses"].includes(activity.model)
        ? value
        : 0.6;
      const result = classificationMetrics(
        rows.map((row) => row.label),
        rows.map((row) => (damageProbability(row) >= threshold ? 1 : 0)),
      );
      return {
        value:
          activity.model === "false-alarms"
            ? result.matrix[0][1]
            : activity.model === "misses"
              ? result.matrix[1][0]
              : result.accuracy * 100,
        bars: [
          bar("Correct", "درست", result.correct),
          bar("False alarms", "غلط خطرے", result.matrix[0][1]),
          bar("Missed damage", "نہ پہچانی گئی خرابی", result.matrix[1][0]),
        ],
        note: copy(
          "Checked " +
            result.total +
            " fruit. Accuracy: " +
            (result.accuracy * 100).toFixed(1) +
            "%.",
          "کل " +
            result.total +
            " پھل جانچے۔ درستگی: " +
            (result.accuracy * 100).toFixed(1) +
            "٪۔",
        ),
      };
    }
    case "fit": {
      const predict = (x: number) => nearestRegression(wateringTrain, x, value);
      const training = meanSquaredError(wateringTrain, predict),
        validation = meanSquaredError(wateringValidation, predict);
      return {
        value: validation,
        bars: [
          bar("Training error", "تربیتی غلطی", training),
          bar("Validation error", "توثیق کی غلطی", validation),
        ],
      };
    }
  }
}
