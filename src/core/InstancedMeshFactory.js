import * as THREE from "three";

export class InstancedMeshFactory {
  static create({ geometry, material, transforms, castShadow = true, receiveShadow = true, name = "InstancedSet" }) {
    const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const rotation = new THREE.Euler();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    transforms.forEach((transform, index) => {
      if (transform instanceof THREE.Matrix4) {
        matrix.copy(transform);
      } else {
        position.fromArray(transform.position ?? [0, 0, 0]);
        rotation.fromArray([...(transform.rotation ?? [0, 0, 0]), "XYZ"]);
        quaternion.setFromEuler(rotation);
        const rawScale = transform.scale ?? [1, 1, 1];
        if (typeof rawScale === "number") scale.setScalar(rawScale);
        else scale.fromArray(rawScale);
        matrix.compose(position, quaternion, scale);
      }
      mesh.setMatrixAt(index, matrix);
      if (transform.color) mesh.setColorAt(index, new THREE.Color(transform.color));
    });

    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.name = name;
    mesh.computeBoundingSphere();
    return mesh;
  }
}
