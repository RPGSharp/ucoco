# Source Map

The reference documentation grouped symbols by source directory. This table maps source areas to their runtime export area after the phase 3 relayout.

| Source path | Namespace / symbols |
| --- | --- |
| `src/core/`, `src/actions/`, `src/actions3d/`, `src/labels/`, `src/menus/`, `src/particle/`, `src/shape-nodes/`, `src/tilemap/`, `src/transitions/` | core nodes, director, scheduler, actions and drawing |
| `src/physics/` | `PhysicsSprite`, `PhysicsDebugNode`, planck-backed helpers |
| `src/audio/` | `audioEngine` |
| `src/ui/bases/` | `uUI` widget runtime (`uUI` from `ucoco`) |
| `src/ui/gui/` | legacy `Control*`, `ScrollView`, `TableView` |
| `src/ui/editbox/` | `EditBox`, `EditBoxDelegate` |
| `src/components/ustudio/` | `uStudio` runtime classes (`uStudio` from `ucoco`) |
| `src/components/pool/` | `pool` |
| `src/components/uBoot.ts`, `src/components/uDebugger.ts` | boot and debugger lifecycle helpers |
| `src/ucoco.global.ts` | full aggregate entry for the IIFE global build (no global bridge) |

File names that started with `CC` were renamed to a lowercase `u` prefix (for example `CCNode.js` → `uNode.ts`). Other export names are unchanged, except `cc` → `u`, `ccs` → `uStudio` and `ccui` → `uUI`.

Removed source areas include `extensions/ccb-reader/`, `extensions/cocostudio/loader/`, `extensions/spine/`, `external/gaf/`, `external/box2d/`, `external/chipmunk/` and `external/socketio/`.
