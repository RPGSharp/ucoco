import '../vec3.js'
import '../mat4.js'
import './mat4stack.js'
export let KM_GL_MODELVIEW
export let KM_GL_PROJECTION
export let KM_GL_TEXTURE
export let modelview_matrix_stack
export let projection_matrix_stack
export let texture_matrix_stack
export let current_stack
export let lazyInitialize
export let kmGLFreeAll
export let kmGLPushMatrix
export let kmGLPushMatrixWitMat4
export let kmGLPopMatrix
export let kmGLMatrixMode
export let kmGLLoadIdentity
export let kmGLLoadMatrix
export let kmGLMultMatrix
export let kmGLTranslatef
export let kmGLRotatef
export let kmGLScalef
export let kmGLGetMatrix
export let initialized
import { math } from '../utility.js'
import { director } from '../../../CCBoot.js'
import { degreesToRadians } from '../../core/platform/CCMacro.js'
/**
 Copyright (c) 2008-2010 Ricardo Quesada
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.
 Copyright (c) 2008, Luke Benstead.
 All rights reserved.

 Redistribution and use in source and binary forms, with or without modification,
 are permitted provided that the following conditions are met:

 Redistributions of source code must retain the above copyright notice,
 this list of conditions and the following disclaimer.
 Redistributions in binary form must reproduce the above copyright notice,
 this list of conditions and the following disclaimer in the documentation
 and/or other materials provided with the distribution.

 THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
 ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
 (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
 LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
 ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
 SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

(function() {
    KM_GL_MODELVIEW = 0x1700;
    KM_GL_PROJECTION = 0x1701;
    KM_GL_TEXTURE = 0x1702;

    modelview_matrix_stack = new math.Matrix4Stack();
    projection_matrix_stack = new math.Matrix4Stack();
    texture_matrix_stack = new math.Matrix4Stack();

    current_stack = null;
    var initialized = false;

    lazyInitialize = function () {
        if (!initialized) {
            var identity = new math.Matrix4(); //Temporary identity matrix

            //Initialize all 3 stacks
            modelview_matrix_stack.initialize();
            projection_matrix_stack.initialize();
            texture_matrix_stack.initialize();

            current_stack = modelview_matrix_stack;
            initialized = true;
            identity.identity();

            //Make sure that each stack has the identity matrix
            modelview_matrix_stack.push(identity);
            projection_matrix_stack.push(identity);
            texture_matrix_stack.push(identity);
        }
    };

    lazyInitialize();

    kmGLFreeAll = function () {
        //Clear the matrix stacks
        modelview_matrix_stack.release();
        modelview_matrix_stack = null;
        projection_matrix_stack.release();
        projection_matrix_stack = null;
        texture_matrix_stack.release();
        texture_matrix_stack = null;

        //Delete the matrices
        initialized = false; //Set to uninitialized
        current_stack = null; //Set the current stack to point nowhere
    };

    kmGLPushMatrix = function () {
        current_stack.push(current_stack.top);
    };

    kmGLPushMatrixWitMat4 = function (saveMat) {
        current_stack.stack.push(current_stack.top);
        saveMat.assignFrom(current_stack.top);
        current_stack.top = saveMat;
    };

    kmGLPopMatrix = function () {
        //No need to lazy initialize, you shouldn't be popping first anyway!
        //cc.km_mat4_stack_pop(cc.current_stack, null);
        current_stack.top = current_stack.stack.pop();
    };

    kmGLMatrixMode = function (mode) {
        //cc.lazyInitialize();
        switch (mode) {
            case KM_GL_MODELVIEW:
                current_stack = modelview_matrix_stack;
                break;
            case KM_GL_PROJECTION:
                current_stack = projection_matrix_stack;
                break;
            case KM_GL_TEXTURE:
                current_stack = texture_matrix_stack;
                break;
            default:
                throw new Error("Invalid matrix mode specified");   //TODO: Proper error handling
                break;
        }
        current_stack.lastUpdated = director.getTotalFrames();
    };

    kmGLLoadIdentity = function () {
        //cc.lazyInitialize();
        current_stack.top.identity(); //Replace the top matrix with the identity matrix
    };

    kmGLLoadMatrix = function (pIn) {
        //cc.lazyInitialize();
        current_stack.top.assignFrom(pIn);
    };

    kmGLMultMatrix = function (pIn) {
        //cc.lazyInitialize();
        current_stack.top.multiply(pIn);
    };

    var tempMatrix = new math.Matrix4();    //an internal matrix
    kmGLTranslatef = function (x, y, z) {
        //Create a rotation matrix using translation
        var translation = math.Matrix4.createByTranslation(x, y, z, tempMatrix);

        //Multiply the rotation matrix by the current matrix
        current_stack.top.multiply(translation);
    };

    var tempVector3 = new math.Vec3();
    kmGLRotatef = function (angle, x, y, z) {
        tempVector3.fill(x, y, z);
        //Create a rotation matrix using the axis and the angle
        var rotation = math.Matrix4.createByAxisAndAngle(tempVector3, degreesToRadians(angle), tempMatrix);

        //Multiply the rotation matrix by the current matrix
        current_stack.top.multiply(rotation);
    };

    kmGLScalef = function (x, y, z) {
        var scaling = math.Matrix4.createByScale(x, y, z, tempMatrix);
        current_stack.top.multiply(scaling);
    };

    kmGLGetMatrix = function (mode, pOut) {
        //cc.lazyInitialize();
        switch (mode) {
            case KM_GL_MODELVIEW:
                pOut.assignFrom(modelview_matrix_stack.top);
                break;
            case KM_GL_PROJECTION:
                pOut.assignFrom(projection_matrix_stack.top);
                break;
            case KM_GL_TEXTURE:
                pOut.assignFrom(texture_matrix_stack.top);
                break;
            default:
                throw new Error("Invalid matrix mode specified"); //TODO: Proper error handling
                break;
        }
    };
})();
