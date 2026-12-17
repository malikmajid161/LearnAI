// Original lightweight 3D classroom, rigs and props. All movement reads the Stage world clock. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import computerObjects from "./assets/computer-objects.webp";
import { Classroom, type ClassroomProps } from "./Classroom";
import { actorHand } from "./world";
import { mouthShape } from "./speech-motion";
import { V, connect, createCharacter, type Rig } from "./character-rig";

function createProp(asset: string, onLoad: () => void) {
  const group = new THREE.Group();
  const texture = new THREE.TextureLoader().load(computerObjects, onLoad);
  texture.colorSpace = THREE.SRGBColorSpace;
  const column = asset.includes("mouse")
    ? 2
    : /plastic|compact|new-b/.test(asset)
      ? 1
      : 0;
  texture.repeat.set(1 / 3, 1);
  texture.offset.set(column / 3, 0);
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.58),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.03,
      side: THREE.DoubleSide,
    }),
  );
  group.add(photo);
  return group;
}
export function LearningRoom3D(
  props: ClassroomProps & { showEvidence?: boolean },
) {
  const host = useRef<HTMLDivElement>(null),
    latest = useRef(props),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    latest.current = props;
  }, [props]);
  useEffect(() => {
    if (!host.current) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setFailed(true);
      return;
    }
    const mount = host.current,
      scene = new THREE.Scene();
    renderer.setClearColor(0x000000, 0);
    // Eye-level projection keeps feet on the floor of the illustrated room.
    const camera = new THREE.OrthographicCamera(-4, 4, 4, -1, 0.1, 60);
    camera.position.set(0, 1.5, 12);
    camera.lookAt(0, 1.5, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xfff7df, 0x8aacba, 1.6));
    const sun = new THREE.DirectionalLight(0xffedcf, 2.4);
    sun.position.set(-3, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -6;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.ShadowMaterial({ opacity: 0.13 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const rigs = new Map<string, Rig>(),
      objects = new Map<string, THREE.Group>();
    const resize = () => {
      const width = mount.clientWidth,
        height = mount.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      const halfHeight = 2.5;
      const halfWidth = (halfHeight * width) / height;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();
    let frame = 0;
    let lastProps: typeof props | undefined;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const state = latest.current.state;
      // Audio cues and student changes can arrive while the scene clock is paused.
      if (lastProps === latest.current) return;
      lastProps = latest.current;
      for (const actor of state.actors) {
        let rig = rigs.get(actor.id);
        if (!rig) {
          rig = createCharacter(actor.rig);
          rigs.set(actor.id, rig);
          scene.add(rig.root);
        }
        rig.root.visible =
          !actor.hidden && actor.at.x >= -3 && actor.at.x <= 103;
        const scale =
          actor.rig === "student" ? 0.87 : actor.rig === "robot" ? 0.91 : 1;
        rig.root.scale.setScalar(scale);
        rig.root.position.set(
          (actor.at.x - 50) * 0.1,
          0.02,
          (actor.at.y - 82) * 0.065 + 1.4,
        );
        const phase = actor.tween
            ? Math.max(
                0,
                Math.min(
                  1,
                  (state.clock - actor.tween.start) / actor.tween.duration,
                ),
              )
            : 0,
          walk = actor.tween ? Math.sin(Math.PI * phase) : 0,
          cycle = Math.sin((state.clock - actor.since) / 110);
        const motion = latest.current.reduceMotion ? 0 : 1;
        // Forward/back gait around hip joints, rather than sliding legs sideways.
        rig.leftLeg.rotation.x = cycle * 0.36 * walk * motion;
        rig.rightLeg.rotation.x = -cycle * 0.36 * walk * motion;
        rig.root.position.y += Math.abs(cycle) * 0.025 * walk * motion;
        const leftPalm = V(-0.37, 0.91, 0.13 + cycle * 0.18 * walk * motion);
        const leftElbow = V(-0.39, 1.13, 0.03 + cycle * 0.09 * walk * motion);
        connect(rig.leftUpper, V(-0.28, 1.38, 0), leftElbow);
        connect(rig.leftLower, leftElbow, leftPalm);
        rig.leftHand.position.copy(leftPalm);
        rig.head.rotation.z =
          actor.move === "react"
            ? Math.sin((state.clock - actor.since) / 180) * 0.07
            : 0;
        rig.eyes.scale.y =
          (state.clock + (actor.rig === "student" ? 600 : 0)) % 4200 > 4090
            ? 0.13
            : 1;
        const speaking =
          latest.current.speaking && latest.current.speaker === actor.id;
        const mouth = mouthShape(speaking ? latest.current.mouth : "rest");
        rig.mouth.scale.set(mouth.width, mouth.height, 0.027);
        const hand = actorHand(actor),
          activeHand = Boolean(
            actor.hand || state.props.some((p) => p.heldBy === actor.id),
          ),
          target = activeHand
            ? V(
                ((hand.x - actor.at.x) * 0.1) / scale,
                ((actor.at.y - hand.y) * 0.12) / scale,
                0.08,
              )
            : V(0.38, 0.93, 0.12),
          shoulder = V(0.28, 1.38, 0),
          mid = shoulder.clone().add(target).multiplyScalar(0.5);
        mid.z += 0.2;
        connect(rig.upper, shoulder, mid);
        connect(rig.lower, mid, target);
        rig.hand.position.copy(target);
      }
      for (const prop of state.props) {
        let item = objects.get(prop.id);
        if (!item) {
          item = createProp(prop.asset, () => renderer.render(scene, camera));
          item.scale.setScalar(1.4);
          objects.set(prop.id, item);
          scene.add(item);
        }
        item.visible = !prop.hidden;
        const owner = state.actors.find((a) => a.id === prop.heldBy);
        if (owner) {
          const hand = actorHand(owner);
          item.position.set(
            (hand.x - 50) * 0.1,
            (owner.at.y - hand.y) * 0.12 + 0.02,
            (owner.at.y - 82) * 0.065 + 1.48,
          );
        } else
          item.position.set(
            (prop.at.x - 50) * 0.1,
            Math.max(0.12, (82 - prop.at.y) * 0.09),
            0.45,
          );
      }
      renderer.render(scene, camera);
    };
    draw();
    const lost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      const geometries = new Set<THREE.BufferGeometry>(),
        materials = new Set<THREE.Material>();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          geometries.add(o.geometry);
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
            materials.add(m),
          );
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        if (m instanceof THREE.MeshBasicMaterial) m.map?.dispose();
        m.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  if (failed) return <Classroom {...props} />;
  return (
    <div className="learning-room-3d">
      <div
        ref={host}
        className="learning-room-canvas"
        role="img"
        aria-label={props.title}
      />
      <div className="room-character-labels">
        {props.state.actors
          .filter((a) => !a.hidden && a.at.x >= 0 && a.at.x <= 100)
          .map((a) => (
            <span key={a.id}>{props.labels[a.id]}</span>
          ))}
      </div>
      {props.showEvidence && props.board && (
        <svg
          className="room-evidence"
          viewBox="235 72 550 245"
          role="img"
          aria-label={props.title}
        >
          <rect
            x="235"
            y="72"
            width="550"
            height="245"
            rx="16"
            fill="#244d56"
          />
          {props.board}
        </svg>
      )}
    </div>
  );
}
