import * as THREE from "three";
import { TrackballControls } from "three/addons/controls/TrackballControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export async function mountBoard(host, controls, modelUrl) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#13251f");
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(scene.background);
  const loader = new GLTFLoader();
  let board;
  try {
    board = (await loader.loadAsync(modelUrl)).scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const bounds = new THREE.Box3().setFromObject(board);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  board.position.sub(sphere.center);
  scene.add(board);
  scene.add(new THREE.HemisphereLight("#fff6e6", "#666e82", 2.3));
  for (const [xyz, intensity] of [[[2, 3, 4], 3], [[-2, -2, -3], 2.1]]) {
    const light = new THREE.DirectionalLight("#f5fff9", intensity);
    light.position.set(...xyz);
    scene.add(light);
  }
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.replaceChildren(canvas);
  const orbit = new TrackballControls(camera, canvas);
  orbit.noPan = true;
  orbit.rotateSpeed = 3.3;
  orbit.zoomSpeed = 1.25;
  orbit.minDistance = sphere.radius * 1.1;
  orbit.maxDistance = sphere.radius * 9;
  const directions = {
    angle: [0.45, 1.0, 1.12], top: [0, 1, 0], bottom: [0, -1, 0],
  };
  function setView(view) {
    const distance = sphere.radius * (camera.aspect < 0.85 ? 4.45 : 3.15);
    camera.position.set(...directions[view]).normalize().multiplyScalar(distance);
    camera.up.set(0, view === "angle" ? 1 : 0, view === "angle" ? 0 : -1);
    orbit.target.set(0, 0, 0);
    camera.lookAt(orbit.target);
    orbit.update();
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    orbit.handleResize();
  }
  resize();
  setView("angle");
  new ResizeObserver(resize).observe(host);
  controls.hidden = false;
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-view]");
    if (button) setView(button.dataset.view);
  });
  let visible = true;
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(host);
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    orbit.update();
    renderer.render(scene, camera);
  });
}
