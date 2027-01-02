import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  chapterMotion,
  type ChapterWorld,
  type SceneProp,
} from "./chapter-motion";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./three-characters.css";

type Rig = {
  root: T.Group;
  head: T.Group;
  arms: T.Group[];
  forearms: T.Group[];
  hands: T.Group[];
  legs: T.Group[];
  mouth: T.Mesh;
  eyes: T.Group[];
};
type SceneInput = {
  chapter: ChapterWorld;
  clock: number;
  duration: number;
  speaking: boolean;
  jaw?: number;
  speaker?: "human" | "robot";
  prop: SceneProp;
  outcome?: boolean;
};
const schemes = {
  1: { shirt: "#5796c8", trousers: "#384c74", robot: "#e5f4ff", trim: "#6a94de", hair: "#362b37" },
  2: {
    shirt: "#f1bd55",
    trousers: "#347d78",
    robot: "#dcf6ef",
    trim: "#45b9ae",
    hair: "#352b28",
  },
  3: {
    shirt: "#387dcc",
    trousers: "#263f67",
    robot: "#c1efcd",
    trim: "#4cae89",
    hair: "#252522",
  },
  5: {
    shirt: "#1263b7",
    trousers: "#18213b",
    robot: "#e5f0fc",
    trim: "#12a594",
    hair: "#2b2b33",
  },
  6: {
    shirt: "#1263b7",
    trousers: "#18213b",
    robot: "#e5f0fc",
    trim: "#e8683a",
    hair: "#2b2b33",
  },
  8: {
    shirt: "#1263b7",
    trousers: "#18213b",
    robot: "#e5f0fc",
    trim: "#1263b7",
    hair: "#2b2b33",
  },
  9: {
    shirt: "#1263b7",
    trousers: "#18213b",
    robot: "#e5f0fc",
    trim: "#8a5fd0",
    hair: "#2b2b33",
  },
  10: {
    shirt: "#1263b7",
    trousers: "#18213b",
    robot: "#e5f0fc",
    trim: "#2f9e55",
    hair: "#2b2b33",
  },
  4: {
    shirt: "#765a89",
    trousers: "#394558",
    robot: "#fbedd7",
    trim: "#e3ac58",
    hair: "#544139",
  },
};
const material = (color: string, metalness = 0.02) =>
  new T.MeshStandardMaterial({ color, roughness: 0.42, metalness });
function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  paint: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const item = new T.Mesh(geometry, paint);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}
function sphere(
  parent: T.Object3D,
  paint: T.Material,
  size: number,
  x = 0,
  y = 0,
  z = 0,
) {
  return mesh(parent, new T.SphereGeometry(size, 24, 16), paint, x, y, z);
}
function box(
  parent: T.Object3D,
  paint: T.Material,
  width: number,
  height: number,
  depth: number,
  radius: number,
  x = 0,
  y = 0,
  z = 0,
) {
  return mesh(
    parent,
    new RoundedBoxGeometry(width, height, depth, 3, radius),
    paint,
    x,
    y,
    z,
  );
}
function smile(
  parent: T.Object3D,
  paint: T.Material,
  width: number,
  y: number,
  z: number,
) {
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-width, y, z),
    new T.Vector3(0, y - width * 0.35, z + 0.015),
    new T.Vector3(width, y, z),
  ]);
  return mesh(
    parent,
    new T.TubeGeometry(curve, 14, width * 0.09, 6, false),
    paint,
  );
}

