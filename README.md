# Aprendo Jugando

Aplicación educativa infantil multiplataforma (Web, PWA sin conexión, Android, iOS, Windows y macOS) para niñas y niños de 5 años, con **Mapi el mapache** y **Tito la zarigüeya**.

## Comandos principales

```bash
npm install        # Instala dependencias
npm run dev        # Inicia el servidor local en http://localhost:3000
npm run lint       # Verifica tipos TypeScript
npm run test       # Ejecuta todas las pruebas unitarias (Vitest)
npm run build      # Compila la PWA offline en dist/
```

### Pruebas de punta a punta (Playwright)

```bash
npm i -D @playwright/test
npx playwright install chromium
npx playwright test -c tests/e2e/playwright.config.ts
```

---

## Cómo publicar la PWA (Netlify, Vercel o tu propio hosting)

1. Ejecuta `npm run build`. Todo quedará listo en la carpeta `dist/` (con fuente Fredoka local, íconos y Service Worker de Workbox).
2. **Netlify:** Entra a [app.netlify.com](https://app.netlify.com), inicia sesión y arrastra la carpeta `dist/` al área de subida manual. Obtendrás un enlace `https://` listo para instalar.
3. **Vercel:** Ejecuta `npx vercel --prod` y selecciona `dist` como directorio de salida.
4. **Hosting propio:** Sube el contenido de `dist/` a tu servidor asegurándote de usar **HTTPS** (obligatorio para que funcione sin internet e instalable).
5. **Comprobar modo sin conexión:** Abre la web en Chrome o Safari, espera unos segundos, activa el Modo Avión y recarga la página: seguirá funcionando al 100 %.

---

## Cómo compilar y publicar en Google Play (Android)

1. Instala **Android Studio** e instala los paquetes de Capacitor:
   ```bash
   npm i -D @capacitor/cli @capacitor/core @capacitor/android @capacitor-community/text-to-speech @capacitor-community/keep-awake
   npm run build
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
2. En Android Studio ve a **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)** y crea un *Keystore* nuevo (guarda tu contraseña en un lugar seguro).
3. En **Google Play Console**:
   - Crea tu app y sube el archivo `.aab`.
   - En **Contenido de la app → Público objetivo**, selecciona **5 años o menos**.
   - Declara **No contiene anuncios** y enlaza tu `https://tudominio.com/privacy.html`.
   - Activa el programa **Diseñado para familias** (la app cumple gracias a la puerta parental antes de enlaces externos y cero rastreadores).

---

## Cómo compilar y publicar en App Store (iPhone / iPad)

1. Requiere un **Mac con Xcode** y cuenta de **Apple Developer**.
2. Ejecuta:
   ```bash
   npm i -D @capacitor/cli @capacitor/core @capacitor/ios @capacitor-community/text-to-speech @capacitor-community/keep-awake
   npm run build
   npx cap add ios
   npx cap sync ios
   npx cap open ios
   ```
3. En Xcode selecciona tu *Team* en **Signing & Capabilities**, verifica el identificador `com.aprendojugando.app` y usa **Product → Archive → Distribute App**.
4. En **App Store Connect**, selecciona la categoría **Educación → Categoría Niños (5 años o menos)** y declara **No se recopilan datos**.

---

## Cómo compilar para Windows (.msi) y macOS (.dmg) con Tauri

1. Instala **Rust** desde [rustup.rs](https://rustup.rs) y la CLI de Tauri (`npm i -D @tauri-apps/cli`).
2. Ejecuta `npx tauri build`. Los instaladores aparecerán en `src-tauri/target/release/bundle/`.
