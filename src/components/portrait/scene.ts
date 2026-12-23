import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, MathUtils, Mesh,
  MeshBasicMaterial, OrthographicCamera, Scene, ShaderMaterial, SRGBColorSpace,
  Texture, TextureLoader, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// A rounded, pinched four-point star. The curved faces reflect a virtual
// strip-light studio without shipping an environment map.
function sparkle() {
  const vertices: number[] = [];
  const faces: number[] = [];
  const sides = 96;
  const rings = 32;
  for (let j = 0; j <= rings; j++) {
    const phi = Math.PI * (j / rings - .5);
    for (let i = 0; i < sides; i++) {
      const theta = Math.PI * 2 * i / sides;
      const x = Math.cos(theta) * Math.cos(phi);
      const y = Math.sin(theta) * Math.cos(phi);
      const z = Math.sin(phi);
      const r = 1 / Math.sqrt(1 + 20 * (x*x*y*y + z*z*.84));
      vertices.push(x * r, y * r, z * r);
      if (j) {
        const a = (j - 1) * sides + i;
        const b = (j - 1) * sides + (i + 1) % sides;
        faces.push(a, b, b + sides, a, b + sides, a + sides);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const material = new ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      void main() {
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      void main() {
        vec3 r = reflect(vec3(0.,0.,-1.), normalize(n));
        float y = r.y + .32*r.x + .14*sin(4.*r.x+2.*r.z);
        vec3 ink = vec3(.035,.047,.085);
        vec3 steel = vec3(.67,.71,.79);
        vec3 c = mix(steel, vec3(.99), smoothstep(.25,.92,y));
        c = mix(c, ink, 1.-smoothstep(-.16,.07,y));
        c = mix(c, vec3(.97), smoothstep(.18,.32,-y));
        c = mix(c, vec3(.22,.27,.36), smoothstep(.34,.94,-y));
        c = mix(c, vec3(.15,.27,1.), smoothstep(.40,.92,-r.x)*(1.-smoothstep(-.54,.1,r.z)));
        c = mix(c, ink, smoothstep(.69,.83,r.x));
        c += vec3(.81) * smoothstep(.86,.94,r.x);
        c = mix(c, vec3(.99), smoothstep(.90,.99,dot(r, normalize(vec3(-.55,.4,1.)))));
        c *= .5 + .5*smoothstep(.01,.21,normalize(n).z);
        gl_FragColor = vec4(c,1.);
      }`,
  });
  return new Mesh(geometry, material);
}

const clamp = (value: number) => MathUtils.clamp(value, -1, 1);

export async function mountPortrait(host: HTMLElement, signal: AbortSignal, onReady: (live: boolean) => void) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context || signal.aborted) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-600, 600, 480, -480, .1, 4000);
  camera.position.z = 1800;
  canvas.setAttribute("aria-hidden", "true");

  let frame = 0;
  const textures: Texture[] = [];
  const cleanup = () => {
    cancelAnimationFrame(frame);
    scene.traverse(node => {
      if (node instanceof Mesh) {
        node.geometry.dispose();
        node.material.dispose();
      }
    });
    textures.forEach(map => map.dispose());
    renderer.dispose();
    canvas.remove();
  };
  signal.addEventListener("abort", cleanup, { once: true });

  const head = new Group();
  const body = new Group();
  head.position.set(-85, 8, 60);
  body.position.set(0, -420, 20);
  scene.add(head, body);
  const loader = new TextureLoader();
  const pieces = ["Head", "Hair", "Collar", "Coat"];
  try {
    const [model, maps] = await Promise.all([
      new GLTFLoader().loadAsync("/portrait/prince.glb"),
      Promise.all(pieces.map(name => loader.loadAsync(`/portrait/${name}.webp`))),
    ]);
    textures.push(...maps);
    pieces.forEach((name, index) => {
      const mesh = model.scene.getObjectByName(name) as Mesh;
      const parent = index < 2 ? head : body;
      mesh.position.sub(parent.position);
      parent.add(mesh);
      if (!Array.isArray(mesh.material)) mesh.material.dispose();
      const map = maps[index];
      map.colorSpace = SRGBColorSpace;
      map.flipY = false;
      mesh.material = new MeshBasicMaterial({
        map, transparent: true, alphaTest: .065, side: DoubleSide, forceSinglePass: true,
        depthWrite: name !== "Hair",
      });
      mesh.renderOrder = pieces.length - index;
    });
  } catch (error) {
    cleanup();
    throw error;
  }
  if (signal.aborted) {
    cleanup();
    return;
  }

  const star = sparkle();
  const twin = star.clone();
  scene.add(star, twin);
  star.scale.setScalar(104);
  twin.scale.setScalar(59);
  host.appendChild(canvas);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  let drag: { id: number; x: number; y: number; startX: number; startY: number } | null = null;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let previous = 0;
  let tapTime = -1000;
  const crown = host.querySelector<SVGElement>(".crown");
  let started = false;
  function draw(now: number) {
    frame = 0;
    if (!visible || signal.aborted) return;
    // Limit idle GPU work while keeping direct manipulation smooth.
    const idle = !drag && Math.abs(targetX-x) + Math.abs(targetY-y) < .001 && now-tapTime > 800;
    if (idle && started && !motion.matches && now-previous < 32) return schedule();
    const dt = Math.min(60, now - previous);
    previous = now;
    const t = motion.matches ? 0 : now * .001;
    const ease = motion.matches ? 1 : 1 - Math.exp(-dt / (drag ? 54 : 135));
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const yaw = x * .218 + .017 * Math.sin(t * .82);
    const tap = motion.matches ? 1 : MathUtils.clamp((now - tapTime) / 730, 0, 1);
    const nod = Math.sin(tap * Math.PI * 2) * (1 - tap);
    const turn = Math.PI * .5 * MathUtils.smoothstep(tap, 0, 1);
    const pitch = y * .116 + .011 * Math.sin(t * 1.12) + .145 * nod;
    head.rotation.set(pitch, yaw, -.12*yaw, "YXZ");
    head.position.y = 8 + Math.sin(t*1.6)*1.9;
    body.rotation.set(.15*pitch, .28*yaw, -.035*yaw, "YXZ");
    if (crown) {
      crown.style.transform = `translate(${yaw * 51}%, ${pitch * 108}%) rotate(${-24 - yaw * 15 + nod * 10}deg)`;
    }

    star.position.set(349 - x*37, -91 + y*19 + 9*Math.sin(t*1.21), 455);
    star.rotation.set(.16 + y*.38, -.24 + x*.6, -.22 + .09*Math.sin(t*.87) + turn);
    twin.position.set(-467 + x*29, 82 - y*19 + 7*Math.sin(t*1.19), 427);
    twin.rotation.set(-.21 + y*.46, .18 - x*.61, .24 - .10*Math.sin(t*.92) - turn);
    renderer.render(scene, camera);
    if (!started) {
      started = true;
      onReady(true);
    }
    if (!motion.matches) schedule();
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  const resize = new ResizeObserver(() => {
    const width = Math.round(host.clientWidth * MathUtils.clamp(devicePixelRatio, 1.5, 2));
    renderer.setSize(width, Math.round(width * .8), false);
    schedule();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  resize.observe(host);
  visibility.observe(host);
  signal.addEventListener("abort", () => { resize.disconnect(); visibility.disconnect(); });
  motion.addEventListener("change", schedule, { signal });
  canvas.addEventListener("webglcontextlost", () => {
    visible = false;
    onReady(false);
  }, { signal });
  canvas.addEventListener("webglcontextrestored", () => {
    started = false;
    visible = true;
    schedule();
  }, { signal });

  host.addEventListener("pointerdown", event => {
    if (event.button !== 0 || drag) return;
    host.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: x, startY: y };
  }, { signal });
  window.addEventListener("pointermove", event => {
    if (!visible) return;
    if (drag) {
      if (drag.id !== event.pointerId) return;
      targetX = clamp(drag.startX + (event.clientX - drag.x) * 3.6 / host.clientWidth);
      targetY = clamp(drag.startY + (event.clientY - drag.y) * 3.6 / host.clientWidth);
    } else if (event.pointerType === "mouse" && !motion.matches) {
      targetX = (event.clientX / innerWidth - .5) * .93;
      targetY = (event.clientY / innerHeight - .5) * .88;
    }
    schedule();
  }, { signal, passive: true });
  host.addEventListener("pointerup", event => {
    if (drag?.id === event.pointerId && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) {
      tapTime = performance.now();
    }
  }, { signal });
  host.addEventListener("lostpointercapture", event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (!motion.matches) targetX = targetY = 0;
    schedule();
  }, { signal });
  host.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") tapTime = performance.now();
    else if (event.key === "Home" || event.key === "Escape") targetX = targetY = 0;
    else if (event.key === "ArrowLeft") targetX = clamp(targetX - .32);
    else if (event.key === "ArrowRight") targetX = clamp(targetX + .32);
    else if (event.key === "ArrowUp") targetY = clamp(targetY - .32);
    else if (event.key === "ArrowDown") targetY = clamp(targetY + .32);
    else return;
    event.preventDefault();
    schedule();
  }, { signal });
}
