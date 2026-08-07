import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// =========================================================================
// PROCEDURAL TEXTURE GENERATOR
// =========================================================================
class TextureGenerator {
    static createSunTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.2, '#ffea00');
        grad.addColorStop(0.6, '#ff6600');
        grad.addColorStop(1, '#cc0000');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        for (let i = 0; i < 1000; i++) {
            ctx.beginPath();
            ctx.arc(Math.random()*512, Math.random()*512, Math.random()*15, 0, Math.PI*2);
            ctx.fill();
        }
        return new THREE.CanvasTexture(canvas);
    }

    static createEarthTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024; canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0b3866';
        ctx.fillRect(0, 0, 1024, 512);

        ctx.fillStyle = '#2d6a4f';
        for (let i = 0; i < 400; i++) {
            ctx.beginPath();
            const x = Math.random() * 1024;
            const y = Math.random() * 380 + 66;
            const r = Math.random() * 40 + 10;
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 1024, 40);
        ctx.fillRect(0, 472, 1024, 40);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 300; i++) {
            ctx.beginPath();
            const x = Math.random() * 1024;
            const y = Math.random() * 512;
            ctx.ellipse(x, y, Math.random()*80 + 20, Math.random()*15 + 5, Math.random()*Math.PI, 0, Math.PI*2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createMoonTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#999999';
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = '#666666';
        for (let i = 0; i < 350; i++) {
            ctx.beginPath();
            ctx.arc(Math.random()*512, Math.random()*256, Math.random()*12 + 2, 0, Math.PI*2);
            ctx.fill();
        }
        return new THREE.CanvasTexture(canvas);
    }

    static createJupiterTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024; canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const colors = ['#c89b3c', '#e0c080', '#a06030', '#d8b070', '#884422', '#f0d090'];
        for (let y = 0; y < 512; y++) {
            const colorIdx = Math.floor((y / 512) * 20) % colors.length;
            ctx.fillStyle = colors[colorIdx];
            ctx.fillRect(0, y, 1024, 1);
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        for (let i = 0; i < 500; i++) {
            ctx.beginPath();
            ctx.ellipse(Math.random()*1024, Math.random()*512, Math.random()*60 + 20, Math.random()*10 + 2, 0, 0, Math.PI*2);
            ctx.fill();
        }

        ctx.fillStyle = '#cc3311';
        ctx.beginPath();
        ctx.ellipse(600, 320, 50, 30, 0, 0, Math.PI * 2);
        ctx.fill();

        return new THREE.CanvasTexture(canvas);
    }

    static createMarsTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#b7410e';
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = '#7a2806';
        for (let i = 0; i < 200; i++) {
            ctx.beginPath();
            ctx.arc(Math.random()*512, Math.random()*256, Math.random()*25 + 5, 0, Math.PI*2);
            ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 512, 20);
        ctx.fillRect(0, 236, 512, 20);

        return new THREE.CanvasTexture(canvas);
    }

    static createGenericTexture(baseColor, spotColor) {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = spotColor;
        for (let i = 0; i < 250; i++) {
            ctx.beginPath();
            ctx.arc(Math.random()*512, Math.random()*256, Math.random()*20 + 2, 0, Math.PI*2);
            ctx.fill();
        }
        return new THREE.CanvasTexture(canvas);
    }
}

