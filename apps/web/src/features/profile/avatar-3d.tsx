'use client';

import { useGLTF } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { HAIR_COLOURS, SKIN_TONES, type Outfit } from '@hunch/scoring';
import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { cn } from '@/lib/cn';
import { BOOTS, topStyle, type AvatarCrop } from './avatar-figure';

/**
 * The 3D player, from the rigged model in public/models. Each piece of the outfit is its
 * own mesh in the file, found by its material name, so swapping a top or boots is only a
 * matter of showing one mesh and recolouring it. Accessories and backdrops are not in the
 * model yet and are not drawn here.
 */

const MODEL_URL = '/models/avatar.glb';

const DEFAULT_SKIN = '#c98a5e';
const DEFAULT_HAIR = '#1a1412';
const DEFAULT_BOOT = '#1b1b1b';

// Material names as exported in avatar.glb.
const SKIN_PREFIX = 'Std_Skin';
const TOP_MATERIAL = 'T_shirt';
const SHORTS_MATERIAL = 'Classic_Shorts';
const BOOTS_MATERIAL = 'Boots';
const HAIR_MATERIAL = 'embed_hair_male';

/** Each copy gets its own materials, so recolouring one avatar never changes another. */
const useAvatarScene = (): THREE.Object3D => {
  const { scene } = useGLTF(MODEL_URL);
  return useMemo(() => {
    const copy = clone(scene);
    copy.traverse((node) => {
      if (node instanceof THREE.Mesh && !Array.isArray(node.material)) {
        node.material = node.material.clone();
      }
    });
    return copy;
  }, [scene]);
};

const paint = (scene: THREE.Object3D, outfit: Outfit, clubColour: string): void => {
  const skin = SKIN_TONES.find((tone) => tone.id === outfit.skin)?.colour ?? DEFAULT_SKIN;
  const hair = HAIR_COLOURS.find((colour) => colour.id === outfit.hairColour)?.colour ?? DEFAULT_HAIR;
  const shirt = topStyle(outfit.top, clubColour).base;
  const boots = BOOTS[outfit.boots]?.base ?? DEFAULT_BOOT;

  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const material = node.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;

    if (material.name.startsWith(SKIN_PREFIX)) material.color.set(skin);
    if (material.name === HAIR_MATERIAL) {
      material.color.set(hair);
      node.visible = outfit.hair !== 'hs-bald';
    }
    if (material.name === TOP_MATERIAL) material.color.set(shirt);
    if (material.name === SHORTS_MATERIAL) material.color.set(clubColour);
    if (material.name === BOOTS_MATERIAL) material.color.set(boots);
  });
};

/** Moves the camera to show the whole figure, or just the head for small previews. */
const frame = (scene: THREE.Object3D, camera: THREE.Camera, crop: AvatarCrop): void => {
  if (!(camera instanceof THREE.PerspectiveCamera)) return;
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const headOnly = crop === 'head';
  const focusY = headOnly ? box.max.y - size.y * 0.12 : centre.y;
  const visibleHeight = headOnly ? size.y * 0.3 : size.y * 1.1;
  const distance = visibleHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  camera.position.set(centre.x, focusY, centre.z + distance);
  camera.lookAt(centre.x, focusY, centre.z);
};

type AvatarModelProps = {
  readonly outfit: Outfit;
  readonly clubColour: string;
  readonly crop: AvatarCrop;
};

const AvatarModel = ({ outfit, clubColour, crop }: AvatarModelProps) => {
  const scene = useAvatarScene();
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    paint(scene, outfit, clubColour);
    frame(scene, camera, crop);
    invalidate();
  }, [scene, camera, invalidate, outfit, clubColour, crop]);

  return <primitive object={scene} />;
};

type Avatar3DProps = AvatarModelProps & {
  readonly className?: string;
};

export const Avatar3D = ({ outfit, clubColour, crop = 'full', className }: Avatar3DProps) => (
  <div aria-hidden="true" className={cn('block', className)}>
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 30, near: 0.01, far: 100 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={1.4} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <Suspense fallback={null}>
        <AvatarModel outfit={outfit} clubColour={clubColour} crop={crop} />
      </Suspense>
    </Canvas>
  </div>
);
