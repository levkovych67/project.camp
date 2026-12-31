// src/widgets/Stage3D/ink.ts
// Чорнильний контур 3D-моделей, щоб сцени були намальовані тією самою лінією, що й вепр. Прийом «вивернутої
// оболонки»: поруч із кожним тілом стоїть його копія, роздута вздовж нормалей і видима лише зсередини.
import { BackSide, Mesh, MeshStandardMaterial, ShaderMaterial } from 'three';
import type { BufferGeometry, Object3D } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const MIN_RADIUS = 0.05; // дрібніші деталі (очі, іскри) контур перетворив би на чорні цятки

const material = (width: number) =>
  new ShaderMaterial({
    side: BackSide,
    uniforms: { width: { value: width } },
    vertexShader: `
      uniform float width;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        view.xyz += normalize(normalMatrix * normal) * width;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: 'void main() { gl_FragColor = vec4(0.082, 0.071, 0.075, 1.0); }',
  });

/** Спільні нормалі на ребрах: інакше оболонка коробки розпадається на окремі грані */
const hullOf = (geometry: BufferGeometry): BufferGeometry => {
  const bare = geometry.clone();
  Object.keys(bare.attributes).forEach((name) => name !== 'position' && bare.deleteAttribute(name));
  const hull = mergeVertices(bare, 1e-4);
  hull.computeVertexNormals();
  bare.dispose();
  return hull;
};

/** Обводить усі непрозорі тіла групи; повертає функцію, що прибирає контур */
export const inkOutline = (root: Object3D, width: number): (() => void) => {
  const ink = material(width);
  const hulls: Mesh[] = [];
  root.updateWorldMatrix(true, true);
  root.traverse((node) => {
    if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
    const { transparent, emissiveIntensity } = node.material;
    // Плоскі полотнища (прапор) рухають свої вершини щокадру, копія б відстала
    if (transparent || emissiveIntensity > 0 || node.geometry.type === 'PlaneGeometry') return;
    node.geometry.computeBoundingSphere();
    if ((node.geometry.boundingSphere?.radius ?? 0) * node.matrixWorld.getMaxScaleOnAxis() < MIN_RADIUS) return;
    const hull = new Mesh(hullOf(node.geometry), ink);
    hull.raycast = () => {};
    hulls.push(hull);
    hull.userData.host = node;
  });
  hulls.forEach((hull) => (hull.userData.host as Mesh).add(hull));
  return () => {
    hulls.forEach((hull) => {
      hull.removeFromParent();
      hull.geometry.dispose();
    });
    ink.dispose();
  };
};