// ==========================================
// 1. BASE CLASS: CelestialBody
// ==========================================
class CelestialBody {
    constructor(scene, name, radius, texture, infoData, key, position = { x: 0, y: 0, z: 0 }) {
        this.scene = scene;
        this.name = name;
        this.radius = radius;
        this.infoData = infoData;
        this.key = key;

        const geometry = new THREE.SphereGeometry(radius, 64, 64);
        const material = new THREE.MeshStandardMaterial({ 
            map: texture,
            roughness: 0.7,
            metalness: 0.1
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(position.x, position.y, position.z);
        this.mesh.userData = { owner: this };

        this.scene.add(this.mesh);
    }

    update(rotationSpeed = 0.005) {
        this.mesh.rotation.y += rotationSpeed;
    }
}

class Sun extends CelestialBody {
    constructor(scene, radius, texture, infoData, key = "sun") {
        super(scene, "Sun", radius, texture, infoData, key);
        this.mesh.material = new THREE.MeshBasicMaterial({ map: texture });
        this.sunLight = new THREE.PointLight(0xffffff, 800, 2500);
        this.scene.add(this.sunLight);
    }
}

class Planet extends CelestialBody {
    constructor(scene, name, radius, texture, orbitDistance, orbitSpeed, infoData, key, options = {}) {
        super(scene, name, radius, texture, infoData, key, { x: orbitDistance, y: 0, z: 0 });

        this.orbitDistance = orbitDistance;
        this.orbitSpeed = orbitSpeed;
        this.angle = Math.random() * Math.PI * 2;

        this.createOrbitRing();
        if (options.hasRings) this.createPlanetaryRings();
        if (options.hasAtmosphere) this.createAtmosphereGlow(options.atmosphereColor || 0x00f0ff);
    }

    createOrbitRing() {
        const points = [];
        const segments = 128;
        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(
                Math.cos(theta) * this.orbitDistance,
                0,
                Math.sin(theta) * this.orbitDistance
            ));
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0x00f0ff,
            transparent: true,
            opacity: 0.12
        });

        const orbitLine = new THREE.LineLoop(geometry, material);
        this.scene.add(orbitLine);
    }

    createAtmosphereGlow(glowColor) {
        const atmosGeo = new THREE.SphereGeometry(this.radius * 1.12, 32, 32);
        const atmosMat = new THREE.MeshBasicMaterial({
            color: glowColor,
            transparent: true,
            opacity: 0.22,
            side: THREE.BackSide
        });
        const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
        this.mesh.add(atmosMesh);
    }

    createPlanetaryRings() {
        const ringGeo = new THREE.RingGeometry(this.radius + 1.2, this.radius + 3.8, 64);
        const ringMat = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.75,
            roughness: 0.5
        });

        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2.3;
        this.mesh.add(ringMesh);
    }

    update(rotationSpeed = 0.01) {
        super.update(rotationSpeed);
        this.angle += this.orbitSpeed;
        this.mesh.position.x = Math.cos(this.angle) * this.orbitDistance;
        this.mesh.position.z = Math.sin(this.angle) * this.orbitDistance;
    }
}

class Moon extends CelestialBody {
    constructor(scene, parentPlanet, name, radius, texture, orbitDistance, orbitSpeed, infoData, key = "moon") {
        super(scene, name, radius, texture, infoData, key);
        this.parentPlanet = parentPlanet;
        this.orbitDistance = orbitDistance;
        this.orbitSpeed = orbitSpeed;
        this.angle = Math.random() * Math.PI * 2;
    }

    update(rotationSpeed = 0.01) {
        super.update(rotationSpeed);
        this.angle += this.orbitSpeed;

        const parentPos = this.parentPlanet.mesh.position;
        this.mesh.position.x = parentPos.x + Math.cos(this.angle) * this.orbitDistance;
        this.mesh.position.z = parentPos.z + Math.sin(this.angle) * this.orbitDistance;
        this.mesh.position.y = parentPos.y;
    }
}

class ArtificialSatellites {
    constructor(scene, earthPlanet, count = 4) {
        this.scene = scene;
        this.earth = earthPlanet;
        this.satellites = [];

        const bodyGeo = new THREE.BoxGeometry(0.12, 0.12, 0.18);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.8, roughness: 0.2 });
        const panelGeo = new THREE.BoxGeometry(0.5, 0.02, 0.12);
        const panelMat = new THREE.MeshStandardMaterial({ color: 0x0044aa, roughness: 0.3 });

        for (let i = 0; i < count; i++) {
            const group = new THREE.Group();
            group.add(new THREE.Mesh(bodyGeo, bodyMat));
            group.add(new THREE.Mesh(panelGeo, panelMat));

            const orbitDist = this.earth.radius + 0.6 + (i * 0.25);
            const inclination = (Math.random() - 0.5) * 0.8;
            const speed = 0.03 + (Math.random() * 0.02);

            this.scene.add(group);
            this.satellites.push({
                group, dist: orbitDist, angle: Math.random() * Math.PI * 2, inclination, speed
            });
        }
    }

    update() {
        const earthPos = this.earth.mesh.position;
        this.satellites.forEach(sat => {
            sat.angle += sat.speed;
            const x = Math.cos(sat.angle) * sat.dist;
            const z = Math.sin(sat.angle) * sat.dist;
            const y = Math.sin(sat.angle) * sat.inclination;
            sat.group.position.set(earthPos.x + x, earthPos.y + y, earthPos.z + z);
            sat.group.rotation.y += 0.02;
        });
    }
}

