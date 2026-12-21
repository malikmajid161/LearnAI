import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { connect, createCharacter, V } from "../src/character-rig";

describe("original 3D cast", () => {
  for (const kind of ["teacher", "student", "robot"]) {
    it(`${kind} has finite model geometry and attached speech/hip joints`, () => {
      const rig = createCharacter(kind);
      expect(rig.head.parent).toBe(rig.root);
      expect(rig.mouth.parent).toBe(rig.head);
      expect(rig.leftLeg.parent).toBe(rig.root);
      expect(rig.rightLeg.parent).toBe(rig.root);
      let vertices = 0;
      rig.root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const positions = object.geometry.getAttribute("position");
        vertices += positions.count;
        expect(Array.from(positions.array).every(Number.isFinite)).toBe(true);
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) {
          expect((material as THREE.MeshStandardMaterial).map).toBeNull();
          material.dispose();
        }
        object.geometry.dispose();
      });
      expect(vertices).toBeGreaterThan(0);
    });
  }
  it("keeps a reaching arm centred on its shoulder and wrist", () => {
    const rig = createCharacter("teacher");
    connect(rig.upper, V(0, 1, 0), V(1, 2, 0));
    expect(rig.upper.position.toArray()).toEqual([0.5, 1.5, 0]);
    const axis = V(0, 1, 0).applyQuaternion(rig.upper.quaternion);
    expect(axis.distanceTo(V(1, 1, 0).normalize())).toBeLessThan(1e-6);
  });
});
