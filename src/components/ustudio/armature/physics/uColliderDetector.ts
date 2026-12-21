import { p } from '../../../../core/cocoa/uGeometry.js'
import { arrayRemoveObject } from '../../../../core/platform/uMacro.js'
import { pointApplyAffineTransform } from '../../../../core/cocoa/uAffineTransform.js'
import { defineGetterSetter } from '../../../../core/platform/uClass.js'
import { uStudio } from '../../CocoStudio.js'
import * as planck from 'planck'

const MAX_POLYGON_VERTICES = 8

function toPhysicsVertices(vertexList: any, transform: any, calculatedVertexList: any) {
    var vertices = []
    for (var i = 0; i < vertexList.length; i++) {
        var source = vertexList[i]
        var point = transform
            ? pointApplyAffineTransform(p(source.x, source.y), transform)
            : p(source.x, source.y)

        if (calculatedVertexList) {
            calculatedVertexList[i] = p(point.x, point.y)
        }
        vertices.push(planck.Vec2(point.x / uStudio.PT_RATIO, point.y / uStudio.PT_RATIO))
    }

    if (vertices.length <= MAX_POLYGON_VERTICES) return vertices

    var sampled = []
    for (var j = 0; j < MAX_POLYGON_VERTICES; j++) {
        sampled.push(vertices[Math.floor(j * vertices.length / MAX_POLYGON_VERTICES)])
    }
    return sampled
}

function createColliderFixture(body: any, shape: any, bone: any) {
    if (!body || !shape) return null
    return body.createFixture(shape, { sensor: true, userData: bone })
}

function destroyColliderFixture(fixture: any) {
    if (!fixture) return
    var body = fixture.getBody ? fixture.getBody() : null
    if (body && body.destroyFixture) body.destroyFixture(fixture)
}

/**
 * @ignore
 */
uStudio.PT_RATIO = 32;

/**
 * Base class for uStudio.ColliderFilter
 * @class * @extends uStudio.Class
 */
uStudio.ColliderFilter = uStudio.Class.extend(/** @lends uStudio.ColliderFilter# */{
    _collisionType: 0,
    _group: 0,
    _categoryBits: 0,
    _groupIndex: 0,
    _maskBits: 0,

    ctor: function (collisionType: any, group: any) {
        this._collisionType = collisionType || 0;
        this._group = group || 0;
    },

    updateShape: function (fixture: any) {
        if (!fixture || typeof fixture.setFilterData !== 'function') return
        fixture.setFilterData({
            categoryBits: this._categoryBits,
            maskBits: this._maskBits,
            groupIndex: this._groupIndex || this._group
        })
    }
});

/**
 * Base class for uStudio.ColliderBody
 * @class * @extends uStudio.Class
 *
 * @property contourData - - The contour data of collider body
 * @property shape - - The shape of collider body
 * @property colliderFilter - - The collider filter of collider body
 *
 */
uStudio.ColliderBody = uStudio.Class.extend(/** @lends uStudio.ColliderBody# */{
    shape: null,
    coutourData: null,
    colliderFilter: null,
    _calculatedVertexList: null,
    ctor: function (contourData: any) {
        this.shape = null;
        this.coutourData = contourData;
        this.colliderFilter = new uStudio.ColliderFilter();
        if (uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            this._calculatedVertexList = [];
        }
    },

    /**
     * contourData getter
     * @returns {uStudio.ContourData}
     */
    getContourData: function () {
        return this.coutourData;
    },

    /**
     * colliderFilter setter
     * @param colliderFilter - */
    setColliderFilter: function (colliderFilter: any) {
        this.colliderFilter = colliderFilter;
    },

    /**
     * get calculated vertex list
     * @returns {Array}
     */
    getCalculatedVertexList: function () {
        return this._calculatedVertexList;
    },

    setB2Fixture: function(fixture: any){
        this._fixture = fixture;
    },

    getB2Fixture: function(){
        return this._fixture;
    },

    /**
     * shape getter
     * @param shape - */
    setShape: function (shape: any) {
        this.shape = shape;
    },

    /**
     * shape setter
     * @returns {uStudio.Shape}
     */
    getShape: function () {
        return this.shape;
    },

    /**
     * contourData setter
     * @param contourData - */
    setContourData: function (contourData: any) {
        this.coutourData = contourData;
    },

    /**
     * colliderFilter getter
     * @returns {uStudio.ColliderFilter}
     */
    getColliderFilter: function () {
        return this.colliderFilter;
    }
});

/**
 * Base class for uStudio.ColliderDetector
 * @class * @extends uStudio.Class
 *
 * @param {uStudio.Bone} [bone]
 *
 * @property colliderFilter - - The collider filter of the collider detector
 * @property active - - Indicate whether the collider detector is active
 * @property body - - The collider body
 */
uStudio.ColliderDetector = uStudio.Class.extend(/** @lends uStudio.ColliderDetector# */{
    _colliderBodyList: null,
    _bone: null,
    _body: null,
    _active: false,
    _filter: null,
    helpPoint: p(0, 0),

    ctor: function (bone: any) {
        this._colliderBodyList = [];
        this._bone = null;
        this._body = null;
        this._active = false;
        this._filter = null;

        uStudio.ColliderDetector.prototype.init.call(this, bone);
    },
    init: function (bone: any) {
        this._colliderBodyList.length = 0;
        if (bone)
            this._bone = bone;
        this._filter = new uStudio.ColliderFilter();
        return true;
    },

    /**
     *  add contourData
     * @param contourData - */
    addContourData: function (contourData: any) {
        var colliderBody = new uStudio.ColliderBody(contourData);
        this._colliderBodyList.push(colliderBody);

        if (uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            var calculatedVertexList = colliderBody.getCalculatedVertexList();
            var vertexList = contourData.vertexList;
            for (var i = 0; i < vertexList.length; i++) {
                var newVertex = new uStudio.ContourVertex2(0, 0);
                calculatedVertexList.push(newVertex);
            }
        }
    },

    /**
     * add contourData
     * @param contourDataList - */
    addContourDataList: function (contourDataList: any) {
        for (var i = 0; i < contourDataList.length; i++) {
            this.addContourData(contourDataList[i]);
        }
    },

    /**
     * remove contourData
     * @param contourData
     */
    removeContourData: function (contourData: any) {
        var eraseList = [], i: any, locBodyList = this._colliderBodyList;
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

    setActive: function (active: any) {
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
     * @param filter - */
    setColliderFilter: function (filter: any) {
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
     * @returns {uStudio.ColliderFilter}
     */
    getColliderFilter: function () {
        return this._filter;
    },

    updateTransform: function (t: any) {
        if (!this._active)
            return;

        var colliderBody = null;
        var locBody = this._body;
        for (var i = 0; i < this._colliderBodyList.length; i++) {
            colliderBody = this._colliderBodyList[i];
            var contourData = colliderBody.getContourData();
            var vs = contourData.vertexList;
            var cvs = colliderBody.getCalculatedVertexList();
            var calculatedVertexList = uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX ? cvs : null;
            var vertices = toPhysicsVertices(vs, t, calculatedVertexList);

            var shape = locBody ? colliderBody.getShape() : null;
            if (shape && vertices.length >= 3 && typeof shape._set === 'function') {
                shape._set(vertices);
            }
        }
    },

    setBody: function (body: any) {
        this._body = body;
        var colliderBody: any, locBodyList = this._colliderBodyList;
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

var _p = uStudio.ColliderDetector.prototype;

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

uStudio.ColliderDetector.create = function (bone: any) {
    return new uStudio.ColliderDetector(bone);
};