class AsteroidBelt {
    constructor(scene, count = 1500, innerRadius = 39, outerRadius = 45) {
        this.scene = scene;
        this.asteroids = [];
        this.group = new THREE.Group();

        const baseGeo = new THREE.DodecahedronGeometry(0.25, 1);
        const mat = new THREE.MeshStandardMaterial({ color: 0x776655, roughness: 0.9 });

        for (let i = 0; i < count; i++) {
            const geo = baseGeo.clone();
            const posAttr = geo.attributes.position;
            for (let j = 0; j < posAttr.count; j++) {
                const vx = posAttr.getX(j) + (Math.random() - 0.5) * 0.09;
                const vy = posAttr.getY(j) + (Math.random() - 0.5) * 0.09;
                const vz = posAttr.getZ(j) + (Math.random() - 0.5) * 0.09;
                posAttr.setXYZ(j, vx, vy, vz);
            }
            geo.computeVertexNormals();

            const mesh = new THREE.Mesh(geo, mat);
            const dist = innerRadius + Math.random() * (outerRadius - innerRadius);
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 3.0;

            mesh.position.set(Math.cos(angle) * dist, height, Math.sin(angle) * dist);
            const scale = Math.random() * 0.8 + 0.3;
            mesh.scale.set(scale, scale, scale);

            this.asteroids.push({
                mesh, dist, angle,
                speed: (Math.random() * 0.0015 + 0.0008),
                rotSpeed: Math.random() * 0.02
            });
            this.group.add(mesh);
        }
        this.scene.add(this.group);
    }

    update() {
        this.asteroids.forEach(ast => {
            ast.angle += ast.speed;
            ast.mesh.position.x = Math.cos(ast.angle) * ast.dist;
            ast.mesh.position.z = Math.sin(ast.angle) * ast.dist;
            ast.mesh.rotation.x += ast.rotSpeed;
            ast.mesh.rotation.y += ast.rotSpeed;
        });
    }
}

// =========================================================================
// 2. ADVANCED GALAXY BUILDER (Supports Multiple Morphological Galaxy Types)
// =========================================================================
class Galaxy {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config; // { position, count, radius, coreColor, outerColor, branches, type }

        const count = config.count || 12000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const colorCore = new THREE.Color(config.coreColor || 0xffcc66);
        const colorOuter = new THREE.Color(config.outerColor || 0x00e1ff);
        const branches = config.branches || 4;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const radius = Math.random() * config.radius;
            let x, y, z;

            if (config.type === 'elliptical') {
                // Spherical/Elliptical distribution
                const u = Math.random();
                const v = Math.random();
                const theta = u * 2.0 * Math.PI;
                const phi = Math.acos(2.0 * v - 1.0);
                const r = Math.cbrt(Math.random()) * config.radius;

                x = r * Math.sin(phi) * Math.cos(theta);
                y = (r * Math.sin(phi) * Math.sin(theta)) * 0.6; // Flatten slightly
                z = r * Math.cos(phi);
            } else {
                // Spiral / Ring layout
                const spinAngle = radius * (config.type === 'ring' ? 0.005 : 0.02);
                const branchAngle = ((i % branches) / branches) * Math.PI * 2;

                const spread = radius * (config.type === 'ring' ? 0.05 : 0.15);
                const randomX = (Math.random() - 0.5) * spread;
                const randomY = (Math.random() - 0.5) * (spread * 0.5);
                const randomZ = (Math.random() - 0.5) * spread;

                x = Math.cos(branchAngle + spinAngle) * radius + randomX;
                y = randomY;
                z = Math.sin(branchAngle + spinAngle) * radius + randomZ;
            }

