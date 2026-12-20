import { p } from '../../../../cocos2d/core/cocoa/CCGeometry.js'
import { arrayRemoveObject } from '../../../../cocos2d/core/platform/CCMacro.js'
import { pointApplyAffineTransform } from '../../../../cocos2d/core/cocoa/CCAffineTransform.js'
import { defineGetterSetter } from '../../../../cocos2d/core/platform/CCClass.js'
import { ccs } from '../../CocoStudio.js'
import * as planck from 'planck'

const MAX_POLYGON_VERTICES = 8

function toPhysicsVertices(vertexList, transform, calculatedVertexList) {
    var vertices = []
    for (var i = 0; i < vertexList.length; i++) {
        var source = vertexList[i]
        var point = transform
            ? pointApplyAffineTransform(p(source.x, source.y), transform)
            : p(source.x, source.y)

        if (calculatedVertexList) {
            calculatedVertexList[i] = p(point.x, point.y)
        }
        vertices.push(planck.Vec2(point.x / ccs.PT_RATIO, point.y / ccs.PT_RATIO))
    }

    if (vertices.length <= MAX_POLYGON_VERTICES) return vertices

    var sampled = []
    for (var j = 0; j < MAX_POLYGON_VERTICES; j++) {
        sampled.push(vertices[Math.floor(j * vertices.length / MAX_POLYGON_VERTICES)])
    }
    return sampled
}

function createColliderFixture(body, shape, bone) {
    if (!body || !shape) return null
    return body.createFixture(shape, { sensor: true, userData: bone })
}

function destroyColliderFixture(fixture) {
    if (!fixture) return
    var body = fixture.getBody ? fixture.getBody() : null
    if (body && body.destroyFixture) body.destroyFixture(fixture)
}

/****************************************************************************
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.

 http://www.cocos2d-x.org

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in
 all copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 THE SOFTWARE.
 ****************************************************************************/

/**
 * @ignore
 */
ccs.PT_RATIO = 32;

/**
 * Base class for ccs.ColliderFilter
 * @class
 * @extends ccs.Class
 */
ccs.ColliderFilter = ccs.Class.extend(/** @lends ccs.ColliderFilter# */{
    _collisionType: 0,
    _group: 0,
    _categoryBits: 0,
    _groupIndex: 0,
    _maskBits: 0,

    ctor: function (collisionType, group) {
        this._collisionType = collisionType || 0;
        this._group = group || 0;
    },

    updateShape: function (fixture) {
        if (!fixture || typeof fixture.setFilterData !== 'function') return
        fixture.setFilterData({
            categoryBits: this._categoryBits,
            maskBits: this._maskBits,
            groupIndex: this._groupIndex || this._group
        })
    }
});

/**
 * Base class for ccs.ColliderBody
 * @class
 * @extends ccs.Class
 *
 * @property {ccs.ContourData}      contourData     - The contour data of collider body
 * @property {ccs.Shape}            shape           - The shape of collider body
 * @property {ccs.ColliderFilter}   colliderFilter  - The collider filter of collider body
 *
 */
ccs.ColliderBody = ccs.Class.extend(/** @lends ccs.ColliderBody# */{
    shape: null,
    coutourData: null,
    colliderFilter: null,
    _calculatedVertexList: null,
    ctor: function (contourData) {
        this.shape = null;
        this.coutourData = contourData;
        this.colliderFilter = new ccs.ColliderFilter();
        if (ccs.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            this._calculatedVertexList = [];
        }
    },

    /**
     * contourData getter
     * @returns {ccs.ContourData}
     */
    getContourData: function () {
        return this.coutourData;
    },

    /**
     * colliderFilter setter
     * @param {ccs.ColliderFilter} colliderFilter
     */
    setColliderFilter: function (colliderFilter) {
        this.colliderFilter = colliderFilter;
    },

    /**
     * get calculated vertex list
     * @returns {Array}
     */
    getCalculatedVertexList: function () {
        return this._calculatedVertexList;
    },

    setB2Fixture: function(fixture){
        this._fixture = fixture;
    },

    getB2Fixture: function(){
        return this._fixture;
    },

    /**
     * shape getter
     * @param {ccs.Shape} shape
     */
    setShape: function (shape) {
        this.shape = shape;
    },

    /**
     * shape setter
     * @return {ccs.Shape}
     */
    getShape: function () {
        return this.shape;
    },

    /**
     * contourData setter
     * @param {ccs.ContourData} contourData
     */
    setContourData: function (contourData) {
        this.coutourData = contourData;
    },

    /**
     * colliderFilter getter
     * @returns {ccs.ColliderFilter}
     */
    getColliderFilter: function () {
        return this.colliderFilter;
    }
});

/**
 * Base class for ccs.ColliderDetector
 * @class
 * @extends ccs.Class
 *
 * @param {ccs.Bone} [bone]
 *
 * @property {ccs.ColliderFilter}   colliderFilter  - The collider filter of the collider detector
 * @property {Boolean}              active          - Indicate whether the collider detector is active
 * @property {Object}               body            - The collider body
 */
