import '../../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { Point } from '../../../core/cocoa/uGeometry.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { inject } from '../../../core/platform/uClass.js'
import { BlendFunc } from '../../../core/platform/uTypes.js'
import { _renderContext } from '../../uBoot.js'
import { shaderCache } from '../../../shaders/uShaderCache.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR } from '../../../core/platform/uMacro.js'
import { GLProgramState } from '../../../shaders/uGLProgramState.js'
import { uStudio } from '../CocoStudio.js'
import { renderer } from '../../uBoot.js'
(function () {

    uStudio.Armature.WebGLRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = true;

        this._parentCmd = null;
        this._realAnchorPointInPoints = new Point(0, 0);

        this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
        this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
    };

    var proto = uStudio.Armature.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    inject(uStudio.Armature.RenderCmd, proto);
    proto.constructor = uStudio.Armature.WebGLRenderCmd;

    proto.uploadData = function (f32buffer: any, ui32buffer: any, vertexDataOffset: any) {
        var node = this._node, cmd: any;
        var parentCmd = this._parentCmd || this;

        var locChildren = node._children;
        var alphaPremultiplied = BlendFunc.ALPHA_PREMULTIPLIED, alphaNonPremultipled = BlendFunc.ALPHA_NON_PREMULTIPLIED;
        for (var i = 0, len = locChildren.length; i < len; i++) {
            var selBone = locChildren[i];
            var boneCmd = selBone._renderCmd;
            if (selBone && selBone.getDisplayRenderNode) {
                var selNode = selBone.getDisplayRenderNode();
                if (null === selNode)
                    continue;
                cmd = selNode._renderCmd;
                switch (selBone.getDisplayRenderNodeType()) {
                    case uStudio.DISPLAY_TYPE_SPRITE:
                        if (selNode instanceof uStudio.Skin) {
                            selNode.setShaderProgram(this._shaderProgram);
                            this._updateColorAndOpacity(cmd, selBone);   //because skin didn't call visit()
                            cmd.transform(parentCmd);

                            var func = selBone.getBlendFunc();
                            if (func.src !== alphaPremultiplied.src || func.dst !== alphaPremultiplied.dst)
                                selNode.setBlendFunc(selBone.getBlendFunc());
                            else {
                                var tex = selNode.getTexture();
                                if (node._blendFunc.src === alphaPremultiplied.src &&
                                    node._blendFunc.dst === alphaPremultiplied.dst &&
                                    tex && !tex.hasPremultipliedAlpha()) {
                                    selNode.setBlendFunc(alphaNonPremultipled);
                                }
                                else {
                                    selNode.setBlendFunc(node._blendFunc);
                                }
                            }
                            // Support batch for Armature skin
                            renderer._uploadBufferData(cmd);
                        }
                        break;
                    case uStudio.DISPLAY_TYPE_ARMATURE:
                        selNode.setShaderProgram(this._shaderProgram);
                        this._updateColorAndOpacity(cmd, selBone);
                        cmd._parentCmd = this;
                    // Continue rendering in default
                    default:
                        boneCmd._syncStatus(parentCmd);
                        cmd._syncStatus(boneCmd);
                        if (cmd.uploadData) {
                            renderer._uploadBufferData(cmd);
                        }
                        else if (cmd.rendering) {
                            // Finish previous batch
                            renderer._batchRendering();
                            cmd.rendering(_renderContext);
                        }
                        break;
                }
            } else if (selBone instanceof Node) {
                selBone.setShaderProgram(this._shaderProgram);
                boneCmd._syncStatus(parentCmd);
                if (boneCmd.uploadData) {
                    renderer._uploadBufferData(boneCmd);
                }
                else if (boneCmd.rendering) {
                    // Finish previous batch
                    renderer._batchRendering();
                    boneCmd.rendering(_renderContext);
                }
            }
        }
        this._parentCmd = null;
        return 0;
    };

    proto.initShaderCache = function () {
        this._shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLOR);
    };

    proto.setShaderProgram = function (shaderProgram: any) {
        this._glProgramState = GLProgramState.getOrCreateWithGLProgram(shaderProgram);
    };

    proto._updateColorAndOpacity = function (skinRenderCmd: any, bone: any) {
        //update displayNode's color and opacity
        var parentColor = bone._renderCmd._displayedColor, parentOpacity = bone._renderCmd._displayedOpacity;

        var flags = Node._dirtyFlags, locFlag = skinRenderCmd._dirtyFlag;
        var colorDirty = locFlag & flags.colorDirty,
            opacityDirty = locFlag & flags.opacityDirty;
        if (colorDirty)
            skinRenderCmd._updateDisplayColor(parentColor);
        if (opacityDirty)
            skinRenderCmd._updateDisplayOpacity(parentOpacity);
        if (colorDirty || opacityDirty)
            skinRenderCmd._updateColor();
    };

    proto.visit = function (parentCmd: any) {
        var node = this._node;
        // quick return if not visible. children won't be drawn.
        if (!node._visible)
            return;

        parentCmd = parentCmd || this.getParentRenderCmd();
        if (parentCmd)
            this._curLevel = parentCmd._curLevel + 1;

        this._syncStatus(parentCmd);

        node.sortAllChildren();
        var children = node._children, child: any,
            i: any, len = children.length;

        if (isNaN(node._customZ)) {
            node._vertexZ = renderer.assignedZ;
            renderer.assignedZ += renderer.assignedZStep;
        }

        for (i = 0; i < len; i++) {
            child = children[i];
            if (child._localZOrder < 0) {
                if (isNaN(child._customZ)) {
                    child._vertexZ = renderer.assignedZ;
                    renderer.assignedZ += renderer.assignedZStep;
                }
            }
            else {
                break;
            }
        }

        renderer.pushRenderCommand(this);
        for (; i < len; i++) {
            child = children[i];
            if (isNaN(child._customZ)) {
                child._vertexZ = renderer.assignedZ;
                renderer.assignedZ += renderer.assignedZStep;
            }
        }

        this._dirtyFlag = 0;
    };
})();
