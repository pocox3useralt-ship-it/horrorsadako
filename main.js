const menu = document.getElementById("playButton");
const menuDiv = document.getElementById("menu");
const container = document.getElementById("gameContainer");

menu.addEventListener("click", () => {
    menuDiv.style.display = "none";
    container.style.display = "block";
    initGame();
});

function initGame() {
    // Basic scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 1, 30);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Lighting
    const light = new THREE.PointLight(0xffffff, 1);
    light.position.set(5,10,5);
    scene.add(light);

    const ambient = new THREE.AmbientLight(0x404040, 1.5);
    scene.add(ambient);

    // Floor and walls
    const textureLoader = new THREE.TextureLoader();
    const sandTexture = textureLoader.load('texture.png');
    sandTexture.wrapS = sandTexture.wrapT = THREE.RepeatWrapping;
    sandTexture.repeat.set(4,4);

    const floorGeo = new THREE.PlaneGeometry(20,20);
    const floorMat = new THREE.MeshStandardMaterial({map:sandTexture});
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI/2;
    scene.add(floor);

    // Simple walls
    const wallMat = new THREE.MeshStandardMaterial({map:sandTexture});
    const walls = [];
    const wallGeo = new THREE.BoxGeometry(20,5,0.5);
    const wall1 = new THREE.Mesh(wallGeo, wallMat);
    wall1.position.set(0,2.5,-10);
    scene.add(wall1);
    walls.push(wall1);

    const wall2 = new THREE.Mesh(wallGeo, wallMat);
    wall2.position.set(0,2.5,10);
    scene.add(wall2);
    walls.push(wall2);

    const sideGeo = new THREE.BoxGeometry(0.5,5,20);
    const wall3 = new THREE.Mesh(sideGeo, wallMat);
    wall3.position.set(-10,2.5,0);
    scene.add(wall3);
    walls.push(wall3);

    const wall4 = new THREE.Mesh(sideGeo, wallMat);
    wall4.position.set(10,2.5,0);
    scene.add(wall4);
    walls.push(wall4);

    // Load monster (Sadako)
    const loader = new THREE.GLTFLoader();
    let monster;
    loader.load('monster-model.glb', (gltf) => {
        monster = gltf.scene;
        monster.scale.set(1.5,1.5,1.5);
        monster.position.set(0,0,-5);
        scene.add(monster);
    });

    // Load sound
    const listener = new THREE.AudioListener();
    camera.add(listener);
    const sound = new THREE.Audio(listener);
    const audioLoader = new THREE.AudioLoader();
    audioLoader.load('sound.mp3', function(buffer){
        sound.setBuffer(buffer);
        sound.setLoop(true);
        sound.setVolume(0.5);
        sound.play();
    });

    // Player variables
    const player = { x:0, z:8, hasHammer:false, hasCrowbar:false, isDead:false };
    const hammerPos = {x:5, z:5};
    const crowbarPos = {x:-5, z:-5};
    const breakWallPos = {x:-10, z:0};

    function animate() {
        requestAnimationFrame(animate);
        if(monster && !player.isDead) {
            // Monster slowly chases player
            const dx = player.x - monster.position.x;
            const dz = player.z - monster.position.z;
            const dist = Math.sqrt(dx*dx + dz*dz);
            monster.position.x += dx/dist * 0.02;
            monster.position.z += dz/dist * 0.02;

            // Check collision (death)
            if(dist < 1.0){
                player.isDead = true;
                alert("You were eaten alive by the monster!");
                location.reload();
            }
        }

        renderer.render(scene, camera);
    }
    animate();

    // Simple player movement
    window.addEventListener('keydown', (e) => {
        if(player.isDead) return;
        switch(e.key){
            case "ArrowUp": player.z -=0.5; break;
            case "ArrowDown": player.z +=0.5; break;
            case "ArrowLeft": player.x -=0.5; break;
            case "ArrowRight": player.x +=0.5; break;
            case " ": // Space to interact
                const distHammer = Math.hypot(player.x-hammerPos.x, player.z-hammerPos.z);
                const distCrowbar = Math.hypot(player.x-crowbarPos.x, player.z-crowbarPos.z);
                const distWall = Math.hypot(player.x-breakWallPos.x, player.z-breakWallPos.z);

                if(distHammer < 1) player.hasHammer = true;
                if(distCrowbar < 1 && player.hasHammer) player.hasCrowbar = true;
                if(distWall < 1 && player.hasCrowbar) alert("You broke the wall and escaped! You win!");
            break;
        }
        camera.position.x = player.x;
        camera.position.z = player.z+8;
        camera.lookAt(player.x,0,player.z);
    });
}