ccs.ColliderDetector = ccs.Class.extend(/** @lends ccs.ColliderDetector# */{
    _colliderBodyList: null,
    _bone: null,
    _body: null,
    _active: false,
    _filter: null,
    helpPoint: p(0, 0),

    ctor: function (bone) {
        this._colliderBodyList = [];
        this._bone = null;
        this._body = null;
        this._active = false;
        this._filter = null;

        ccs.ColliderDetector.prototype.init.call(this, bone);
    },
    init: function (bone) {
        this._colliderBodyList.length = 0;
        if (bone)
            this._bone = bone;
        this._filter = new ccs.ColliderFilter();
        return true;
    },

    /**
     *  add contourData
     * @param {ccs.ContourData} contourData
     */
    addContourData: function (contourData) {
        var colliderBody = new ccs.ColliderBody(contourData);
        this._colliderBodyList.push(colliderBody);

        if (ccs.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            var calculatedVertexList = colliderBody.getCalculatedVertexList();
            var vertexList = contourData.vertexList;
            for (var i = 0; i < vertexList.length; i++) {
                var newVertex = new ccs.ContourVertex2(0, 0);
                calculatedVertexList.push(newVertex);
            }
        }
    },

    /**
     * add contourData
     * @param {Array} contourDataList
     */
    addContourDataList: function (contourDataList) {
        for (var i = 0; i < contourDataList.length; i++) {
            this.addContourData(contourDataList[i]);
        }
    },

    /**
     * remove contourData
     * @param contourData
     */
    removeContourData: function (contourData) {
        var eraseList = [], i, locBodyList = this._colliderBodyList;
        for (i = 0; i < locBodyList.length; i++) {
            var body = locBodyList[i];
            if (body && body.getContourData() === contourData)
                eraseList.push(body);
        }

        for (i=0; i<eraseList.length; i++)
            arrayRemoveObject(locBodyList, eraseList[i]);
    },

    /**
     * remove all body
     */
    removeAll: function () {
        this._colliderBodyList.length = 0;
    },

    setActive: function (active) {
        if (this._active === active)
            return;
        this._active = active;

        var locBody = this._body;
        if (locBody) {
            var colliderBody = null;
            var fixture = null;
            for (var i = 0; i < this._colliderBodyList.length; i++) {
                colliderBody = this._colliderBodyList[i];
                fixture = colliderBody.getB2Fixture();
                if (this._active) {
                    if (!fixture) {
                        fixture = createColliderFixture(locBody, colliderBody.getShape(), this._bone);
                        if (fixture) {
                            colliderBody.setB2Fixture(fixture);
                            colliderBody.getColliderFilter().updateShape(fixture);
                        }
                    }
                } else if (fixture) {
                    destroyColliderFixture(fixture);
                    colliderBody.setB2Fixture(null);
                }
            }
        }
    },

    getActive: function () {
        return this._active;
    },

    getColliderBodyList: function(){
        return this._colliderBodyList;
    },

    /**
     * set colliderFilter
     * @param {ccs.ColliderFilter} filter
     */
    setColliderFilter: function (filter) {
        this._filter = filter;
        var locBodyList = this._colliderBodyList;
        for(var i=0; i< locBodyList.length; i++){
            var colliderBody = locBodyList[i];
            colliderBody.setColliderFilter(filter);
            var fixture = colliderBody.getB2Fixture();
            if (fixture)
                colliderBody.getColliderFilter().updateShape(fixture);
        }
    },

    /**
     * get colliderFilter
     * @returns {ccs.ColliderFilter}
     */
    getColliderFilter: function () {
        return this._filter;
    },

    updateTransform: function (t) {
        if (!this._active)
            return;

        var colliderBody = null;
        var locBody = this._body;
        for (var i = 0; i < this._colliderBodyList.length; i++) {
            colliderBody = this._colliderBodyList[i];
            var contourData = colliderBody.getContourData();
            var vs = contourData.vertexList;
            var cvs = colliderBody.getCalculatedVertexList();
            var calculatedVertexList = ccs.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX ? cvs : null;
            var vertices = toPhysicsVertices(vs, t, calculatedVertexList);

            var shape = locBody ? colliderBody.getShape() : null;
            if (shape && vertices.length >= 3 && typeof shape._set === 'function') {
                shape._set(vertices);
            }
        }
    },

    setBody: function (body) {
        this._body = body;
        var colliderBody, locBodyList = this._colliderBodyList;
        for (var i = 0; i < locBodyList.length; i++) {
            colliderBody = locBodyList[i];
            destroyColliderFixture(colliderBody.getB2Fixture());
            colliderBody.setB2Fixture(null);

            var contourData = colliderBody.getContourData();
            var vertices = toPhysicsVertices(contourData.vertexList, null, null);
            if (vertices.length < 3) continue;

            var shape = new planck.Polygon(vertices);
            colliderBody.setShape(shape);

            if (this._active) {
                var fixture = createColliderFixture(body, shape, this._bone);
                if (fixture) {
                    colliderBody.setB2Fixture(fixture);
                    colliderBody.getColliderFilter().updateShape(fixture);
                }
            }
        }
    },

    getBody: function () {
        return this._body;
    }
});

var _p = ccs.ColliderDetector.prototype;

// Extended properties
/** @expose */
_p.colliderFilter;
defineGetterSetter(_p, "colliderFilter", _p.getColliderFilter, _p.setColliderFilter);
/** @expose */
_p.active;
defineGetterSetter(_p, "active", _p.getActive, _p.setActive);
/** @expose */
_p.body;
defineGetterSetter(_p, "body", _p.getBody, _p.setBody);

_p = null;

ccs.ColliderDetector.create = function (bone) {
    return new ccs.ColliderDetector(bone);
};