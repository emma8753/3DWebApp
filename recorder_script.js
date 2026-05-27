let scene, camera, renderer, clock, mixer, actions = [], mode, isWireframe = false, params, lights;
let loadedModel;
let currentModel = 'assets/models/AudioRecorder_Record.glb';
let secondModelMixer, secondModelActions = [];
init();

function init() {
    const assetPath  = './';

    clock= new THREE.Clock();

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x3a332e);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set (-5, 25, 20);

    const canvas = document.getElementById('threeContainer');
    renderer = new THREE.WebGLRenderer({ canvas: canvas });
    renderer.setPixelRatio(window.devicePixelRatio);
    onResize();

    const ambient = new THREE.HemisphereLight(0xffffbb, 0x080820, 1);
    scene.add(ambient);

    lights = {};

    lights.spot = new THREE.SpotLight();
    lights.spot.visible = true;
    lights.spot.position.set(0, 20, 0);
    lights.spotHelper = new THREE.SpotLightHelper(lights.spot);
    lights.spotHelper.visible = false;
    scene.add(lights.spotHelper);
    scene.add(lights.spot);

    params = {
        spot: {
            enable: false,
            color: 0xffffff,
            distance: 20,
            angle: Math.PI/2,
            penumbra: 0,
            helper: false,
            moving: false
        }
    }

    const gui = new dat.GUI({ autoPlace: false});
    const guiContainer = document.getElementById('gui-container');
    guiContainer.appendChild(gui.domElement);

    guiContainer.style.position = 'fixed';

    const spot = gui.addFolder('Spot');
    spot.open();
    spot.add(params.spot, 'enable').onChange(value => { lights.spot.visible = value});
    spot.addColor(params.spot, 'color').onChange(value => lights.spot.color = new THREE.Color(value));
    spot.add(params.spot, 'distance').min(0).max(20).onChange(value => lights.spot.distance = value);
    spot.add(params.spot, 'angle').min(0.1).max(6.28).onChange(value => lights.spot.angle = value);
    spot.add(params.spot, 'penumbra').min(0).max(1).onChange(value => lights.spot.penumbra = value);
    spot.add(params.spot, 'helper').onChange(value => lights.spotHelper.visible = value);
    spot.add(params.spot, 'moving');

    //const light = new THREE.DirectionalLight(0xffffff, 2);
    //light.position.set(0, 10, 2);
    //scene.add(light);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);

    controls.target.set(1, 2, 0);
    controls.update();

    const listener = new THREE.AudioListener();
    camera.add(listener);

    mode = 'open';
    const btn = document.getElementById("playAnimation");
    btn.addEventListener('click', function() {
        if (actions.length > 0) {
            actions.forEach(action => {
                action.reset();
                action.setLoop(THREE.LoopOnce);
                action.clampWhenFinished = true;
                action.enabled = true;
                action.paused = false;
                action.timeScale = 1;
                action.play();
            });

        } else {
            console.warn("No animations found for this model.");
        }
    });

    const wireframeBtn = document.getElementById("toggleWireframe");
    wireframeBtn.addEventListener('click', function () {
        isWireframe = !isWireframe;
        toggleWireframe(isWireframe);
    });

    const rotateBtn = document.getElementById("rotate");
    rotateBtn.addEventListener('click', function () {
        if (loadedModel) {
            const axis = new THREE.Vector3(0, 1, 0);
            const angle = Math.PI / 8;
            loadedModel.rotateOnAxis(axis, angle);

        }
        else {
            console.warn('Model not loaded yet');
        }
    });

    const loader = new THREE.GLTFLoader();
    function loadModel(modelPath) {
        currentModel = modelPath;

        if (loadedModel) {
            scene.remove(loadedModel);
        }
    

        loader.load(modelPath, function (gltf) 
        {
            const model = gltf.scene;

            model.position.set(0, 0, 0);
            scene.add(model);

            loadedModel = model;

            mixer = new THREE.AnimationMixer(model);
            const animations = gltf.animations;
            actions = [];

            animations.forEach(clip => {
                const action = mixer.clipAction(clip);
                actions.push(action);
            });

            if (modelPath === 'assets/models/AudioRecorder_Playback.glb') {
                secondModelMixer = mixer;
                secondModelActions = actions;
            }
        });
    }  
    

    // loader.load(assetPath + 'assets/models/soda_can_opening.glb', function(gltf)
    // {
    //     const model = gltf.scene;
    //     scene.add(model);

    //     loadedModel = model;

    //     mixer = new THREE.AnimationMixer(model);
    //     const animations = gltf.animations;

    //     animations.forEach(clip => {
    //         const action = mixer.clipAction(clip);
    //         actions.push(action);

    //     });
    // });

    loadModel('assets/models/AudioRecorder_Record.glb');

    const switchBtn = document.getElementById("switchModel");
    switchBtn.addEventListener('click', function () {
        if (currentModel === 'assets/models/AudioRecorder_Record.glb') {
            loadModel('assets/models/AudioRecorder_Playback.glb');
        } else {
            loadModel('assets/models/AudioRecorder_Record.glb');
        }
    });

    window.addEventListener('resize', onResize, false);

    animate();
}

function toggleWireframe(enable) {
    scene.traverse(function (object) {
        if (object.isMesh) {
            object.material.wireframe = enable;
        }
    });
}

function animate() {
    requestAnimationFrame(animate);

    if (mixer) {
        mixer.update(clock.getDelta());
    }
    if (secondModelMixer) {
        secondModelMixer.update(clock.getDelta());
    }

    renderer.render(scene, camera);

    const time = clock.getElapsedTime();
    const delta = Math.sin(time)*5;
    if (params.spot.moving){
        lights.spot.position.x = delta;
        lights.spotHelper.update();
    }
}

function onResize() {
    const canvas = document.getElementById('threeContainer');
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}
