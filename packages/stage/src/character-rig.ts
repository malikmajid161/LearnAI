// Original procedural 3D cast. Geometry and joints only; no image slices. Owner: Majid.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const palette = {
  skin: 0xdca780,
  hair: 0x253746,
  navy: 0x244f62,
  amber: 0xffbb35,
  mint: 0x149f9a,
  cream: 0xfff6df,
};
export type Rig = {
  root: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftUpper: THREE.Mesh;
  leftLower: THREE.Mesh;
  leftHand: THREE.Mesh;
  upper: THREE.Mesh;
  lower: THREE.Mesh;
  hand: THREE.Mesh;
  mouth: THREE.Mesh;
  eyes: THREE.Group;
};
function material(color: number) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.04,
  });
}
function solid(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: number,
  position: THREE.Vector3,
  scale = V(1, 1, 1),
) {
  const mesh = new THREE.Mesh(geometry, material(color));
  mesh.position.copy(position);
  mesh.scale.copy(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const ball = (
  parent: THREE.Object3D,
  color: number,
  pos: THREE.Vector3,
  scale: THREE.Vector3,
) => solid(parent, new THREE.SphereGeometry(1, 20, 14), color, pos, scale);
const box = (
  parent: THREE.Object3D,
  color: number,
  pos: THREE.Vector3,
  scale: THREE.Vector3,
) => solid(parent, new RoundedBoxGeometry(1, 1, 1, 3, 0.12), color, pos, scale);
function limb(parent: THREE.Object3D, color: number) {
  return solid(parent, new THREE.CapsuleGeometry(0.075, 1, 4, 8), color, V());
}
export function connect(
  mesh: THREE.Mesh,
  from: THREE.Vector3,
  to: THREE.Vector3,
) {
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    V(0, 1, 0),
    to.clone().sub(from).normalize(),
  );
  mesh.scale.y = Math.max(0.01, from.distanceTo(to) / 1.15);
}
export function createCharacter(kind: string): Rig {
  const root = new THREE.Group(),
    robot = kind === "robot",
    teacher = kind === "teacher",
    shirt = robot ? palette.mint : teacher ? 0xf0e4cd : palette.amber;
  const leftLeg = new THREE.Group(),
    rightLeg = new THREE.Group();
  [leftLeg, rightLeg].forEach((leg, i) => {
    leg.position.set(i ? 0.13 : -0.13, 0.73, 0);
    root.add(leg);
    solid(
      leg,
      new THREE.CapsuleGeometry(0.09, 0.4, 4, 10),
      palette.navy,
      V(0, -0.27, 0),
    );
    ball(leg, 0x213a45, V(0, -0.63, 0.075), V(0.13, 0.09, 0.22));
  });
  // Continuous rounded torso, modelled in geometry rather than a clipped image.
  box(root, shirt, V(0, 1.12, 0), V(0.57, 0.72, 0.38));
  if (teacher) {
    box(root, palette.cream, V(0, 0.76, 0), V(0.59, 0.42, 0.37));
    [-1, 1].forEach((side) => {
      box(root, 0x147e80, V(side * 0.155, 1.16, 0.19), V(0.25, 0.61, 0.055));
      box(root, 0x11696d, V(side * 0.155, 1.16, -0.18), V(0.25, 0.61, 0.045));
    });
    for (let i = 0; i < 4; i++)
      ball(
        root,
        0xe5b95f,
        V(0.025, 1.34 - i * 0.12, 0.235),
        V(0.015, 0.015, 0.01),
      );
  } else if (robot) {
    box(root, palette.cream, V(0, 1.12, 0.17), V(0.43, 0.5, 0.12));
    ball(root, 0x67fff0, V(0, 1.25, 0.25), V(0.055, 0.055, 0.02));
  } else {
    box(root, 0xe8a321, V(0, 0.8, 0), V(0.58, 0.07, 0.39));
    box(root, 0xf4d275, V(0, 1.43, 0.06), V(0.18, 0.06, 0.26));
  }
  solid(
    root,
    new THREE.CylinderGeometry(0.09, 0.1, 0.2, 12),
    robot ? 0x5c8587 : palette.skin,
    V(0, 1.57, 0),
  );
  const head = new THREE.Group();
  head.position.set(0, robot ? 1.9 : 1.78, 0.02);
  if (!robot) head.scale.setScalar(0.72);
  root.add(head);
  if (robot) {
    box(head, palette.cream, V(), V(0.8, 0.65, 0.53));
    box(head, 0x163942, V(0, 0.03, 0.27), V(0.67, 0.43, 0.07));
    [-1, 1].forEach((side) =>
      ball(head, palette.mint, V(side * 0.42, 0, 0), V(0.06, 0.18, 0.18)),
    );
    solid(
      head,
      new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8),
      0x5f8e91,
      V(0, 0.4, 0),
    );
    ball(head, palette.amber, V(0, 0.51, 0), V(0.07, 0.07, 0.07));
  } else {
    ball(head, palette.skin, V(), V(0.34, 0.4, 0.31));
    ball(head, palette.skin, V(0, -0.17, 0.035), V(0.27, 0.23, 0.28));
    if (teacher) {
      const jaw = new THREE.CatmullRomCurve3([
        V(-0.26, -0.12, 0.19),
        V(-0.21, -0.25, 0.22),
        V(0, -0.33, 0.23),
        V(0.21, -0.25, 0.22),
        V(0.26, -0.12, 0.19),
      ]);
      solid(
        head,
        new THREE.TubeGeometry(jaw, 20, 0.025, 6, false),
        0x453a32,
        V(),
      );
    }
    ball(head, palette.hair, V(0, 0.2, -0.04), V(0.355, 0.23, 0.31));
    ball(head, palette.hair, V(-0.18, 0.27, 0.22), V(0.26, 0.16, 0.16));
    [-1, 1].forEach((side) =>
      ball(head, palette.skin, V(side * 0.335, -0.01, 0), V(0.075, 0.12, 0.07)),
    );
    ball(head, 0xdeaa84, V(0.015, -0.04, 0.35), V(0.065, 0.075, 0.06));
  }
  const eyes = new THREE.Group();
  head.add(eyes);
  [-0.145, 0.145].forEach((x) => {
    if (!robot) ball(eyes, 0xfffcf2, V(x, 0.025, 0.31), V(0.075, 0.085, 0.04));
    ball(
      eyes,
      robot ? 0xc8ffe7 : 0x293f4c,
      V(x + 0.012, 0.02, robot ? 0.3 : 0.35),
      V(robot ? 0.045 : 0.034, robot ? 0.059 : 0.047, 0.024),
    );
    ball(
      eyes,
      0xffffff,
      V(x + 0.022, 0.055, robot ? 0.322 : 0.37),
      V(0.014, 0.016, 0.009),
    );
    if (!robot) {
      const brow = box(
        head,
        palette.hair,
        V(x, 0.15, 0.307),
        V(0.15, 0.025, 0.035),
      );
      brow.rotation.z = x < 0 ? 0.08 : -0.08;
    }
  });
  const mouth = ball(
    head,
    robot ? 0x2a655c : 0x8c5140,
    V(0, -0.18, 0.322),
    V(0.075, 0.02, 0.027),
  );
  const leftShoulder = V(-0.28, 1.38, 0),
    leftElbow = V(-0.39, 1.13, 0.03),
    leftHand = V(-0.37, 0.91, 0.13);
  const leftUpper = limb(root, shirt);
  const leftLower = limb(root, robot ? 0x7bc8b8 : palette.skin);
  const leftPalm = ball(
    root,
    robot ? 0x8fd8c5 : palette.skin,
    leftHand,
    V(0.085, 0.095, 0.08),
  );
  connect(leftUpper, leftShoulder, leftElbow);
  connect(leftLower, leftElbow, leftHand);
  const upper = limb(root, shirt),
    lower = limb(root, robot ? 0x7bc8b8 : palette.skin),
    hand = ball(
      root,
      robot ? 0x8fd8c5 : palette.skin,
      V(),
      V(0.085, 0.095, 0.08),
    );
  root.name = `character-${kind}`;
  head.name = "head";
  leftLeg.name = "hip-left";
  rightLeg.name = "hip-right";
  mouth.name = "speech-mouth";
  return {
    root,
    head,
    leftLeg,
    rightLeg,
    leftUpper,
    leftLower,
    leftHand: leftPalm,
    upper,
    lower,
    hand,
    mouth,
    eyes,
  };
}
