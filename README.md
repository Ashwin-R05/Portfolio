# Ashwin R — Portfolio

Personal portfolio for Ashwin R, focused on cybersecurity, cloud infrastructure, application security, and DevSecOps. Built as a static site with a fixed Three.js hero, smooth Lenis scrolling, and GSAP ScrollTrigger animations.

## Features

- Interactive Three.js security-core scene with orbital packets and scroll-driven movement
- Hybrid layout with a fixed hero and vertically scrolling content sections
- Lenis smooth scrolling integrated with GSAP ScrollTrigger
- Responsive layouts for mobile, desktop, and ultrawide screens
- Draggable horizontal project archive with keyboard-accessible project links
- Copy-email feedback, active navigation, typing terminal, and custom cursor
- Reduced-motion support, static WebGL fallback, and rendering paused off-screen
- Open Graph, Twitter Card, and favicon metadata

## Tech Stack

- Semantic HTML5 and modern CSS
- Vanilla JavaScript
- [Three.js](https://threejs.org/) 0.169.0
- [GSAP](https://gsap.com/) 3.12.5 with ScrollTrigger
- [Lenis](https://lenis.darkroom.engineering/) 1.1.18
- Sora, Inter, and JetBrains Mono via Google Fonts

All libraries and fonts load from CDNs. There is no package manager or build step.

## Run Locally

Serve the repository over HTTP so the Three.js ES module can load correctly:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. An internet connection is required for CDN assets.

## Project Structure

```text
Portfolio/
├── index.html          # Semantic page content and metadata
├── css/
│   └── style.css       # Design system, layout, and responsive styles
├── js/
│   ├── main.js         # Scrolling, animation, navigation, and interactions
│   └── hero-scene.js   # Three.js scene and rendering lifecycle
└── assets/             # Portrait and project images
```

## Customization

- Update project URLs in the four `.project-card` links in `index.html`. They currently point to the main GitHub profile.
- Replace the email and social URLs in `index.html` and `js/main.js` if contact details change.
- Update the Open Graph and Twitter metadata after deploying to a canonical URL.

## Live Site

Add the deployed portfolio URL here.
