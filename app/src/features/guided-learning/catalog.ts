// Registers canonical Chapter 3–5 lessons and their resolved content. Owner: Majid.
import l31 from "../../../../chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/learning.json";
import s31 from "../../../../chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/strings.json";
import c31 from "../../../../chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/scene.json";
import l32 from "../../../../chapters/ch03_how_machines_learn/lesson03_02_training_versus_testing_data/learning.json";
import s32 from "../../../../chapters/ch03_how_machines_learn/lesson03_02_training_versus_testing_data/strings.json";
import c32 from "../../../../chapters/ch03_how_machines_learn/lesson03_02_training_versus_testing_data/scene.json";
import l33 from "../../../../chapters/ch03_how_machines_learn/lesson03_03_learning_without_labels/learning.json";
import s33 from "../../../../chapters/ch03_how_machines_learn/lesson03_03_learning_without_labels/strings.json";
import c33 from "../../../../chapters/ch03_how_machines_learn/lesson03_03_learning_without_labels/scene.json";
import l41 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_01_measuring_accuracy/learning.json";
import s41 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_01_measuring_accuracy/strings.json";
import c41 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_01_measuring_accuracy/scene.json";
import l42 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_02_reading_errors/learning.json";
import s42 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_02_reading_errors/strings.json";
import c42 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_02_reading_errors/scene.json";
import l43 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_03_overfitting_and_underfitting/learning.json";
import s43 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_03_overfitting_and_underfitting/strings.json";
import c43 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_03_overfitting_and_underfitting/scene.json";
import l51 from "../../../../chapters/ch05_neural_networks/lesson05_01_neurons_layers_weights/learning.json";
import s51 from "../../../../chapters/ch05_neural_networks/lesson05_01_neurons_layers_weights/strings.json";
import c51 from "../../../../chapters/ch05_neural_networks/lesson05_01_neurons_layers_weights/scene.json";
import l52 from "../../../../chapters/ch05_neural_networks/lesson05_02_how_a_network_learns/learning.json";
import s52 from "../../../../chapters/ch05_neural_networks/lesson05_02_how_a_network_learns/strings.json";
import c52 from "../../../../chapters/ch05_neural_networks/lesson05_02_how_a_network_learns/scene.json";
import l61 from "../../../../chapters/ch06_how_computers_see/lesson06_01_images_as_numbers/learning.json";
import s61 from "../../../../chapters/ch06_how_computers_see/lesson06_01_images_as_numbers/strings.json";
import c61 from "../../../../chapters/ch06_how_computers_see/lesson06_01_images_as_numbers/scene.json";
import l62 from "../../../../chapters/ch06_how_computers_see/lesson06_02_what_a_model_sees/learning.json";
import s62 from "../../../../chapters/ch06_how_computers_see/lesson06_02_what_a_model_sees/strings.json";
import c62 from "../../../../chapters/ch06_how_computers_see/lesson06_02_what_a_model_sees/scene.json";
import l81 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_01_how_text_models_work/learning.json";
import s81 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_01_how_text_models_work/strings.json";
import c81 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_01_how_text_models_work/scene.json";
import l82 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_02_how_a_chatbot_responds/learning.json";
import s82 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_02_how_a_chatbot_responds/strings.json";
import c82 from "../../../../chapters/ch08_language_ai_and_chatbots/lesson08_02_how_a_chatbot_responds/scene.json";
import l91 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_01_how_generative_ai_works/learning.json";
import s91 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_01_how_generative_ai_works/strings.json";
import c91 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_01_how_generative_ai_works/scene.json";
import l92 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_02_prompt_engineering/learning.json";
import s92 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_02_prompt_engineering/strings.json";
import c92 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_02_prompt_engineering/scene.json";
import l93 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_03_text_and_image_generation/learning.json";
import s93 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_03_text_and_image_generation/strings.json";
import c93 from "../../../../chapters/ch09_generative_ai_and_prompt_engineering/lesson09_03_text_and_image_generation/scene.json";
import l101 from "../../../../chapters/ch10_responsible_ai/lesson10_01_bias_and_fairness/learning.json";
import s101 from "../../../../chapters/ch10_responsible_ai/lesson10_01_bias_and_fairness/strings.json";
import c101 from "../../../../chapters/ch10_responsible_ai/lesson10_01_bias_and_fairness/scene.json";
import l102 from "../../../../chapters/ch10_responsible_ai/lesson10_02_privacy_and_safety/learning.json";
import s102 from "../../../../chapters/ch10_responsible_ai/lesson10_02_privacy_and_safety/strings.json";
import c102 from "../../../../chapters/ch10_responsible_ai/lesson10_02_privacy_and_safety/scene.json";
import l103 from "../../../../chapters/ch10_responsible_ai/lesson10_03_misinformation_and_fake_media/learning.json";
import s103 from "../../../../chapters/ch10_responsible_ai/lesson10_03_misinformation_and_fake_media/strings.json";
import c103 from "../../../../chapters/ch10_responsible_ai/lesson10_03_misinformation_and_fake_media/scene.json";
import interfaceStrings from "./strings.json";

export type Language = "en" | "ur";
export type Bilingual = { en: string; ur: string };
export type GuidedLesson = {
  id: string;
  chapter: number;
  lesson: number;
  title: Bilingual;
  scenario: Bilingual;
  kind: string;
  sections: {
    id: string;
    title: string;
    narration: string;
    view: string;
    stage: string;
  }[];
  strings: Record<string, Bilingual>;
  durations: number[];
};
const register = (
  lesson: typeof l31,
  dictionary: { strings: unknown },
  scene: { beats: { advance: { ms: number } }[] },
): GuidedLesson => ({
  ...lesson,
  strings: dictionary.strings as Record<string, Bilingual>,
  durations: scene.beats.map((beat) => beat.advance.ms),
});
export const guidedLessons = [
  register(l31, s31, c31),
  register(l32, s32, c32),
  register(l33, s33, c33),
  register(l41, s41, c41),
  register(l42, s42, c42),
  register(l43, s43, c43),
  register(l51 as unknown as typeof l31, s51, c51),
  register(l52 as unknown as typeof l31, s52, c52),
  register(l61 as unknown as typeof l31, s61, c61),
  register(l62 as unknown as typeof l31, s62, c62),
  register(l81 as unknown as typeof l31, s81, c81),
  register(l82 as unknown as typeof l31, s82, c82),
  register(l91 as unknown as typeof l31, s91, c91),
  register(l92 as unknown as typeof l31, s92, c92),
  register(l93 as unknown as typeof l31, s93, c93),
  register(l101 as unknown as typeof l31, s101, c101),
  register(l102 as unknown as typeof l31, s102, c102),
  register(l103 as unknown as typeof l31, s103, c103),
];
export const guideText = (
  key: keyof typeof interfaceStrings,
  language: Language,
) => interfaceStrings[key][language];
