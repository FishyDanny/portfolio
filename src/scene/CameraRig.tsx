import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { FOV_DEGREES } from './camera';
import { backdropPose } from './cameraFor';
import { sceneClock } from './clock';

const HALF_FOV_TAN = Math.tan(((FOV_DEGREES / 2) * Math.PI) / 180);

/** Holds the camera on the backdrop pose, which changes only when the viewport does. */
export default function CameraRig() {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    const pose = backdropPose(aspect);
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.target.x, pose.target.y, pose.target.z);
    sceneClock.focusX = pose.target.x;
    sceneClock.focusY = pose.target.y;
    sceneClock.viewHeight = 2 * pose.position.z * HALF_FOV_TAN;
    sceneClock.viewWidth = sceneClock.viewHeight * aspect;
  }, [camera, size]);

  return null;
}
