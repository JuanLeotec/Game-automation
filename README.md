# 🏭 Proyecto TITAN

> Videojuego de automatización industrial para navegador. Construido con HTML5, CSS3 y JavaScript ES6 puro — sin frameworks, sin dependencias innecesarias, sin un solo archivo de imagen o audio externo.

**Versión actual: v0.0.2 — Identidad visual e inmersión**

---

## 📖 Descripción

Proyecto TITAN es un juego de automatización por tiles, en la línea de *Factorio*, *Satisfactory* y *Mindustry*, pensado para ejecutarse directamente en el navegador y publicarse en GitHub Pages. La v0.0.1 sentó una arquitectura modular y escalable; la v0.0.2 construye sobre esa misma base para que el juego deje de sentirse como un prototipo técnico y empiece a sentirse como un videojuego de automatización industrial con identidad propia.

Todo el arte (personaje, máquinas, recursos, vegetación) es **pixel-art generado por código**: se dibuja una vez en un canvas diminuto y se escala sin suavizado, lo que da el aspecto "blocky" característico sin necesitar un solo archivo `.png`. El audio sigue la misma filosofía: cada efecto se sintetiza en tiempo real con la Web Audio API.

## ✨ Características

### Nuevo en v0.0.2
- **Identidad visual propia**: paleta de colores, personaje y máquinas rediseñados desde cero en pixel-art generado por código (sin sprites externos).
- **Personaje industrial**: casco, traje, mochila y herramienta visibles; animación de caminado en 4 direcciones, animación de construir/interactuar, sombra dinámica y rotación hacia el cursor.
- **Biomas diferenciados**: pradera, bosque, desierto, montaña y pantano, cada uno con su propia paleta y vegetación (árboles, arbustos, flores, cactus, juncos, rocas).
- **Yacimientos naturales**: hierro, cobre, carbón y piedra ahora se generan como vetas de varios tiles con sprites propios, no como puntos aislados.
- **Ruinas industriales** dispersas por el mundo como puntos de interés decorativos.
- **Horno industrial**: funde hierro y cobre en lingotes, con barra de progreso, humo y chispas animadas.
- **Máquinas rediseñadas**: minero con animación de perforación y partículas de polvo, cintas con rodillos y flechas direccionales, cofres con aspecto de baúl industrial — todas con sombra y luces de estado (verde = trabajando, ámbar = bloqueada, gris = inactiva).
- **Menú de construcción por categorías**: Producción, Logística, Almacenamiento, Energía y Decoración (las dos últimas ya preparadas para futuras versiones).
- **Tooltips de edificios**: pasar el cursor sobre cualquier máquina muestra su estado, producción, inventario o consumo en tiempo real.
- **Ciclo día/noche**: oscurecimiento ambiental progresivo, con las máquinas activas (horno) emitiendo su propio resplandor cálido.
- **HUD modernizado**: indicador de zoom, reloj de día/noche, indicador de guardado, y una barra de recursos que resume lo que el jugador lleva encima.
- **Minimapa mejorado**: ahora refleja los biomas reales del mundo y marca yacimientos y máquinas.
- **Sonido**: pasos, construir, quitar, minar, fundir y abrir cofres — todo sintetizado en tiempo real, más una suave ambientación de viento de fondo.
- **Partículas**: polvo de perforación, humo y chispas de fundición, puffs de pasos.
- **Compatibilidad total con partidas de v0.0.1**: el motor detecta automáticamente si un guardado es antiguo y regenera ese mundo con el generador original, así el mapa nunca "cambia debajo" de una partida ya empezada.

### Heredado de v0.0.1
- Motor propio en Canvas 2D con game loop de paso fijo, delta time y sistema de pausa.
- Cámara con zoom, arrastre y seguimiento suave.
- Mundo procedural por semilla, renderizado optimizado por culling.
- Inventario modular con stacks y arrastrar/soltar; sistema de construcción con vista previa, rotación y eliminación.
- Minero, cinta transportadora y cofre como cadena de producción automatizada.
- Guardado automático en `localStorage`, regenerando el mapa desde su semilla en vez de almacenarlo tile por tile.
- Arquitectura 100% modular: cada sistema vive en su propia carpeta bajo `src/`.

## 📸 Capturas

> _Pendiente — añade aquí capturas de pantalla del juego una vez publicado._

`docs/screenshot-mundo.png` · `docs/screenshot-construccion.png` · `docs/screenshot-inventario.png`

## 🗂️ Estructura del proyecto

```
src/
  engine/     → Game loop, cámara, monitor de rendimiento
  world/      → Tiles, generación procedural (v1 heredado + v2 con biomas), yacimientos
  entities/   → Clase base de entidades
  machines/   → Minero, cinta, cofre, horno, sistema de construcción
  player/     → Personaje jugable
  inventory/  → Inventario, stacks, base de datos de objetos
  ui/         → HUD, menús, paneles de inventario/cofre, tooltips
  render/     → Renderizador, pixel-art procedural, sprites, iluminación, partículas
  audio/      → Audio sintetizado en tiempo real (Web Audio API)
  save/       → Guardado/carga (localStorage), compatible con v0.0.1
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
| Seleccionar construcción | `1` Minero · `2` Cinta · `3` Cofre · `4` Horno |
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

- [x] ~~Identidad visual propia (pixel-art procedural) e inmersión (sonido, partículas, ciclo día/noche).~~ — v0.0.2
- [x] ~~Horno industrial y primera cadena de fundición.~~ — v0.0.2
- [ ] Bifurcaciones y cruces en las cintas transportadoras.
- [ ] Electricidad y generadores (la categoría "Energía" del menú de construcción ya está preparada).
- [ ] Yacimientos depletables y minas más profundas.
- [ ] Investigación / árbol tecnológico.
- [ ] Categoría "Decoración" del menú de construcción (caminos, vallas, carteles).
- [ ] Guardado en línea (sustituyendo o complementando `localStorage`).
- [ ] Multijugador cooperativo.

## 📄 Licencia

Este proyecto se distribuye bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.
