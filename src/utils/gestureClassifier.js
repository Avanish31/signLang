export const SUPPORTED_GESTURES = [
  { label: 'Hello', description: 'Open palm (all fingers extended)' },
  { label: 'Good', description: 'Thumbs up' },
  { label: 'No', description: 'Closed fist' },
  { label: 'Question', description: 'Index finger raised' },
  { label: 'Repeat', description: 'Two fingers (V-sign)' },
  { label: 'I understand', description: 'OK sign (thumb & index pinched)' },
  { label: 'I love you', description: 'ASL ILY (thumb, index & pinky extended)' },
];

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function isFingerExtended(wrist, pip, tip) {
  return distance(wrist, tip) > distance(wrist, pip) * 1.12;
}

function isFingerCurled(wrist, pip, tip) {
  return distance(wrist, tip) < distance(wrist, pip) * 1.06;
}

/**
 * Classify 21 MediaPipe hand landmarks into one of 7 classroom gestures.
 * Returns the gesture label string, or null if no known gesture matches.
 */
export function classifyHandGesture(keypoints) {
  if (!Array.isArray(keypoints) || keypoints.length < 21) {
    return null;
  }

  const wrist = keypoints[0];
  const thumbMcp = keypoints[2];
  const thumbIp = keypoints[3];
  const thumbTip = keypoints[4];

  const indexMcp = keypoints[5];
  const indexPip = keypoints[6];
  const indexTip = keypoints[8];

  const middleMcp = keypoints[9];
  const middlePip = keypoints[10];
  const middleTip = keypoints[12];

  const ringPip = keypoints[14];
  const ringTip = keypoints[16];

  const pinkyMcp = keypoints[17];
  const pinkyPip = keypoints[18];
  const pinkyTip = keypoints[20];

  const palmSize = distance(wrist, middleMcp);
  if (palmSize < 1) return null;

  const indexExt = isFingerExtended(wrist, indexPip, indexTip);
  const middleExt = isFingerExtended(wrist, middlePip, middleTip);
  const ringExt = isFingerExtended(wrist, ringPip, ringTip);
  const pinkyExt = isFingerExtended(wrist, pinkyPip, pinkyTip);

  const indexCurled = isFingerCurled(wrist, indexPip, indexTip);
  const middleCurled = isFingerCurled(wrist, middlePip, middleTip);
  const ringCurled = isFingerCurled(wrist, ringPip, ringTip);
  const pinkyCurled = isFingerCurled(wrist, pinkyPip, pinkyTip);

  const thumbExt =
    distance(pinkyMcp, thumbTip) > distance(pinkyMcp, thumbIp) * 1.12 &&
    distance(indexMcp, thumbTip) > palmSize * 0.45;

  // 1. I understand (OK sign: thumb & index pinched, other 3 fingers extended)
  const thumbIndexDist = distance(thumbTip, indexTip);
  if (thumbIndexDist < palmSize * 0.42 && middleExt && ringExt && pinkyExt) {
    return 'I understand';
  }

  // 2. Hello (Open palm: all 5 digits extended)
  if (thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    return 'Hello';
  }

  // 3. I love you (ASL ILY: thumb, index, and pinky extended; middle & ring curled)
  if (thumbExt && indexExt && pinkyExt && middleCurled && ringCurled) {
    return 'I love you';
  }

  // 4. Repeat (Two fingers / V-sign: index & middle extended, ring & pinky curled)
  if (indexExt && middleExt && ringCurled && pinkyCurled) {
    return 'Repeat';
  }

  // 5. Question (Index finger raised: index extended, middle/ring/pinky curled)
  if (indexExt && middleCurled && ringCurled && pinkyCurled) {
    return 'Question';
  }

  // 6. Good (Thumbs up: thumb pointing upward above thumb MCP and index MCP, 4 fingers curled)
  const isThumbUp =
    thumbTip.y < thumbMcp.y - palmSize * 0.25 &&
    thumbTip.y < indexMcp.y - palmSize * 0.1 &&
    distance(wrist, thumbTip) > palmSize * 0.85;
  if (isThumbUp && indexCurled && middleCurled && ringCurled && pinkyCurled) {
    return 'Good';
  }

  // 7. No (Closed fist: all 4 fingers curled and not a thumbs-up)
  if (indexCurled && middleCurled && ringCurled && pinkyCurled && !isThumbUp) {
    return 'No';
  }

  return null;
}
