import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { TMXLayer } from './uTMXLayer.js'
import { Node } from '../core/base-nodes/uNode.js'
import { renderer } from '../components/uBoot.js'
import { director } from '../components/uBoot.js'
import { winSize } from '../components/uBoot.js'
import { _renderContext } from '../components/uBoot.js'
import { TMX_ORIENTATION_ORTHO } from './uTMXTiledMap.js'
import { TMX_TILE_FLIPPED_MASK } from './uTMXXMLParser.js'
import { TMX_ORIENTATION_ISO } from './uTMXTiledMap.js'
import { TMX_ORIENTATION_HEX } from './uTMXTiledMap.js'
import { TMX_TILE_DIAGONAL_FLAG } from './uTMXXMLParser.js'
import { TMX_TILE_HORIZONTAL_FLAG } from './uTMXXMLParser.js'
import { TMX_TILE_VERTICAL_FLAG } from './uTMXXMLParser.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../core/uDirector.js'
(function () {
    TMXLayer.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = true;
    };

    var proto = TMXLayer.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = TMXLayer.CanvasRenderCmd;

    proto.visit = function (parentCmd: any) {
        var node = this._node;

        parentCmd = parentCmd || this.getParentRenderCmd();
        if (parentCmd) {
            this._curLevel = parentCmd._curLevel + 1;
        }

        // quick return if not visible
        if (!node._visible)
            return;

        if (isNaN(node._customZ)) {
            node._vertexZ = renderer.assignedZ;
            renderer.assignedZ += renderer.assignedZStep;
        }

        this._syncStatus(parentCmd);

        // Visit children
        var children = node._children, child: any,
            spTiles = node._spriteTiles,
            i: any, len = children.length;
        if (len > 0) {
            node.sortAllChildren();
            // draw children zOrder < 0
            for (i = 0; i < len; i++) {
                child = children[i];
                if (child._localZOrder < 0) {
                    child._renderCmd.visit(this);
                }
                else {
                    break;
                }
            }

            renderer.pushRenderCommand(this);
            for (; i < len; i++) {
                child = children[i];
                if (child._localZOrder === 0 && spTiles[child.tag]) {
                    if (isNaN(child._customZ)) {
                        child._vertexZ = renderer.assignedZ;
                        renderer.assignedZ += renderer.assignedZStep;
                    }
                    child._renderCmd.updateStatus();
                    continue;
                }
                child._renderCmd.visit(this);
            }
        } else {
            renderer.pushRenderCommand(this);
        }
        this._dirtyFlag = 0;
    };

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node, hasRotation = (node._rotationX || node._rotationY),
            layerOrientation = node.layerOrientation,
            tiles = node.tiles,
            alpha = node._opacity / 255;

        if (!tiles || alpha <= 0) {
            return;
        }

        var maptw = node._mapTileSize.width,
            mapth = node._mapTileSize.height,
            tilew = node.tileset._tileSize.width / director._contentScaleFactor,
            tileh = node.tileset._tileSize.height / director._contentScaleFactor,
            extw = tilew - maptw,
            exth = tileh - mapth,
            winw = winSize.width,
            winh = winSize.height,
            rows = node._layerSize.height,
            cols = node._layerSize.width,
            grids = node._texGrids,
            spTiles = node._spriteTiles,
            wt = this._worldTransform,
            ox = -node._contentSize.width * node._anchorPoint.x,
            oy = -node._contentSize.height * node._anchorPoint.y,
            a = wt.a, b = wt.b, c = wt.c, d = wt.d,
            mapx = ox * a + oy * c + wt.tx,
            mapy = ox * b + oy * d + wt.ty;

        var wrapper = ctx || _renderContext, context = wrapper.getContext();

        // Culling
        var startCol = 0, startRow = 0,
            maxCol = cols, maxRow = rows;
        if (!hasRotation && layerOrientation === TMX_ORIENTATION_ORTHO) {
            startCol = Math.floor(-(mapx - extw * a) / (maptw * a));
            startRow = Math.floor((mapy - exth * d + mapth * rows * d - winh) / (mapth * d));
            maxCol = Math.ceil((winw - mapx + extw * a) / (maptw * a));
            maxRow = rows - Math.floor(-(mapy + exth * d) / (mapth * d));
            // Adjustment
            if (startCol < 0) startCol = 0;
            if (startRow < 0) startRow = 0;
            if (maxCol > cols) maxCol = cols;
            if (maxRow > rows) maxRow = rows;
        }

        var i: any, row: any, col: any, colOffset = startRow * cols, z: any,
            gid: any, grid: any, tex: any, cmd: any,
            mask = TMX_TILE_FLIPPED_MASK,
            top: any, left: any, bottom: any, right: any, dw = tilew, dh = tileh,
            w = tilew * a, h = tileh * d, gt: any, gl: any, gb: any, gr: any,
            flippedX: any = false, flippedY: any = false;

        // Draw culled sprite tiles
        z = colOffset + startCol;
        for (i in spTiles) {
            if (i < z && spTiles[i]) {
                cmd = spTiles[i]._renderCmd;
                if (spTiles[i]._localZOrder === 0 && !!cmd.rendering) {
                    cmd.rendering(ctx, scaleX, scaleY);
                }
            }
            else if (i >= z) {
                break;
            }
        }

        wrapper.setTransform(wt, scaleX, scaleY);
        wrapper.setGlobalAlpha(alpha);

        for (row = startRow; row < maxRow; ++row) {
            for (col = startCol; col < maxCol; ++col) {
                z = colOffset + col;
                // Skip sprite tiles
                if (spTiles[z]) {
                    cmd = spTiles[z]._renderCmd;
                    if (spTiles[z]._localZOrder === 0 && !!cmd.rendering) {
                        cmd.rendering(ctx, scaleX, scaleY);
                        wrapper.setTransform(wt, scaleX, scaleY);
                        wrapper.setGlobalAlpha(alpha);
                    }
                    continue;
                }

                gid = node.tiles[z];
                grid = grids[(gid & mask) >>> 0];
                if (!grid) {
                    continue;
                }
                tex = node._textures[grid.texId];
                if (!tex || !tex._htmlElementObj) {
                    continue;
                }

                switch (layerOrientation) {
                case TMX_ORIENTATION_ORTHO:
                    left = col * maptw;
                    bottom = -(rows - row - 1) * mapth;
                    break;
                case TMX_ORIENTATION_ISO:
                    left = maptw / 2 * ( cols + col - row - 1);
                    bottom = -mapth / 2 * ( rows * 2 - col - row - 2);
                    break;
                case TMX_ORIENTATION_HEX:
                    left = col * maptw * 3 / 4;
                    bottom = -(rows - row - 1) * mapth + ((col % 2 === 1) ? (-mapth / 2) : 0);
                    break;
                }
                right = left + tilew;
                top = bottom - tileh;
                // TMX_ORIENTATION_ISO trim
                if (!hasRotation && layerOrientation === TMX_ORIENTATION_ISO) {
                    gb = -mapy + bottom * d;
                    if (gb < -winh - h) {
                        col += Math.floor((-winh - gb) * 2 / h) - 1;
                        continue;
                    }
                    gr = mapx + right * a;
                    if (gr < -w) {
                        col += Math.floor((-gr) * 2 / w) - 1;
                        continue;
                    }
                    gl = mapx + left * a;
                    gt = -mapy + top * d;
                    if (gl > winw || gt > 0) {
                        col = maxCol;
                        continue;
                    }
                }

                // Rotation and Flip
                if (gid > TMX_TILE_DIAGONAL_FLAG) {
                    flippedX = (gid & TMX_TILE_HORIZONTAL_FLAG) >>> 0;
                    flippedY = (gid & TMX_TILE_VERTICAL_FLAG) >>> 0;
                }

                if (flippedX) {
                    left = -right;
                    context.scale(-1, 1);
                }
                if (flippedY) {
                    top = -bottom;
                    context.scale(1, -1);
                }

                context.drawImage(tex._htmlElementObj,
                    grid.x, grid.y, grid.width, grid.height,
                    left, top, dw, dh);
                // Revert flip
                if (flippedX) {
                    context.scale(-1, 1);
                }
                if (flippedY) {
                    context.scale(1, -1);
                }
                incGNumberOfDraws();
            }
            colOffset += cols;
        }

        // Draw culled sprite tiles
        for (i in spTiles) {
            if (i > z && spTiles[i]) {
                cmd = spTiles[i]._renderCmd;
                if (spTiles[i]._localZOrder === 0 && !!cmd.rendering) {
                    cmd.rendering(ctx, scaleX, scaleY);
                }
            }
        }
    };
})();
