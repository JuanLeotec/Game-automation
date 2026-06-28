# 🏭 Proyecto TITAN

> Videojuego de automatización industrial para navegador. Construido con HTML5, CSS3 y JavaScript ES6 puro — sin frameworks, sin dependencias innecesarias.

**Versión actual: v0.0.1 — Primera versión (base jugable)**

---

## 📖 Descripción

Proyecto TITAN es un juego de automatización por tiles, en la línea de *Factorio* o *Mindustry*, pensado para ejecutarse directamente en el navegador y publicarse en GitHub Pages. Esta primera versión sienta una **arquitectura modular y escalable**, diseñada para soportar años de desarrollo incremental sin necesidad de reescribir el motor.

El jugador explora un mundo generado proceduralmente, coloca mineros sobre yacimientos, transporta los recursos con cintas transportadoras y los almacena en cofres — todo guardado automáticamente para continuar exactamente donde lo dejó.

## ✨ Características

- **Motor propio en Canvas 2D**: game loop con paso de simulación fijo (independiente del refresco del monitor), delta time, control de rendimiento y sistema de pausa.
- **Cámara profesional**: zoom con la rueda del mouse, arrastre con el botón central, seguimiento suave del jugador y límites de mapa.
- **Mundo procedural**: generado a partir de una semilla (seed) mediante ruido determinista — biomas de hierba, arena, agua y piedra, con yacimientos de hierro, cobre y carbón.
- **Renderizado optimizado**: solo se dibuja lo visible en pantalla (culling por cámara), preparado para miles de objetos simultáneos.
- **Jugador**: movimiento con WASD, rotación hacia el mouse, animación básica de caminado e interacción con construcciones.
- **Inventario modular**: slots con stack de objetos, arrastrar y soltar, y barra rápida.
- **Sistema de construcción**: vista previa antes de construir, rotación con `R`, eliminación con clic derecho.
- **Máquinas**:
  - ⛏ **Minero** — extrae recursos automáticamente y los envía a la salida.
  - ➤ **Cinta transportadora** — mueve los objetos visualmente, preparada para futuras bifurcaciones.
  - ▭ **Cofre** — almacena objetos con su propia interfaz.
- **Interfaz moderna**: contador de FPS, minimapa, inventario, barra rápida, menú principal y opciones.
- **Guardado automático**: usando `localStorage`. El mapa **no se guarda tile por tile** — se regenera desde su semilla, así que el archivo de guardado permanece pequeño incluso con mapas enormes. Preparado para migrar a guardado en línea en el futuro.
- **Arquitectura 100% modular**: cada sistema (mundo, máquinas, inventario, render, UI, guardado...) vive en su propia carpeta bajo `src/`, sin dependencias cruzadas innecesarias.

## 📸 Capturas

> _Pendiente — añade aquí capturas de pantalla del juego una vez publicado._

`docs/screenshot-mundo.png` · `docs/screenshot-construccion.png` · `docs/screenshot-inventario.png`

## 🗂️ Estructura del proyecto

```
src/
  engine/     → Game loop, cámara, monitor de rendimiento
  world/      → Tiles, generación procedural, yacimientos
  entities/   → Clase base de entidades
  machines/   → Minero, cinta, cofre, sistema de construcción
  player/     → Personaje jugable
  inventory/  → Inventario, stacks, base de datos de objetos
  ui/         → HUD, menús, paneles de inventario/cofre
  render/     → Renderizador de tiles e iconos
  audio/      → Gestor de audio (preparado, sin assets aún)
  save/       → Guardado/carga (localStorage)
  input/      → Teclado y mouse
  utils/      → Vectores, eventos, constantes, IDs
```

## 🚀 Instalación

El juego usa ES Modules, por lo que **debe servirse mediante un servidor HTTP local** (abrir `index.html` directamente con `file://` no funcionará).

```bash
# Clona el repositorio
git clone https://github.com/tu-usuario/proyecto-titan.git
cd proyecto-titan

# Levanta un servidor local (elige una opción)
python3 -m http.server 8000
# o
npx serve .

# Abre en el navegador
http://localhost:8000
```

## 🎮 Controles

| Acción | Tecla / botón |
|---|---|
| Moverse | `W` `A` `S` `D` |
| Rotar / mirar | Mouse |
| Interactuar (abrir cofre) | `E` |
| Inventario | `I` o `Tab` |
| Seleccionar construcción | `1` Minero · `2` Cinta · `3` Cofre |
| Rotar construcción seleccionada | `R` |
| Cancelar selección | `Q` |
| Colocar construcción | Clic izquierdo |
| Eliminar construcción | Clic derecho |
| Zoom de cámara | Rueda del mouse |
| Mover cámara libremente | Arrastrar con botón central |
| Pausa | `Esc` |

## 🌐 Publicar en GitHub Pages

1. Sube el contenido del repositorio a la rama `main`.
2. En GitHub: **Settings → Pages → Deploy from branch → main / (root)**.
3. El juego quedará disponible en `https://tu-usuario.github.io/proyecto-titan/`.

No se requiere build ni bundler: el proyecto se ejecuta tal cual, directamente desde los archivos fuente.

## 🤝 Cómo contribuir

1. Haz un fork del repositorio.
2. Crea una rama descriptiva: `git checkout -b feature/nueva-maquina`.
3. Sigue la arquitectura modular existente: cada sistema nuevo debe vivir en su propia carpeta bajo `src/` y comunicarse con el resto mediante el `EventBus` (`src/utils/EventBus.js`) cuando sea posible, en lugar de importar referencias cruzadas.
4. Comenta las funciones importantes y evita duplicar lógica.
5. Abre un Pull Request describiendo el cambio.

## 🛣️ Roadmap

- [ ] Bifurcaciones y cruces en las cintas transportadoras.
- [ ] Fundición de lingotes (hierro y cobre) y nuevas cadenas de producción.
- [ ] Yacimientos depletables y minas más profundas.
- [ ] Nuevos biomas (nieve, lava, pantano).
- [ ] Investigación / árbol tecnológico.
- [ ] Minimapa con iconos reales de máquinas y recursos.
- [ ] Sonido y música (el `AudioManager` ya está preparado para recibirlos).
- [ ] Guardado en línea (sustituyendo o complementando `localStorage`).
- [ ] Multijugador cooperativo.

## 📄 Licencia

Este proyecto se distribuye bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.