            positions[i3]     = x + config.position.x;
            positions[i3 + 1] = y + config.position.y;
            positions[i3 + 2] = z + config.position.z;

            const mixedColor = colorCore.clone().lerp(colorOuter, radius / config.radius);
            colors[i3]     = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: config.particleSize || 1.2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });

        this.particleSystem = new THREE.Points(geometry, material);
        if (config.rotation) {
            this.particleSystem.rotation.x = config.rotation.x || 0;
            this.particleSystem.rotation.z = config.rotation.z || 0;
        }

        this.scene.add(this.particleSystem);
    }

    update() {
        this.particleSystem.rotation.y += this.config.spinSpeed || 0.0002;
    }
}

// =========================================================
// 3. MULTIVERSE APPLICATION ENGINE
// =========================================================
class MultiverseEngine {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 80000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.controls = null;

        this.sun = null;
        this.planets = {};
        this.moon = null;
        this.satellites = null;
        this.asteroidBelt = null;
        this.galaxies = [];

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.clickableMeshes = [];

        this.selectedTarget = null;
        this.targetCameraPos = new THREE.Vector3(0, 60, 110);
        this.targetLookAt = new THREE.Vector3(0, 0, 0);

        this.init();
    }

    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(this.renderer.domElement);

        this.camera.position.set(0, 60, 110);

        const ambientLight = new THREE.AmbientLight(0x333344, 1.2);
        this.scene.add(ambientLight);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.maxDistance = 25000; // Deep Space Multiverse Camera Limit

        this.asteroidBelt = new AsteroidBelt(this.scene, 1500, 39, 45);

        // --- MULTIPLE GALAXIES CREATION ---
        // 1. Milky Way (Home Galaxy)
        this.galaxies.push(new Galaxy(this.scene, {
            position: { x: 0, y: 0, z: 0 },
            count: 16000, radius: 500, branches: 4,
            coreColor: 0xffcc66, outerColor: 0x00e1ff,
            spinSpeed: 0.0002
        }));

        // 2. Andromeda Galaxy (M31 - Large Spiral)
        this.galaxies.push(new Galaxy(this.scene, {
            position: { x: -3000, y: 600, z: -3500 },
            count: 18000, radius: 700, branches: 2,
            coreColor: 0xff44aa, outerColor: 0x8800ff,
            particleSize: 1.5, spinSpeed: 0.00015,
            rotation: { x: 0.4, z: 0.2 }
        }));

        // 3. Triangulum Galaxy (M33 - Fluffy Spiral)
        this.galaxies.push(new Galaxy(this.scene, {
            position: { x: 3500, y: -800, z: 2500 },
            count: 12000, radius: 450, branches: 3,
            coreColor: 0x00ffcc, outerColor: 0xff00aa,
            particleSize: 1.2, spinSpeed: -0.0003
        }));

        // 4. Elliptical Giant M87
        this.galaxies.push(new Galaxy(this.scene, {
            position: { x: 2000, y: 1800, z: -5000 },
            count: 15000, radius: 600, type: 'elliptical',
            coreColor: 0xffffaa, outerColor: 0xff8800,
            particleSize: 1.4, spinSpeed: 0.00005
        }));

        // 5. Sombrero Galaxy (Ring/Bulge Structure)
        this.galaxies.push(new Galaxy(this.scene, {
            position: { x: -4000, y: -1200, z: 2000 },
            count: 14000, radius: 550, branches: 1, type: 'ring',
            coreColor: 0xffffff, outerColor: 0x0088ff,
            particleSize: 1.1, spinSpeed: 0.00025,
            rotation: { x: 0.8, z: 0 }
        }));

        // Data Structure
        const data = {
            sun: { size: '1,392,700 km', orbit: 'Center', desc: 'Glowing star powering the solar system.' },
            mercury: { size: '4,879 km', orbit: '57.9 M km', desc: 'Small cratered world closest to the Sun.' },
            venus: { size: '12,104 km', orbit: '108.2 M km', desc: 'Hot yellow dense greenhouse planet.' },
            earth: { size: '12,742 km', orbit: '149.6 M km', desc: 'Blue ocean planet surrounded by artificial satellites.' },
            moon: { size: '3,474 km', orbit: '384,400 km (Earth)', desc: 'Natural satellite covered in impact crater maria.' },
            asteroids: { size: '1m - 950km', orbit: 'Main Belt', desc: 'Thousands of metallic remnants between Mars and Jupiter.' },
            mars: { size: '6,779 km', orbit: '227.9 M km', desc: 'Rust red terrain with ice caps.' },
            jupiter: { size: '139,820 km', orbit: '778.5 M km', desc: 'Gas giant with swirling storm bands.' },
            saturn: { size: '116,460 km', orbit: '1.43 B km', desc: 'Gas giant with 3D ring structure.' },

            // Deep Space Objects
            milkyway: { size: '100,000 light years', orbit: 'Local Group', desc: 'Spiral home galaxy containing our solar system at its core.' },
            andromeda: { size: '220,000 light years', orbit: 'Local Group', desc: 'Massive neighbor spiral galaxy located 2.5 million light years away.' },
            triangulum: { size: '60,000 light years', orbit: 'Local Group', desc: 'Third-largest member of the Local Group galaxy collection.' },
            m87: { size: '120,000 light years', orbit: 'Virgo Cluster', desc: 'Supergiant elliptical galaxy housing a supermassive black hole core.' },
            sombrero: { size: '50,000 light years', orbit: 'Virgo Cluster', desc: 'Unusual galaxy featuring a bright nucleus encased in a dark dust ring.' }
        };

        // Textures
        const sunTex     = TextureGenerator.createSunTexture();
        const mercuryTex = TextureGenerator.createGenericTexture('#888888', '#555555');
        const venusTex   = TextureGenerator.createGenericTexture('#e3bb76', '#c49a50');
        const earthTex   = TextureGenerator.createEarthTexture();
        const moonTex    = TextureGenerator.createMoonTexture();
        const marsTex    = TextureGenerator.createMarsTexture();
        const jupiterTex = TextureGenerator.createJupiterTexture();
        const saturnTex  = TextureGenerator.createGenericTexture('#e2bf7d', '#b59353');

        // Instantiate Objects
        this.sun = new Sun(this.scene, 7, sunTex, data.sun, "sun");

        this.planets['mercury'] = new Planet(this.scene, "Mercury", 0.8, mercuryTex, 14, 0.03, data.mercury, "mercury");
        this.planets['venus']   = new Planet(this.scene, "Venus", 1.3, venusTex, 20, 0.02, data.venus, "venus", { hasAtmosphere: true, atmosphereColor: 0xffddaa });
        this.planets['earth']   = new Planet(this.scene, "Earth", 1.5, earthTex, 28, 0.012, data.earth, "earth", { hasAtmosphere: true, atmosphereColor: 0x00f0ff });
        
        this.moon = new Moon(this.scene, this.planets['earth'], "The Moon", 0.4, moonTex, 3.2, 0.035, data.moon, "moon");
        this.satellites = new ArtificialSatellites(this.scene, this.planets['earth'], 4);

        this.planets['mars']    = new Planet(this.scene, "Mars", 1.1, marsTex, 36, 0.009, data.mars, "mars");
        this.planets['jupiter'] = new Planet(this.scene, "Jupiter", 3.2, jupiterTex, 52, 0.005, data.jupiter, "jupiter");
        this.planets['saturn']  = new Planet(this.scene, "Saturn", 2.6, saturnTex, 68, 0.003, data.saturn, "saturn", { hasRings: true });

        this.clickableMeshes.push(this.sun.mesh, this.moon.mesh);
        Object.values(this.planets).forEach(p => this.clickableMeshes.push(p.mesh));

        this.deepSpaceData = data;

        this.setupNavigationUI();
        this.setupRaycasterEvents();

        window.addEventListener('resize', () => this.onWindowResize());
        this.animate();
    }

    setupRaycasterEvents() {
        window.addEventListener('pointermove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.clickableMeshes);
            document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
        });

        window.addEventListener('click', () => {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.clickableMeshes);

            if (intersects.length > 0) {
                const targetObj = intersects[0].object.userData.owner;
                if (targetObj) {
                    this.selectedTarget = targetObj;
                    this.showInfo(targetObj.name, targetObj.infoData);
                    this.updateUIActiveState(targetObj.key);
                }
            }
        });
    }

    setupNavigationUI() {
        const buttons = document.querySelectorAll('.nav-btn');

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetKey = btn.getAttribute('data-target');
                this.updateUIActiveState(targetKey);

                if (targetKey === 'system') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(0, 0, 0);
                    this.targetCameraPos.set(0, 60, 110);
                    document.getElementById('info-panel').classList.add('hidden');
                } else if (targetKey === 'milkyway') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(0, 0, 0);
                    this.targetCameraPos.set(0, 450, 600);
                    this.showInfo("Milky Way Galaxy", this.deepSpaceData.milkyway);
                } else if (targetKey === 'andromeda') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(-3000, 600, -3500);
                    this.targetCameraPos.set(-3000, 1200, -2300);
                    this.showInfo("Andromeda Galaxy (M31)", this.deepSpaceData.andromeda);
                } else if (targetKey === 'triangulum') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(3500, -800, 2500);
                    this.targetCameraPos.set(3500, -200, 3500);
                    this.showInfo("Triangulum Galaxy (M33)", this.deepSpaceData.triangulum);
                } else if (targetKey === 'm87') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(2000, 1800, -5000);
                    this.targetCameraPos.set(2000, 2600, -3800);
                    this.showInfo("Giant Elliptical M87", this.deepSpaceData.m87);
                } else if (targetKey === 'multiverse') {
                    // Deep Space Intergalactic Wide-Angle View
                    this.selectedTarget = null;
                    this.targetLookAt.set(0, 0, 0);
                    this.targetCameraPos.set(0, 6500, 9500);
                    this.showInfo("Local Supercluster", { size: '110 M Light Years', orbit: 'Observable Universe', desc: 'Collection of multiple distinct galaxy systems moving through deep space.' });
                } else if (targetKey === 'asteroids') {
                    this.selectedTarget = null;
                    this.targetLookAt.set(0, 0, 0);
                    this.targetCameraPos.set(0, 30, 75);
                    this.showInfo("Asteroid Belt", this.deepSpaceData.asteroids);
                } else if (targetKey === 'moon') {
                    this.selectedTarget = this.moon;
                    this.showInfo(this.moon.name, this.moon.infoData);
                } else if (targetKey === 'sun') {
                    this.selectedTarget = this.sun;
                    this.showInfo(this.sun.name, this.sun.infoData);
                } else if (this.planets[targetKey]) {
                    this.selectedTarget = this.planets[targetKey];
                    this.showInfo(this.planets[targetKey].name, this.planets[targetKey].infoData);
                }
            });
        });
    }

    updateUIActiveState(targetKey) {
        document.querySelectorAll('.nav-btn').forEach(b => {
            if (b.getAttribute('data-target') === targetKey) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        });
    }

    showInfo(title, infoData) {
        const infoPanel = document.getElementById('info-panel');
        document.getElementById('planet-name').innerText = title;
        document.getElementById('planet-size').innerText = infoData.size;
        document.getElementById('planet-orbit').innerText = infoData.orbit;
        document.getElementById('planet-desc').innerText = infoData.desc;
        infoPanel.classList.remove('hidden');
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.sun) this.sun.update(0.002);
        if (this.asteroidBelt) this.asteroidBelt.update();
        if (this.moon) this.moon.update();
        if (this.satellites) this.satellites.update();

        Object.values(this.planets).forEach(planet => planet.update());
        this.galaxies.forEach(galaxy => galaxy.update());

        // Target Camera Interactivity
        if (this.selectedTarget) {
            const targetPos = this.selectedTarget.mesh.position;
            this.targetLookAt.copy(targetPos);

            const offset = this.selectedTarget.radius * 3.5 + 4;
            this.targetCameraPos.set(targetPos.x, targetPos.y + (offset * 0.35), targetPos.z + offset);
        }

        this.controls.target.lerp(this.targetLookAt, 0.05);
        this.camera.position.lerp(this.targetCameraPos, 0.05);

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

const app = new MultiverseEngine();