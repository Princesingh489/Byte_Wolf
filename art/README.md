# Prince portrait

Open `Prince.blend` in Blender 5.3 and use the Front camera. The original smiling reference is packed into the project. The scene uses a projected photo on four curved surfaces. The head and hair move relative to the collar and jacket. The portrait is designed for small turns around the front view. Its back and hidden sides are not reconstructed.

## Rebuilding the website assets

Run these commands from the site directory in PowerShell. Replace the example paths with the original screenshots. The first command rebuilds the Blender file too, so save any custom modelling in a separate file before running it.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender --background --factory-startup --python-exit-code 1 --python art/portrait.py -- 'path/to/smiling-3-of-5.jpeg'
& $blender --background --factory-startup --python-exit-code 1 --python art/studies.py -- 'path/to/laughing-2-of-5.jpeg' 'path/to/front-4-of-5.jpeg' 'path/to/profile-5-of-5.jpeg' 'path/to/dark-background.jpeg'
```

Keep the files in `public/portrait` together. The GLB stores geometry and orthographic UVs. The four WebP materials are loaded separately by `src/components/portrait/scene.ts`. The standalone still renders before WebGL loads and remains visible when it is unavailable. The four numbered studies appear in the About gallery.

## Preview

Use `npm run dev` for development or `npm run build` followed by `npm start` for a production preview. Set `NEXT_PUBLIC_SITE_URL` to the public origin before building on a custom host. Vercel deployments can use the automatic production domain.