// Small repeating weave, shared by the shirt and sleeves. Mipmaps tame
// the fine thread contrast when the character is seen at phone size.
function fabricTexture() {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = Math.floor(i / size);
    const thread = ((x >> 2) + (y >> 2)) % 2 ? x : y;
    const value = [240, 196, 184, 223][thread % 4];
    data.set([value, value, value, 255], i * 4);
  }
  const map = new T.DataTexture(data, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4, 4);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function character(chapter: ChapterWorld, robot: boolean, weave?: T.Texture, teacher=false): Rig {
  const palette = schemes[chapter];
  const root = new T.Group(),
    head = new T.Group();
  const skin = material("#bc835f"),
    hair = material(palette.hair),
    cloth = material(palette.shirt),
    dark = material("#24394d"),
    trim = material(palette.trim),
    white = material("#fffdf7");
  if (weave) {
    cloth.roughnessMap = weave;
    cloth.roughness = .93;
    cloth.bumpMap = weave;
    cloth.bumpScale = .002;
  }
  const shell = new T.MeshPhysicalMaterial({ color: palette.robot, metalness: .1, roughness: .35, clearcoat: .45, clearcoatRoughness: .22 }),
    eyes: T.Group[] = [],
    arms: T.Group[] = [],
    forearms: T.Group[] = [],
    hands: T.Group[] = [],
    legs: T.Group[] = [];
  const height = robot ? 2.48 : 3.33;
  root.add(head);
  head.position.y = robot ? 1.86 : 2.8;
  if (robot) {
    // Three distinct friendly silhouettes, all with soft shells and big expressive eyes.
    const h = chapter === 3 ? 0.85 : 0.95;
    box(head, shell, 1.2, h, 0.74, chapter === 3 ? 0.22 : 0.34);
    box(head, dark, 1.04, h * 0.76, 0.15, 0.24, 0, 0, 0.37);
    for (const side of [-1, 1]) {
      const eye = new T.Group();
      eye.position.set(side * 0.23, 0.035, 0.47);
      head.add(eye);
      eyes.push(eye);
      sphere(eye, white, 0.145).scale.set(0.82, 1, 0.3);
      sphere(eye, trim, 0.105, 0.014 * -side, 0.015, 0.042).scale.z = 0.35;
      sphere(eye, dark, 0.055, 0.014 * -side, 0.015, 0.071).scale.z = 0.3;
      sphere(eye, white, 0.027, -0.023, 0.06, 0.092);
      sphere(head, shell, 0.19, side * 0.69, -0.04, 0).scale.set(0.45, 1, 1);
      sphere(head, trim, 0.105, side * 0.73, -0.04, 0.02).scale.x = 0.4;
    }
    smile(head, trim, 0.16, -0.23, 0.47).name="smile";
    box(root, shell, 0.9, 0.86, 0.64, 0.22, 0, 0.95, 0);
    sphere(root, trim, 0.14, 0, 1.03, 0.35).scale.z = 0.25;
    sphere(root, white, 0.075, 0, 1.05, 0.39).scale.z = 0.2;
    mesh(
      head,
      new T.CylinderGeometry(0.028, 0.028, 0.3, 10),
      dark,
      0,
      h * 0.5 + 0.1,
    );
    sphere(head, trim, 0.09, 0, h * 0.5 + 0.27);
  } else {
    sphere(head, skin, 0.4).scale.set(1, 1.14, 0.91);
    sphere(head, skin, 0.105, -0.39, -0.02, 0).scale.z = 0.6;
    sphere(head, skin, 0.105, 0.39, -0.02, 0).scale.z = 0.6;
    const dome = mesh(
      head,
      new T.SphereGeometry(0.415, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hair,
      0,
      0.13,
      -0.025,
    );
    dome.scale.set(1, 1.08, 1);
    for (let i = 0; i < (chapter === 3 ? 7 : 5); i++)
      sphere(
        head,
        hair,
        0.13,
        -0.28 + i * 0.09,
        0.37 + Math.sin(i * 1.8) * 0.035,
        0.18,
      );
    if (chapter === 4 && !teacher) {
      const beard = sphere(head, hair, 0.23, 0, -0.23, 0.03);
      beard.scale.set(1.3, 0.55, 1.4);
    }
    for (const side of [-1, 1]) {
      const eye = new T.Group();
      eye.position.set(side * 0.15, 0.055, 0.335);
      head.add(eye);
      eyes.push(eye);
      sphere(eye, white, 0.105).scale.set(1, 1.13, 0.42);
      sphere(eye, material("#6b4b35"), 0.06, side * -0.009, 0, 0.045).scale.z =
        0.4;
      sphere(eye, dark, 0.031, side * -0.009, 0, 0.068).scale.z = 0.4;
      sphere(eye, white, 0.019, -0.018, 0.026, 0.081);
      const brow = mesh(
        head,
        new T.CapsuleGeometry(0.025, 0.13, 4, 8),
        hair,
        side * 0.15,
        0.215,
        0.33,
      );
      brow.rotation.z = Math.PI / 2 + side * 0.1;
    }
    sphere(head, skin, 0.065, 0, -0.035, 0.382).scale.set(0.8, 1, 1.25);
    smile(head, dark, 0.13, -0.17, 0.34).name="smile";
    mesh(
      root,
      new T.CapsuleGeometry(0.3, 0.62, 7, 16),
      cloth,
      0,
      1.83,
    ).scale.set(1.2, 1, 0.75);
    box(root, white, 0.11, 0.32, 0.025, 0.02, 0, 2.05, 0.25);
    sphere(root, skin, 0.14, 0, 2.38);
    if (chapter === 3)
      for (const side of [-1, 1])
        box(root, cloth, 0.18, 0.14, 0.05, 0.025, side * 0.19, 1.98, 0.27);
  }
  const mouth = sphere(
    head,
    dark,
    robot ? 0.1 : 0.075,
    0,
    robot ? -0.23 : -0.19,
    robot ? 0.49 : 0.36,
  );
  mouth.scale.set(1, 0.12, 0.18);
  for (const side of [-1, 1]) {
    const shoulder = new T.Group();
    shoulder.position.set(side * (robot ? 0.52 : 0.4), robot ? 1.25 : 2.17, 0);
    root.add(shoulder);
    arms.push(shoulder);
    sphere(shoulder, robot ? trim : cloth, robot ? 0.15 : 0.145);
    const length = robot ? 0.35 : 0.44;
    mesh(
      shoulder,
      new T.CapsuleGeometry(robot ? 0.09 : 0.11, length - 0.1, 5, 12),
      robot ? shell : cloth,
      0,
      -length / 2,
      0,
    );
    const elbow = new T.Group();
    elbow.position.y = -length;
    shoulder.add(elbow);
    forearms.push(elbow);
    sphere(elbow, robot ? trim : skin, 0.1);
    mesh(
      elbow,
      new T.CapsuleGeometry(0.085, length - 0.13, 5, 12),
      robot ? shell : skin,
      0,
      -length / 2,
      0,
    );
    const hand = new T.Group();
    hand.position.y = -length;
    elbow.add(hand);
    hands.push(hand);
    sphere(hand, robot ? shell : skin, 0.12).scale.set(0.8, 1, 0.65);
    for (let finger = 0; finger < 3; finger++)
      mesh(
        hand,
        new T.CapsuleGeometry(0.027, 0.07, 3, 6),
        robot ? shell : skin,
        -0.065 + finger * 0.06,
        -0.09,
        0.015,
      );
    sphere(hand, robot ? shell : skin, 0.05, side * -0.1, -0.015, 0.02);
    const hip = new T.Group();
    hip.position.set(side * 0.2, robot ? 0.63 : 1.4, 0);
    root.add(hip);
    legs.push(hip);
    mesh(
      hip,
      new T.CapsuleGeometry(robot ? 0.13 : 0.14, robot ? 0.25 : 0.75, 6, 12),
      robot ? trim : material(palette.trousers),
      0,
      robot ? -0.17 : -0.47,
      0,
    );
    box(
      hip,
      robot ? shell : dark,
      robot ? 0.32 : 0.3,
      0.18,
      0.47,
      0.09,
      0,
      robot ? -0.45 : -1.13,
      0.08,
    );
  }
  root.userData.height = height;
  return { root, head, arms, forearms, hands, legs, mouth, eyes };
}

function object(kind: SceneProp, chapter: ChapterWorld) {
  const root = new T.Group(),
    teal = material(schemes[chapter].trim),
    cream = material("#fff8e6");
  if (kind === "ball" || kind === "fruit") {
    sphere(root, material(kind === "ball" ? "#eab35a" : "#d97c68"), 0.2);
    if (kind === "fruit")
      mesh(
        root,
        new T.CylinderGeometry(0.025, 0.025, 0.12, 6),
        material("#6a7044"),
        0,
        0.2,
      );
    else {
      const ring = mesh(root, new T.TorusGeometry(0.203, 0.011, 6, 24), cream);
      ring.rotation.y = 0.7;
    }
  } else if (kind === "bottle") {
    mesh(root, new T.CylinderGeometry(0.13, 0.13, 0.4, 16), teal);
    mesh(root, new T.CylinderGeometry(0.055, 0.12, 0.11, 16), teal, 0, 0.25);
    mesh(root, new T.CylinderGeometry(0.06, 0.06, 0.09, 12), cream, 0, 0.35);
    mesh(
      root,
      new T.CylinderGeometry(0.133, 0.133, 0.15, 16),
      cream,
      0,
      -0.015,
    );
  } else if (kind === "leaf") {
    const leaf = sphere(root, material("#6dba85"), 0.23);
    leaf.scale.set(0.68, 1.25, 0.15);
    leaf.rotation.z = -0.3;
    const stem = mesh(
      root,
      new T.CapsuleGeometry(0.012, 0.46, 4, 6),
      cream,
      0,
      -0.02,
      0.045,
    );
    stem.rotation.z = -0.3;
  } else {
    box(root, cream, 0.4, 0.48, kind === "book" ? 0.13 : 0.045, 0.025);
    box(root, teal, 0.31, 0.09, 0.02, 0.015, 0, 0.1, 0.08);
    for (let i = 0; i < 3; i++)
      box(root, teal, 0.24, 0.018, 0.02, 0.005, -0.025, -0.02 - i * 0.07, 0.08);
  }
  return root;
}

/** Low-poly articulated meshes rendered only when the narration clock changes. */
export default function ThreeCharacterScene(input: SceneInput) {
  const host = useRef<HTMLDivElement>(null);
  const sceneState = useRef<{
    paint: (state: SceneInput) => void;
    dispose: () => void;
  } | null>(null);
  const latest = useRef(input);
  latest.current = input;
  // Next time a frame may be drawn, and a pending draw of the newest state.
  const pacing = useRef({ gap: 38, last: 0, timer: 0 });
  const [failed, setFailed] = useState(false);
  const { language } = useInterfaceLanguage();
  useEffect(() => {
    if (!host.current) return;
    const element = host.current;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      setFailed(true);
      return;
    }
    // Without a working graphics driver the browser draws 3D on the CPU, so
    // those computers get fewer, smaller frames.
    const gl = renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const software = /swiftshader|llvmpipe|software|basic render/i.test(
      info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "",
    );
    pacing.current.gap = software ? 160 : 38;
    renderer.setPixelRatio(
      software ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.3),
    );
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    element.appendChild(renderer.domElement);
    const world = new T.Scene();
    const camera = new T.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 60);
    camera.position.set(0, 1.4, 20);
    camera.lookAt(0, 0, 0);
    world.add(new T.HemisphereLight(0xfff6e4, 0x7f98ad, 2.6));
    const key = new T.DirectionalLight(0xfff5df, 3.3);
    key.position.set(-4, 8, 8);
    world.add(key);
    const fill = new T.DirectionalLight(0xbadfff, 1.8);
    fill.position.set(5, 3, 5);
    world.add(fill);
    const weave = software ? undefined : fabricTexture();
    const human = character(input.chapter, false, weave),
      robot = character(input.chapter, true);
    world.add(human.root, robot.root);
    let prop = object(input.prop, input.chapter),
      propKind = input.prop;
    world.add(prop);
    const tray = box(world, material("#d8e6dc"), 0.9, 0.1, 0.65, 0.06);
    let viewHeight = 9;
    const point = new T.Vector3();
    function paint(state: SceneInput) {
      const motion = chapterMotion(state.chapter, state.clock, state.duration);
      const tiny = element.clientWidth < 550;
      const base = -viewHeight / 2 + (tiny ? 0.7 : 1.5);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scale = tiny ? 1.8 : 1.48;
      const movement = motion.travel * (1 - motion.returnHome);
      human.root.scale.setScalar(scale);
      robot.root.scale.setScalar(scale);
      human.root.position.set(
        -5.85 + (motion.activeActor === "human" ? movement * 1.2 : 0),
        base,
        motion.activeActor === "human"
          ? Math.sin(motion.phase * Math.PI) * 0.22
          : 0,
      );
      robot.root.position.set(
        5.9 - (motion.activeActor === "robot" ? movement * 1.3 : 0),
        base + 0.1,
        motion.activeActor === "robot"
          ? Math.sin(motion.phase * Math.PI) * 0.28
          : 0,
      );
      human.root.rotation.y = 0.18 + movement * 0.13;
      robot.root.rotation.y = -0.18 - movement * 0.15;
      for (const [rig, which] of [
        [human, "human"],
        [robot, "robot"],
      ] as const) {
        const active = which === motion.activeActor;
        const walking =
          active &&
          ((motion.phase > 0.28 && motion.phase < 0.56) ||
            (motion.phase > 0.8 && motion.phase < 0.98));
        const gait = walking && !reducedMotion ? Math.sin(state.clock / 145) * 0.4 : 0;
        rig.legs[0].rotation.x = gait;
        rig.legs[1].rotation.x = -gait;
        rig.root.position.y += walking
          ? Math.abs(Math.sin(state.clock / 145)) * 0.035
          : 0;
        const inward = which === "human" ? 1 : 0;
        for (let i = 0; i < 2; i++) {
          const side = i === 0 ? -1 : 1;
          rig.arms[i].rotation.set(
            walking && !(active && i === inward) ? gait * (i ? -1 : 1) : 0,
            0,
            side * 0.12,
          );
          rig.forearms[i].rotation.z = 0;
          if (active && i === inward) {
            rig.arms[i].rotation.z = side * motion.reach * 0.95;
            rig.arms[i].rotation.x = -motion.inspect * 0.5;
            rig.forearms[i].rotation.z = side * motion.reach * 0.55;
          } else if (
            state.speaking &&
            state.speaker === which &&
            i === inward
          ) {
            rig.arms[i].rotation.z =
              side * (0.65 + Math.sin(state.clock / 320) * 0.12);
            rig.forearms[i].rotation.z = side * 0.45;
          }
        }
        rig.head.rotation.y =
          which === "human" ? 0.09 + motion.inspect * 0.08 : -0.1;
        rig.head.rotation.z =
          state.speaking && state.speaker === which
            ? Math.sin(state.clock / 480) * 0.025
            : 0;
        rig.mouth.scale.y =
          state.speaking && state.speaker === which
            ? 0.1 + (state.jaw??0) * .86
            : 0.1;
        const blink = !reducedMotion && state.clock % 4100 > 3960 ? 0.12 : 1;
        for (const eye of rig.eyes) eye.scale.y = blink;
      }
      if (state.prop !== propKind) {
        world.remove(prop);
        prop = object(state.prop, state.chapter);
        world.add(prop);
        propKind = state.prop;
      }
      const carrier = motion.activeActor === "human" ? human : robot;
      const hand = carrier.hands[motion.activeActor === "human" ? 1 : 0];
      world.updateMatrixWorld(true);
      const actorSide = motion.activeActor === "human" ? -1 : 1;
      tray.position.set(actorSide * 2.9, base + 2.4, 0.5);
      if (motion.carried) {
        hand.getWorldPosition(point);
        prop.position.copy(point);
        prop.rotation.set(0, -actorSide * 0.2, actorSide * -0.12);
      } else {
        prop.position.set(
          actorSide * (motion.placed ? 2.9 : 4.1),
          base + (motion.placed ? 2.85 : 2.78),
          0.55,
        );
        prop.rotation.set(0, 0.15, 0);
      }
      prop.scale.setScalar(1.45);
      const trayMaterial = tray.material as T.MeshStandardMaterial;
      trayMaterial.color.set(
        state.outcome === undefined
          ? schemes[state.chapter].trim
          : state.outcome
            ? "#78bba4"
            : "#d89480",
      );
      renderer.render(world, camera);
    }
    const resize = () => {
      const width = element.clientWidth,
        height = element.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      viewHeight = (16 * height) / width;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      paint(latest.current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    sceneState.current = {
      paint,
      dispose: () => {
        observer.disconnect();
        world.traverse((node) => {
          if (node instanceof T.Mesh) {
            node.geometry.dispose();
            for (const mat of Array.isArray(node.material)
              ? node.material
              : [node.material])
              mat.dispose();
          }
        });
        weave?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      },
    };
    resize();
    return () => {
      window.clearTimeout(pacing.current.timer);
      pacing.current.timer = 0;
      sceneState.current?.dispose();
      sceneState.current = null;
    };
  }, [input.chapter]);
  useEffect(() => {
    // Drawing the characters is the most expensive part of a lesson. A fast
    // computer draws about 24 times a second; a slow one draws less often, so
    // narration, captions and buttons stay responsive.
    const pace = pacing.current;
    if (pace.timer) return;
    const draw = () => {
      pace.timer = 0;
      const started = performance.now();
      sceneState.current?.paint(latest.current);
      pace.last = started;
    };
    const wait = pace.last + pace.gap - performance.now();
    if (wait <= 0) draw();
    else pace.timer = window.setTimeout(draw, wait);
  }, [
    input.clock,
    input.duration,
    input.speaking,
    input.jaw,
    input.speaker,
    input.prop,
    input.outcome,
    input.chapter,
  ]);
  return (
    <div
      ref={host}
      className="three-character-scene"
      role="img"
      aria-label={
        language === "ur"
          ? "متحرک تھری ڈی رہنما اور پیارا روبو نمونہ اٹھا کر کام دکھا رہے ہیں"
          : "Articulated 3D guide and friendly Robo demonstrate picking up, carrying and placing an example"
      }
    >
      {failed && (
        <p className="three-scene-unavailable">
          {language === "ur"
            ? "اس آلے پر تھری ڈی منظر دستیاب نہیں۔ بیان اور وضاحت جاری ہیں۔"
            : "The 3D scene is unavailable on this device. Narration and explanations continue."}
        </p>
      )}
    </div>
  );
}
