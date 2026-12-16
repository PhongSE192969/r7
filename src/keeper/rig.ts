import { AnimationMixer, AnimationAction, AnimationClip, Object3D, Vector3, MathUtils, LoopOnce } from 'three';
import { CONTACT, END, NET, RADIUS, clipTime, phaseAt, type Shot, type Phase } from './sequence.ts';

const start = new Vector3(0, -1.12, 3.5);
const up = new Vector3(0, 1, 0);
const smooth = MathUtils.smoothstep;
const clamp = (t: number) => MathUtils.clamp(t, 0, 1);
const idle = 'Goalkeeper_Idle';

// Sample an absolute clock. A delayed frame cannot queue or duplicate actions.
export class KeeperRig {
  readonly model: Object3D;
  readonly ball = start.clone();
  readonly contact = new Vector3();
  readonly hip = new Vector3();
  readonly mixer: AnimationMixer;
  readonly clips = new Map<string, AnimationAction>();
  readonly left: Object3D;
  readonly right: Object3D;
  readonly pelvis: Object3D;
  phase: Phase = 'IDLE';
  radius = .235;
  opacity = 1;
  spin = 0;
  private shot: Shot | null = null;
  private scratch = new Vector3();
  private held = new Vector3();
  constructor(root: Object3D, clips: AnimationClip[]) {
    this.model = root;
    this.mixer = new AnimationMixer(root);
    this.left = root.getObjectByName('LeftGrip')!;
    this.right = root.getObjectByName('RightGrip')!;
    this.pelvis = root.getObjectByName('Hips')!;
    for (const clip of clips) {
      const action = this.mixer.clipAction(clip).setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      this.clips.set(clip.name, action);
    }
    this.pose(idle, 0);
  }

  private pose(name: string, time: number, idleWeight = 0, clock = 0) {
    const active = this.clips.get(name)!;
    const breathe = this.clips.get(idle)!;
    for (const a of this.clips.values()) {
      if (a !== active && (a !== breathe || idleWeight === 0) && a.isScheduled()) a.stop();
    }
    const sample = (a: AnimationAction, t: number, weight: number) => {
      a.play();
      a.time = MathUtils.clamp(t, 0, a.getClip().duration);
      a.setEffectiveWeight(weight);
    };
    if (idleWeight > 0) sample(breathe, clock % breathe.getClip().duration, idleWeight);
    sample(active, time, 1 - idleWeight);
    this.mixer.update(0);
    this.model.updateMatrixWorld(true);
    this.hip.setFromMatrixPosition(this.pelvis.matrixWorld);
  }

  // Joint markers are in the padded palms, not at the wrist pivots.
  gloves(out: Vector3) {
    out.setFromMatrixPosition(this.left.matrixWorld);
    this.scratch.setFromMatrixPosition(this.right.matrixWorld);
    out.lerp(this.scratch, .5);
    out.z += .082;
    return out;
  }

  update(now: number, shot: Shot | null) {
    const t = shot ? clipTime(now - shot.start, shot.goal) : -1;
    const clock = now / 1000;
    const center = shot?.target.save === 'Save_Center' && !shot.goal;
    this.phase = phaseAt(t, !!shot?.goal, center);
    if (!shot || this.phase === 'IDLE') {
      this.pose(idle, clock % this.clips.get(idle)!.getClip().duration);
      this.ball.copy(start);
      this.spin = 0;
      this.radius = .235;
      this.opacity = 1;
      // A frame timestamp can precede the input event by a few milliseconds.
      // Leave contact uninitialized until the first active frame.
      this.shot = null;
      return;
    }
    const { target, goal } = shot;
    const leftDive = goal ? target.x > 0 : target.x < 0;
    const dive = goal ? (leftDive ? 'Failed_Save_Left' : 'Failed_Save') : target.save;
    if (this.shot !== shot) {
      this.shot = shot;
      if (goal) this.contact.set(target.x, target.y, -.2);
      else {
        this.pose(dive, CONTACT);
        this.gloves(this.contact);
      }
    }

    // Save and recovery clips share a baked boundary pose. Only idle needs a fade.
    if (this.phase === 'RECOVERY') {
      const recovery = center ? 'Recovery_Center' : leftDive ? 'Recovery_Left' : 'Recovery';
      const begin = center ? .925 : .73;
      const ratio = clamp((t - begin) / (END - begin));
      this.pose(recovery, ratio * this.clips.get(recovery)!.getClip().duration,
        smooth(ratio, .73, 1), clock);
    } else if (center && t >= CONTACT) {
      this.pose('Catch_Ball', Math.min(.38, t - CONTACT));
    } else {
      this.pose(dive, t <= CONTACT ? t : CONTACT + (t - CONTACT) * .31 / .27,
        1 - smooth(t, 0, .104), clock);
    }

    const hit = goal ? NET : CONTACT;
    const u = clamp((t - .035) / (hit - .035));
    const travel = 1 - Math.pow(1 - u, 1.18);
    this.opacity = 1 - smooth(t, 1.01, 1.17);
    this.radius = MathUtils.lerp(.235, RADIUS, travel);
    this.spin = travel * 8.4;
    this.ball.lerpVectors(start, this.contact, travel);
    this.ball.addScaledVector(up, 1.22 * u * (1 - u));
    if (t > hit) {
      const dt = t - hit;
      if (goal) {
        this.ball.z -= .7 * smooth(dt, 0, .13);
        this.ball.x *= 1 + .056 * Math.sin(Math.min(dt * 14, Math.PI));
        this.ball.y = Math.max(.14, this.ball.y - 5 * dt * dt);
        this.radius -= .012 * smooth(dt, 0, .18);
      } else if (center) {
        // Follow the two palms down to the chest. Release as the hands separate.
        this.gloves(this.held);
        this.ball.copy(this.held);
        this.opacity = 1 - smooth(t, .88, .966);
      } else {
        this.ball.x += Math.sign(target.x) * dt * 6.7;
        this.ball.y += dt * (target.y < .8 ? 2.8 : 2.15) - 4.9 * dt * dt;
        this.ball.z += dt * 3.5;
        this.spin += dt * 13;
        this.radius += dt * .092;
      }
    }
    const reset = smooth(t, 1.17, END);
    if (reset > 0) {
      this.opacity = reset;
      this.ball.copy(start);
      this.radius = .235;
      this.spin = 0;
    }
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.model);
    this.clips.clear();
  }
}
