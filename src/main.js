import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import vertexShader from './Shaders/earthShaders/vertex.vert';
import fragmentShader from './Shaders/earthShaders/fragment.frag';
import atmosphereVertexShader from './Shaders/atmosphereShader/vertex.vert';
import atmosphereFragmentShader from './Shaders/atmosphereShader/fragment.frag';
import GUI from 'lil-gui';

const gui = new GUI();

const textureLoader = new THREE.TextureLoader();
const earthDay = textureLoader.load('../static/earth/day.jpg');
earthDay.colorSpace = THREE.SRGBColorSpace;
earthDay.anisotropy = 8
const earthNight = textureLoader.load('../static/earth/night.jpg');
earthNight.colorSpace = THREE.SRGBColorSpace;
earthNight.anisotropy =8
const cloudTexture = textureLoader.load('../static/earth/specularClouds.jpg');
cloudTexture.anisotropy = 8


const canvas = document.querySelector('.webgl');

const scene = new THREE.Scene();

const earthParameters = {}
earthParameters.atmosphereDayColor = '#00aaff';
earthParameters.atmosphereTwilightColor = '#ff6600'

const earthGeometry = new THREE.SphereGeometry(1, 64, 64)
const earth = new THREE.Mesh(
  earthGeometry,
  new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms:{
      uDayTexture : new THREE.Uniform(earthDay),
      uNightTexture : new THREE.Uniform(earthNight),
      uCloudTexture : new THREE.Uniform(cloudTexture),
      uSunDirection : new THREE.Uniform(new THREE.Vector3(0,0,1)),
      uAtmosphereDayColor : new THREE.Uniform(new THREE.Color(earthParameters.atmosphereDayColor)),
      uAtmosphereTwilightColor : new THREE.Uniform(new THREE.Color(earthParameters.atmosphereTwilightColor))
    }
  })
)
scene.add(earth);

const atmosphereMaterial = new THREE.ShaderMaterial({
  vertexShader: atmosphereVertexShader,
  fragmentShader:atmosphereFragmentShader,
  uniforms:{
     uSunDirection : new THREE.Uniform(new THREE.Vector3(0,0,1)),
      uAtmosphereDayColor : new THREE.Uniform(new THREE.Color(earthParameters.atmosphereDayColor)),
      uAtmosphereTwilightColor : new THREE.Uniform(new THREE.Color(earthParameters.atmosphereTwilightColor))
  },
  side: THREE.BackSide,
  transparent:true,
})
const atmosphere = new THREE.Mesh(
  earthGeometry,
  atmosphereMaterial
)
atmosphere.scale.set(1.04,1.04,1.04);
scene.add(atmosphere)

//sun
const sunSpherical = new THREE.Spherical(1,Math.PI * 0.5,0.5);
const sunDirection = new THREE.Vector3();

//debug sun
const debugSun = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.1,2),
  new THREE.MeshBasicMaterial()
)
scene.add(debugSun);

const updateSun =()=>{
  sunDirection.setFromSpherical(sunSpherical);

  debugSun.position.copy(sunDirection).multiplyScalar(5);

  earth.material.uniforms.uSunDirection.value.copy(sunDirection)
  atmosphere.material.uniforms.uSunDirection.value.copy(sunDirection)
}
updateSun()

gui.add(sunSpherical,'phi',0,Math.PI).onChange(updateSun);
gui.add(sunSpherical,'theta',-Math.PI,Math.PI).onChange(updateSun);
gui.addColor(earthParameters,'atmosphereDayColor').onChange(()=>{
  earth.material.uniforms.uAtmosphereDayColor.value.set(earthParameters.atmosphereDayColor);
  atmosphere.material.uniforms.uAtmosphereDayColor.value.set(earthParameters.atmosphereDayColor);
})
gui.addColor(earthParameters,'atmosphereTwilightColor').onChange(()=>{
  earth.material.uniforms.uAtmosphereTwilightColor.value.set(earthParameters.atmosphereTwilightColor);
  atmosphere.material.uniforms.uAtmosphereTwilightColor.value.set(earthParameters.atmosphereTwilightColor);
})



const sizes ={
  width: window.innerWidth,
  height: window.innerHeight
}

window.addEventListener('resize',()=>{
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
})

const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 0.1, 100);
camera.position.x = 12;
camera.position.y = 5;
camera.position.z = 4;
scene.add(camera);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas
})

renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor('#000011')

const clock = new THREE.Clock();

function tick(){
  const elapsedTime = clock.getElapsedTime();
  
  earth.rotation.y = 0.3 * elapsedTime;
  controls.update();
  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
}
tick();