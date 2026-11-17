import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { FOV_DEGREES, type CameraPose } from './camera';
import { cameraFor } from './cameraFor';
import { sceneClock } from './clock';
import { registerDebug } from './debug';
import { clampDelta } from './firing';
import { getSceneState, sceneIsStill } from './store';

const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);
/** How quickly the camera catches up with where the story wants it. */
const FOLLOW_RATE = 4.5;

function clonePose(pose: CameraPose): CameraPose {
  return { position: { ...pose.position }, target: { ...pose.target } };
}

/**
 * Moves the camera toward the pose the scene state asks for. Under reduced
 * motion it jumps straight there instead of easing.
 */
export default function CameraRig() {
  const { camera, size } = useThree();
  const current = useRef<CameraPose | null>(null);
  const gap = useRef(0);

  useEffect(() => {
    registerDebug({ cameraGap: () => gap.current });
  }, []);

  useFrame((_, delta) => {
    const aspect = size.width / size.height;
    const state = getSceneState();
    const goal = cameraFor(state, aspect);
    if (!current.current || sceneIsStill()) {
      current.current = clonePose(goal);
    } else {
      const k = 1 - Math.exp(-clampDelta(delta) * FOLLOW_RATE);
      const pose = current.current;
      pose.position.x += (goal.position.x - pose.position.x) * k;
      pose.position.y += (goal.position.y - pose.position.y) * k;
      pose.position.z += (goal.position.z - pose.position.z) * k;
      pose.target.x += (goal.target.x - pose.target.x) * k;
      pose.target.y += (goal.target.y - pose.target.y) * k;
      pose.target.z += (goal.target.z - pose.target.z) * k;
    }
    const pose = current.current;
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.target.x, pose.target.y, pose.target.z);

    gap.current = Math.hypot(
      goal.position.x - pose.position.x,
      goal.position.y - pose.position.y,
      goal.position.z - pose.position.z,
    );
    sceneClock.focusX = pose.target.x;
    sceneClock.focusY = pose.target.y;
    sceneClock.viewHeight = 2 * pose.position.z * HALF_FOV_TAN;
    sceneClock.viewWidth = sceneClock.viewHeight * aspect;
  }, -1);

  return null;
}
