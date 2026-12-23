import {
  Color, DirectionalLight, HemisphereLight, MathUtils, Mesh, MeshStandardMaterial,
  OrthographicCamera, Scene, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function mountWolf(link: HTMLAnchorElement, silver: boolean, signal: AbortSignal) {
  if (signal.aborted) return;
  const host = link.querySelector<HTMLElement>(".wolf-mark")!;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(192, 192, false);

  const scene = new Scene();
  const camera = new OrthographicCamera(-27, 27, 27, -27, .1, 200);
  camera.position.z = 90;
  const key = new DirectionalLight(0xfffaff, 2.25);
  key.position.set(-3, 4, 3);
  const rim = new DirectionalLight(0x6484ff, 3.2);
  rim.position.set(3, 1, -2);
  scene.add(key, rim, new HemisphereLight(0xf4f7ff, 0x9099ca, 1.75));

  let frame = 0, timer = 0;
  const materials = new Set<MeshStandardMaterial>();
  const stop = () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    frame = 0;
  };
  function dispose() {
    stop();
    canvas.remove();
    scene.traverse(node => {
      if (node instanceof Mesh) node.geometry.dispose();
    });
    materials.forEach(material => material.dispose());
    renderer.dispose();
  }
  signal.addEventListener("abort", dispose, { once: true });
  const { scene: model } = await new GLTFLoader().loadAsync("/wolf.glb");
  scene.add(model);
  const ears = [model.getObjectByName("EarL")!, model.getObjectByName("EarR")!];
  model.traverse(node => {
    if (node instanceof Mesh) materials.add(node.material);
  });
  if (signal.aborted) {
    dispose();
    return;
  }

  // Keep the same facets legible on the near-black footer.
  const silverTints: Record<string, number> = {
    Onyx: 0x68728c, Graphite: 0xb6c2d6, Gunmetal: 0xdde5fb,
    Ridge: 0xffffff, Ink: 0x8996b5, Eyes: 0x284fff, Porcelain: 0x25334a,
  };
  for (const material of materials) {
    if (silver && silverTints[material.name]) material.color.setHex(silverTints[material.name]);
  }
  const eyes = [...materials].find(material => material.name === "Eyes")!;
  const neutral = eyes.color.clone();
  const alert = new Color(silver ? 0x61eeff : 0x376aff);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  let visible = false, hovering = false, focused = false;
  let pointerX = 0, pointerY = 0;
  let start = 0, last = 0, perk = -2000, glance = -2000;
  let yaw = 0, pitch = 0, tilt = 0;
  let direction = 1;

  function schedule() {
    window.clearTimeout(timer);
    if (!frame && visible && !signal.aborted) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || signal.aborted) return;
    if (!start) start = now;
    const still = motion.matches;
    const step = still ? 1 : 1 - Math.exp(-Math.min(80, now - last) / 96);
    last = now;
    const active = !still && (hovering || focused);
    const age = (now - start) / 1000;
    const intro = still ? 0 : Math.max(0, 1 - age / 1.25);
    const twitch = still ? 0 : MathUtils.clamp((now - perk) / 770, 0, 1);
    const flick = Math.sin(twitch * Math.PI) ** 2;
    const peek = still ? 0 : Math.sin(Math.PI * MathUtils.clamp((now - glance) / 1580, 0, 1)) ** 2;
    const targetYaw = active ? pointerX * .52 : -.095 + direction * peek * .38;
    const targetPitch = active ? pointerY * .25 : -.09 * peek;
    const targetTilt = active ? -.16 - pointerX * .09 : .15 * flick;
    yaw += (targetYaw - yaw) * step;
    pitch += (targetPitch - pitch) * step;
    tilt += (targetTilt - tilt) * step;
    const arrive = intro * intro * Math.cos(age * 7.9);
    model.rotation.set(pitch - flick * .11, yaw - arrive * .83, tilt + arrive * .14, "YXZ");
    model.scale.setScalar(1 + (active ? .08 : 0) + .045 * flick);
    ears[0].rotation.z = flick * .19 + peek * .1;
    ears[1].rotation.z = -flick * .11 - peek * .17;
    eyes.color.copy(neutral).lerp(alert, Math.max(flick, active ? .92 : 0));
    renderer.render(scene, camera);
    if (!canvas.isConnected) host.appendChild(canvas);

    // Sleep between glances instead of rendering an unchanged logo every frame.
    if (still) return;
    const settling = Math.abs(yaw-targetYaw) + Math.abs(tilt-targetTilt) + Math.abs(pitch-targetPitch);
    if (intro || now-perk < 770 || now-glance < 1580 || settling > .001) {
      schedule();
    } else if (!active) {
      timer = window.setTimeout(() => {
        glance = performance.now();
        direction *= -1;
        schedule();
      }, 5600);
    }
  }

  function wake() {
    perk = performance.now();
    schedule();
  }
  function follow(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    pointerX = MathUtils.clamp((event.clientX - rect.left) / rect.width - .45, -1, 1);
    pointerY = MathUtils.clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
    schedule();
  }
  link.addEventListener("pointerenter", event => {
    hovering = event.pointerType !== "touch";
    follow(event);
    wake();
  }, { signal });
  link.addEventListener("pointermove", follow, { signal });
  link.addEventListener("pointerleave", () => { hovering = false; schedule(); }, { signal });
  link.addEventListener("pointerdown", wake, { signal });
  link.addEventListener("focus", () => {
    focused = link.matches(":focus-visible");
    if (focused) wake();
  }, { signal });
  link.addEventListener("blur", () => { focused = false; schedule(); }, { signal });
  motion.addEventListener("change", schedule, { signal });
  canvas.addEventListener("webglcontextlost", () => { stop(); canvas.remove(); }, { signal });
  canvas.addEventListener("webglcontextrestored", schedule, { signal });

  return (inView: boolean) => {
    visible = inView;
    if (visible) schedule();
    else stop();
  };
}
